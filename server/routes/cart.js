const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { getUserCart, addToCart, removeFromCart, clearCart, findProductById } = require("../db");

const router = express.Router();

router.use(authenticateToken);

// GET /api/cart
router.get("/", (req, res) => {
  const cart = getUserCart(req.user.id);

  const enrichedCart = cart.map((item) => {
    const product = findProductById(item.productId);
    return {
      ...item,
      product: product || null,
    };
  });

  // BUG FIX #6: Was item.count — should be item.quantity (matches db.js structure)
  const total = enrichedCart.reduce((sum, item) => {
    return sum + (item.product ? item.product.price * item.quantity : 0);
  }, 0);

  res.json({ items: enrichedCart, total });
});

// POST /api/cart
router.post("/", (req, res) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity || quantity < 1) {
    return res.status(400).json({ error: "Valid productId and quantity are required" });
  }

  const product = findProductById(productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (product.stock < quantity) {
    return res.status(400).json({ error: "Not enough stock available" });
  }

  const cart = addToCart(req.user.id, productId, quantity);
  res.json({ message: "Item added to cart", cart });
});

// DELETE /api/cart/:productId — must come BEFORE DELETE /
router.delete("/:productId", (req, res) => {
  const productId = parseInt(req.params.productId);
  const cart = removeFromCart(req.user.id, productId);
  res.json({ message: "Item removed from cart", cart });
});

// DELETE /api/cart
router.delete("/", (req, res) => {
  clearCart(req.user.id);
  res.json({ message: "Cart cleared" });
});

module.exports = router;
