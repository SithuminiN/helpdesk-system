import express from "express";
import { PrismaClient } from "@prisma/client";
const router = express.Router();
const prisma = new PrismaClient();

router.post("/", async (req, res) => {
  const { name } = req.body;
  try {
    const category = await prisma.category.create({ data: { name } });
    res.json(category);
  } catch (e) {
    res.status(400).json({ message: "Category already exists" });
  }
});

router.get("/", async (req, res) => {
  const all = await prisma.category.findMany();
  res.json(all);
});

export default router;