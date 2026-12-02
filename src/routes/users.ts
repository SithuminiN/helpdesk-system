
import { Router } from "express";
import {prisma} from "../utils/prisma";
import { auth } from "../middleware/auth";
import { checkRole } from "../middleware/role";

const router = Router();

router.get("/", auth, checkRole("ADMIN"), async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
  res.json(users);
});

export default router;