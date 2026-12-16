const express = require("express");
const axios = require("axios");
const Product = require("../models/Product");
const { redisClient } = require("../config/redis");

const router = express.Router();

// GET /seed/products

router.get("/seed/products", async (req, res) => {
    try {
        const response = await axios.get(
            "https://dummyjson.com/products?limit=0"
        );

        const products = response.data.products;

        const operations = products.map((product) => ({
            updateOne: {
                filter: { id: product.id },
                update: { $setOnInsert: product },
                upsert: true
            }
        }));

        const result = await Product.bulkWrite(operations);

        // Vider le cache
        if (redisClient.isReady) {
            const keys = await redisClient.keys("products:*");

            if (keys.length > 0) {
                await redisClient.del(keys);
            }
        }

        res.json({
            message: "Import successful",
            totalFromAPI: products.length,
            inserted: result.upsertedCount,
            alreadyExisting:
                products.length - result.upsertedCount
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
// Middleware de cache Redis

const cacheMiddleware = async (req, res, next) => {

    const start = process.hrtime.bigint();

    const cacheKey = "products:" + req.originalUrl;

    try {
        // Vérifier si Redis contient déjà la réponse
        if (redisClient.isReady) {

            const cachedData = await redisClient.get(cacheKey);

            // CACHE HIT
            if (cachedData) {

                const duration = Number(
                    process.hrtime.bigint() - start
                ) / 1000000;

                return res.json({
                    ...JSON.parse(cachedData),
                    cache: "HIT",
                    duration: `${duration.toFixed(2)} ms`
                });
            }
        }

    } catch (error) {
        console.log("Cache read error:", error.message);
    }

    // CACHE MISS
    const originalJson = res.json.bind(res);

    res.json = (data) => {

        const duration = Number(
            process.hrtime.bigint() - start
        ) / 1000000;

        const response = {
            ...data,
            cache: "MISS",
            duration: `${duration.toFixed(2)} ms`
        };

        // Enregistrer la réponse dans Redis
        if (redisClient.isReady) {
            redisClient.set(
                cacheKey,
                JSON.stringify(data),
                { EX: 60 }
            ).catch((error) => {
                console.log("Cache write error:", error.message);
            });
        }

        return originalJson(response);
    };

    next();
};





// GET /products?limit=10&skip=0

router.get("/products", cacheMiddleware, async (req, res) => {

    try {
        // Récupérer les paramètres
        const limit = parseInt(req.query.limit) || 10;
        const skip = parseInt(req.query.skip) || 0;

        // Vérifier les paramètres
        if (limit < 0 || skip < 0) {
            return res.status(400).json({
                message: "limit and skip must be positive numbers"
            });
        }

        // Récupérer le nombre total de produits
        const total = await Product.countDocuments();

        // Récupérer les produits depuis MongoDB
        let query = Product.find()
            .sort({ id: 1 })
            .skip(skip);

        if (limit > 0) {
            query = query.limit(limit);
        }

        const products = await query;

        res.json({
            products: products,
            total: total,
            skip: skip,
            limit: limit
        });

    } catch (error) {
        res.status(500).json({
            message: "Error retrieving products",
            error: error.message
        });
    }
});


module.exports = router;