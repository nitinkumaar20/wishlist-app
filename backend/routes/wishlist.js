import express from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
const router = express.Router();
const prisma = new PrismaClient();

// Middleware to check JWT
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

router.get("/", authMiddleware, async (req, res) => {
  const wishlist = await prisma.wishlist.findMany({
    where: { userId: req.userId },
  });
  res.json(wishlist);
});

router.post("/", authMiddleware, async (req, res) => {
  const { productId, productName } = req.body;
  const item = await prisma.wishlist.create({
    data: { productId, productName, userId: req.userId },
  });
  res.json(item);
});

router.delete("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  await prisma.wishlist.delete({ where: { id: parseInt(id) } });
  res.json({ message: "Removed from wishlist" });
});

router.get("/wishlist", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId; 
    const wishlist = await prisma.wishlist.findMany({
      where: { userId },
    });
    res.json(wishlist);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch wishlist" });
  }
});


export default router;
