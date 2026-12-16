const mongoose = require("mongoose");
const request = require("supertest");
const os = require("os");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../src/app");
const Workflow = require("../src/models/Workflow");
const Execution = require("../src/models/Execution");

jest.setTimeout(120000);

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: {
      os,
    },
  });
});

afterEach(async () => {
  await Workflow.deleteMany({});
  await Execution.deleteMany({});
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("Dashboard API", () => {
  test("should return zero statistics when database is empty", async () => {
    const response = await request(app).get("/api/dashboard/stats");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.statistics).toEqual({
      totalWorkflows: 0,
      activeWorkflows: 0,
      completedExecutions: 0,
      pendingExecutions: 0,
      failedExecutions: 0,
    });

    expect(response.body.recentWorkflows).toEqual([]);
    expect(response.body.recentExecutions).toEqual([]);
  });

  test("should return correct workflow and execution statistics", async () => {
    const workflow = await Workflow.create({
      name: "Leave Approval Workflow",
      description: "Employee leave approval",
      status: "active",
      nodes: [
        {
          id: "1",
          type: "trigger",
          position: { x: 100, y: 100 },
          data: { label: "Leave Submitted" },
        },
      ],
      edges: [],
    });

    await Workflow.create({
      name: "Expense Workflow",
      status: "draft",
      nodes: [],
      edges: [],
    });

    await Execution.create({
      workflow: workflow._id,
      status: "completed",
      completedAt: new Date(),
      logs: [],
    });

    await Execution.create({
      workflow: workflow._id,
      status: "failed",
      completedAt: new Date(),
      logs: [],
    });

    await Execution.create({
      workflow: workflow._id,
      status: "running",
      logs: [],
    });

    const response = await request(app).get("/api/dashboard/stats");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.statistics).toEqual({
      totalWorkflows: 2,
      activeWorkflows: 1,
      completedExecutions: 1,
      pendingExecutions: 1,
      failedExecutions: 1,
    });
  });

  test("should return recent workflows and executions", async () => {
    const workflow = await Workflow.create({
      name: "IT Access Workflow",
      description: "IT access approval",
      status: "active",
      nodes: [],
      edges: [],
    });

    await Execution.create({
      workflow: workflow._id,
      status: "completed",
      completedAt: new Date(),
      logs: [],
    });

    const response = await request(app).get("/api/dashboard/stats");

    expect(response.statusCode).toBe(200);
    expect(response.body.recentWorkflows).toHaveLength(1);
    expect(response.body.recentWorkflows[0].name).toBe("IT Access Workflow");

    expect(response.body.recentExecutions).toHaveLength(1);
    expect(response.body.recentExecutions[0].workflow.name).toBe(
      "IT Access Workflow",
    );
  });
});
