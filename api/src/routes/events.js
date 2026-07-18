import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (_req, res) => {
  const events = await prisma.event.findMany({ orderBy: { startsAt: "asc" } });
  res.json(events);
});

router.post("/", async (req, res) => {
  const { title, startsAt, endsAt, color } = req.body;
  if (!title || !startsAt || !endsAt) {
    return res.status(400).json({ error: "title, startsAt, endsAt required" });
  }
  const event = await prisma.event.create({
    data: { title, startsAt: new Date(startsAt), endsAt: new Date(endsAt), color: color || "#7c6cf0" },
  });
  res.status(201).json(event);
});

export default router;
