import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const STATUSES = ["backlog", "todo", "inprogress", "done"];
const PRIORITIES = ["low", "medium", "high", "urgent"];

router.get("/", async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: { ownerId: req.user.sub },
    orderBy: { createdAt: "desc" },
  });
  res.json(tasks);
});

router.post("/", async (req, res) => {
  const { title, priority } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: "title required" });

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      priority: PRIORITIES.includes(priority) ? priority : "medium",
      status: "todo",
      ownerId: req.user.sub,
    },
  });
  res.status(201).json(task);
});

router.patch("/:id", async (req, res) => {
  const { title, status, priority } = req.body;
  const data = {};
  if (title !== undefined) data.title = title;
  if (status !== undefined) {
    if (!STATUSES.includes(status)) return res.status(400).json({ error: "invalid status" });
    data.status = status;
  }
  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) return res.status(400).json({ error: "invalid priority" });
    data.priority = priority;
  }

  // Scope the update to the caller's own task — matches WHERE id = ? AND ownerId = ?
  const { count } = await prisma.task.updateMany({
    where: { id: req.params.id, ownerId: req.user.sub },
    data,
  });
  if (count === 0) return res.status(404).json({ error: "not found" });
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const { count } = await prisma.task.deleteMany({ where: { id: req.params.id, ownerId: req.user.sub } });
  if (count === 0) return res.status(404).json({ error: "not found" });
  res.json({ deleted: req.params.id });
});

export default router;
