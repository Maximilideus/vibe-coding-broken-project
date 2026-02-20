const express = require("express");
const { products, findProductById } = require("../db");

const router = express.Router();

// BUG FIX #4: Was router.post("/") — GET /api/products returned 404 because
// the frontend calls fetchProducts() via GET, but the route was POST
router.get("/", (req, res) => {
  let result = [...products];

  const { category, search } = req.query;

  if (category && category !== "all") {
    result = result.filter((p) => p.category === category);
  }

  if (search) {
    result = result.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json(result);
});

// GET /api/products/:id
router.get("/:id", (req, res) => {
  // BUG FIX #5: Was findProductById(parseInt(req.params.productId))
  // but the param name is "id" (from "/:id"), not "productId" — always returned undefined
  const product = findProductById(parseInt(req.params.id));

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  res.json(product);
});

module.exports = router;
