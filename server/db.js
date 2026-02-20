// In-memory database for ShopIt

const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    description: "Premium noise-cancelling wireless headphones with 30h battery life",
    price: 299.99,
    category: "electronics",
    image: "https://picsum.photos/seed/headphones/400/300",
    stock: 15,
    rating: 4.5,
  },
  {
    id: 2,
    name: "Mechanical Keyboard",
    description: "RGB mechanical gaming keyboard with Cherry MX switches",
    price: 149.99,
    category: "electronics",
    image: "https://picsum.photos/seed/keyboard/400/300",
    stock: 25,
    rating: 4.7,
  },
  {
    id: 3,
    name: "Running Shoes",
    description: "Lightweight running shoes with advanced cushioning technology",
    // BUG FIX #8: price was "89.99" (string) instead of 89.99 (number)
    // This caused NaN in total calculations: "89.99" * 2 = NaN
    price: 89.99,
    category: "sports",
    image: "https://picsum.photos/seed/shoes/400/300",
    stock: 30,
    rating: 4.3,
  },
  {
    id: 4,
    name: "Coffee Maker",
    description: "Programmable drip coffee maker with thermal carafe, 12-cup capacity",
    price: 79.99,
    category: "home",
    image: "https://picsum.photos/seed/coffee/400/300",
    stock: 10,
    rating: 4.1,
  },
  {
    id: 5,
    name: "Laptop Backpack",
    description: "Water-resistant laptop backpack with USB charging port, fits 15.6 inch",
    price: 59.99,
    category: "accessories",
    image: "https://picsum.photos/seed/backpack/400/300",
    stock: 20,
    rating: 4.6,
  },
  {
    id: 6,
    name: "Smart Watch",
    description: "Fitness tracker with heart rate monitor, GPS, and 7-day battery",
    price: 199.99,
    category: "electronics",
    image: "https://picsum.photos/seed/watch/400/300",
    stock: 8,
    rating: 4.4,
  },
  {
    id: 7,
    name: "LED Desk Lamp",
    description: "LED desk lamp with adjustable brightness and color temperature",
    price: 45.99,
    category: "home",
    image: "https://picsum.photos/seed/lamp/400/300",
    stock: 50,
    rating: 4.0,
  },
  {
    id: 8,
    name: "Yoga Mat",
    description: "Non-slip eco-friendly yoga mat with carrying strap, 6mm thick",
    price: 29.99,
    category: "sports",
    image: "https://picsum.photos/seed/yoga/400/300",
    stock: 40,
    rating: 4.2,
  },
  {
    id: 9,
    name: "Bluetooth Speaker",
    description: "Portable waterproof bluetooth speaker with 360-degree sound",
    price: 69.99,
    category: "electronics",
    image: "https://picsum.photos/seed/speaker/400/300",
    stock: 18,
    rating: 4.3,
  },
  {
    id: 10,
    name: "Ceramic Plant Pot Set",
    description: "Set of 3 minimalist ceramic plant pots with drainage holes",
    price: 34.99,
    category: "home",
    image: "https://picsum.photos/seed/pots/400/300",
    stock: 35,
    rating: 4.5,
  },
];

const users = [];
const carts = {};
const orders = [];

let nextUserId = 1;
let nextOrderId = 1;

function findUserByEmail(email) {
  return users.find((u) => u.email === email);
}

function findProductById(id) {
  return products.find((p) => p.id === id);
}

function createUser(name, email, password) {
  const user = {
    id: nextUserId++,
    name,
    email,
    password,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  return user;
}

function getUserCart(userId) {
  if (!carts[userId]) {
    carts[userId] = [];
  }
  return carts[userId];
}

function addToCart(userId, productId, quantity) {
  const cart = getUserCart(userId);
  const existing = cart.find((item) => item.productId === productId);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }

  return cart;
}

function removeFromCart(userId, productId) {
  const cart = getUserCart(userId);
  carts[userId] = cart.filter((item) => item.productId !== productId);
  return carts[userId];
}

function clearCart(userId) {
  carts[userId] = [];
}

function createOrder(userId, items, total) {
  const order = {
    id: nextOrderId++,
    userId,
    items,
    total,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  return order;
}

function getUserOrders(userId) {
  return orders.filter((o) => o.userId === userId);
}

module.exports = {
  products,
  users,
  carts,
  orders,
  findUserByEmail,
  findProductById,
  createUser,
  getUserCart,
  addToCart,
  removeFromCart,
  clearCart,
  createOrder,
  getUserOrders,
};
