const express = require("express");
const router = express.Router();
const productStore = require("../data/products");

// GET /api/products - List all products
router.get("/", (req, res) => {
    const products = productStore.getAll();
    res.json(products);
});

// GET /api/products/:id - Get product by ID
router.get("/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const product = productStore.getById(id);

    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
});

// POST /api/products - Create a new product
router.post("/", (req, res) => {
    const { name, description, price, category, inStock } = req.body;

    if (!name || !description || price === undefined || !category || inStock === undefined) {
        return res.status(400).json({ message: "Missing required fields: name, description, price, category, inStock" });
    }

    const newProduct = productStore.create({ name, description, price, category, inStock });
    res.status(201).json(newProduct);
});

// PUT /api/products/:id - Update a product
router.put("/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { name, description, price, category, inStock } = req.body;

    if (!name || !description || price === undefined || !category || inStock === undefined) {
        return res.status(400).json({ message: "Missing required fields: name, description, price, category, inStock" });
    }

    const updated = productStore.update(id, { name, description, price, category, inStock });

    if (!updated) {
        return res.status(404).json({ message: "Product not found" });
    }

    res.json(updated);
});

// DELETE /api/products/:id - Delete a product
router.delete("/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const deleted = productStore.remove(id);

    if (!deleted) {
        return res.status(404).json({ message: "Product not found" });
    }

    res.status(204).send();
});

module.exports = router;
