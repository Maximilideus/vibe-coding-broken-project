const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { findProductById, createOrder, getUserOrders } = require("../db");

const router = express.Router();

router.use(authenticateToken);

// GET /api/orders
router.get("/", (req, res) => {
  const orders = getUserOrders(req.user.id);
  res.json(orders);
});

// POST /api/orders
// FIX #17: Server cart was always empty because frontend never called POST /api/cart.
// Redesigned: accept cart items directly from the request body.
// FIX #18: Added null guard — if findProductById returns null, we return 400 instead of crashing.
// FIX #7 (retained): await on the async save operation.
router.post("/", async (req, res) => {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }

  // Validate all items and resolve product details
  const orderItems = [];
  for (const item of items) {
    // FIX #18: null guard — crash prevention if product not found
    const product = findProductById(Number(item.productId));
    if (!product) {
      return res.status(400).json({
        error: `Product with id ${item.productId} not found`,
      });
    }
    if (!item.quantity || item.quantity < 1) {
      return res.status(400).json({ error: "Invalid quantity" });
    }
    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
    });
  }

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const saveToDatabase = () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const order = createOrder(req.user.id, orderItems, total);
        resolve(order);
      }, 100);
    });
  };

  // FIX #7 (retained): await so we get the actual order, not a Promise object
  const order = await saveToDatabase();

  res.status(201).json({
    message: "Order placed successfully",
    order,
  });
});

module.exports = router;
