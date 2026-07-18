import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@cadence.app" },
    update: {},
    create: { name: "Wassim Jebali", email: "demo@cadence.app", password: passwordHash },
  });

  const taskCount = await prisma.task.count({ where: { ownerId: user.id } });
  if (taskCount === 0) {
    await prisma.task.createMany({
      data: [
        { title: "Define Q3 workspace roadmap", status: "backlog", priority: "medium", ownerId: user.id },
        { title: "Migrate auth to passkeys", status: "todo", priority: "high", ownerId: user.id },
        { title: "Fix command palette on Firefox", status: "inprogress", priority: "urgent", ownerId: user.id },
        { title: "Ship AI daily summary card", status: "done", priority: "high", ownerId: user.id },
      ],
    });
  }

  const eventCount = await prisma.event.count();
  if (eventCount === 0) {
    const today = new Date();
    const at = (h, m = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, m);
    await prisma.event.createMany({
      data: [
        { title: "Standup", startsAt: at(9), endsAt: at(9, 30), color: "#7c6cf0" },
        { title: "Design review", startsAt: at(14), endsAt: at(15), color: "#f472b6" },
      ],
    });
  }

  console.log("Seed complete:", user.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
