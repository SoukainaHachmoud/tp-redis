require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const { connectRedis } = require("./config/redis");
const productRoutes = require("./routes/productRoutes");

const app = express();

app.use(express.json());

// Routes
app.use("/", productRoutes);

// Démarrage du serveur
const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();

        app.listen(process.env.PORT, () => {
            console.log(
                `Server running on http://localhost:${process.env.PORT}`
            );
        });

    } catch (error) {
        console.log("Server startup error:", error);
        process.exit(1);
    }
};

app.get("/", (req, res) => {
    res.send("API Products is running successfully!");
});

app.use("/", productRoutes);
startServer();