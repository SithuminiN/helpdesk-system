import { Router } from "express";
import { prisma } from "../utils/prisma";
import { auth } from "../middleware/auth";

const router = Router();

router.get("/", auth, async (req: any, res) => {
  const tickets = await prisma.ticket.findMany({
    include: {
      category: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      assignedTo: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      comments: true
    }
  });
  res.json(tickets);
});

router.post("/", auth, async (req: any, res) => {
  const { title, description, priority, categoryId } = req.body;
  const ticket = await prisma.ticket.create({
    data: { title, description, priority, categoryId, createdById: req.user.id }
  });
  res.json(ticket);
});

export default router;