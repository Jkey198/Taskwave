import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.taskHistory.deleteMany();
  await prisma.taskTag.deleteMany();
  await prisma.task.deleteMany();
  await prisma.gitHubLink.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.taskStatus.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.boardMember.deleteMany();
  await prisma.board.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const password = await bcrypt.hash("password123", 12);

  const alice = await prisma.user.create({
    data: { name: "Alice Chen", email: "alice@example.com", password },
  });
  const bob = await prisma.user.create({
    data: { name: "Bob Smith", email: "bob@example.com", password },
  });
  const carol = await prisma.user.create({
    data: { name: "Carol Davis", email: "carol@example.com", password },
  });

  // Create board
  const board = await prisma.board.create({
    data: {
      title: "Product Launch Q3",
      description: "Track all tasks for the Q3 product launch. Ride the wave!",
      type: "PUBLIC",
    },
  });

  // Add members
  await prisma.boardMember.createMany({
    data: [
      { boardId: board.id, userId: alice.id, role: "OWNER" },
      { boardId: board.id, userId: bob.id, role: "ADMIN" },
      { boardId: board.id, userId: carol.id, role: "MEMBER" },
    ],
  });

  // Create custom statuses
  const backlog = await prisma.taskStatus.create({
    data: { boardId: board.id, name: "Backlog", color: "#6b7280", order: 0 },
  });
  const todo = await prisma.taskStatus.create({
    data: { boardId: board.id, name: "To Do", color: "#3b82f6", order: 1 },
  });
  const inProgress = await prisma.taskStatus.create({
    data: { boardId: board.id, name: "In Progress", color: "#f59e0b", order: 2 },
  });
  const inReview = await prisma.taskStatus.create({
    data: { boardId: board.id, name: "In Review", color: "#8b5cf6", order: 3 },
  });
  const done = await prisma.taskStatus.create({
    data: { boardId: board.id, name: "Done", color: "#10b981", order: 4, isDone: true },
  });

  // Create tags
  const bug = await prisma.tag.create({
    data: { boardId: board.id, name: "bug", color: "#ef4444" },
  });
  const feature = await prisma.tag.create({
    data: { boardId: board.id, name: "feature", color: "#3b82f6" },
  });
  const design = await prisma.tag.create({
    data: { boardId: board.id, name: "design", color: "#ec4899" },
  });
  const docs = await prisma.tag.create({
    data: { boardId: board.id, name: "docs", color: "#14b8a6" },
  });

  // Create tasks with history
  const task1 = await prisma.task.create({
    data: {
      title: "Design new landing page",
      description: "Create a modern landing page that showcases Taskwave's key features",
      boardId: board.id,
      statusId: inProgress.id,
      createdById: alice.id,
      order: 0,
    },
  });
  await prisma.taskHistory.create({
    data: { taskId: task1.id, field: "status", newValue: "In Progress", userId: alice.id },
  });
  await prisma.taskTag.create({ data: { taskId: task1.id, tagId: design.id } });
  await prisma.taskTag.create({ data: { taskId: task1.id, tagId: feature.id } });

  const task2 = await prisma.task.create({
    data: {
      title: "Implement WebSocket notifications",
      description: "Set up real-time notification system using Socket.io",
      boardId: board.id,
      statusId: todo.id,
      createdById: bob.id,
      order: 1,
    },
  });
  await prisma.taskHistory.create({ data: { taskId: task2.id, field: "status", newValue: "Todo", userId: bob.id } });
  await prisma.taskTag.create({ data: { taskId: task2.id, tagId: feature.id } });

  const task3 = await prisma.task.create({
    data: {
      title: "Fix login redirect bug",
      description: "Users are not redirected after successful login on mobile",
      boardId: board.id,
      statusId: inReview.id,
      createdById: carol.id,
      order: 2,
    },
  });
  await prisma.taskHistory.create({ data: { taskId: task3.id, field: "status", newValue: "In Review", oldValue: "In Progress", userId: carol.id } });
  await prisma.taskHistory.create({
    data: { taskId: task3.id, field: "status", newValue: "In Progress", oldValue: "To Do", userId: carol.id, createdAt: new Date(Date.now() - 3600000) },
  });
  await prisma.taskTag.create({ data: { taskId: task3.id, tagId: bug.id } });

  const task4 = await prisma.task.create({
    data: {
      title: "Write API documentation",
      description: "Document all REST endpoints with examples",
      boardId: board.id,
      statusId: backlog.id,
      createdById: alice.id,
      order: 3,
    },
  });
  await prisma.taskHistory.create({ data: { taskId: task4.id, field: "status", newValue: "Backlog", userId: alice.id } });
  await prisma.taskTag.create({ data: { taskId: task4.id, tagId: docs.id } });

  const task5 = await prisma.task.create({
    data: {
      title: "Add drag-and-drop reordering",
      description: "Implement drag and drop for tasks within and across columns",
      boardId: board.id,
      statusId: todo.id,
      createdById: bob.id,
      order: 4,
    },
  });
  await prisma.taskHistory.create({ data: { taskId: task5.id, field: "status", newValue: "Todo", userId: bob.id } });
  await prisma.taskTag.create({ data: { taskId: task5.id, tagId: feature.id } });

  const task6 = await prisma.task.create({
    data: {
      title: "Setup CI/CD pipeline",
      description: "Configure GitHub Actions for automated testing and deployment",
      boardId: board.id,
      statusId: done.id,
      createdById: alice.id,
      order: 5,
      githubLink: {
        create: {
          url: "https://github.com/taskwave/taskwave/pull/42",
          pullRequestId: "42",
          autoClose: true,
        },
      },
    },
  });
  await prisma.taskHistory.create({ data: { taskId: task6.id, field: "status", newValue: "Done", oldValue: "In Review", userId: alice.id } });
  await prisma.taskHistory.create({
    data: { taskId: task6.id, field: "status", newValue: "In Review", oldValue: "In Progress", userId: alice.id, createdAt: new Date(Date.now() - 7200000) },
  });
  await prisma.taskTag.create({ data: { taskId: task6.id, tagId: feature.id } });

  // Create some notifications
  await prisma.notification.createMany({
    data: [
      { userId: alice.id, type: "task_updated", message: "Bob moved 'Implement WebSocket notifications' from To Do to In Progress", link: `/boards/${board.id}?task=${task2.id}` },
      { userId: bob.id, type: "task_created", message: "Alice created task 'Design new landing page'", link: `/boards/${board.id}?task=${task1.id}` },
      { userId: carol.id, type: "task_updated", message: "Alice closed 'Setup CI/CD pipeline' via PR #42", link: `/boards/${board.id}?task=${task6.id}` },
    ],
  });

  console.log("Seeding complete!");
  console.log("Demo accounts:");
  console.log("  alice@example.com / password123 (Owner)");
  console.log("  bob@example.com / password123 (Admin)");
  console.log("  carol@example.com / password123 (Member)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
