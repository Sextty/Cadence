import express from "express";
import cors from "cors";
import { prisma } from "./db.js";
import auth from "./routes/auth.js";
import tasks from "./routes/tasks.js";
import events from "./routes/events.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", auth);
app.use("/api/tasks", tasks);
app.use("/api/events", events);

const port = parseInt(process.env.PORT || "4200", 10);
app.listen(port, "0.0.0.0", () => console.log(`Cadence API on :${port}`));

process.on("SIGTERM", () => prisma.$disconnect().then(() => process.exit(0)));
