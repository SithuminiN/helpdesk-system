import { Router } from "express";
import { auth } from "../middleware/auth";

const router = Router();

router.get("/", auth, async (req, res) => {
  res.json(["LOW", "MEDIUM", "HIGH", "URGENT"]);
});

export default router;