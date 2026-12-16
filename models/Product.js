const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        id: {
            type: Number,
            required: true,
            unique: true
        }
    },
    {
        strict: false
    }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;