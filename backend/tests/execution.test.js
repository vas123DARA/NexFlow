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

describe("Workflow Execution API", () => {
  const workflowData = {
    name: "Leave Approval Workflow",
    description: "Tests workflow execution",
    status: "active",
    nodes: [
      {
        id: "1",
        type: "trigger",
        position: { x: 100, y: 100 },
        data: { label: "Leave Request Submitted" },
      },
      {
        id: "2",
        type: "approval",
        position: { x: 300, y: 100 },
        data: { label: "Manager Approval" },
      },
      {
        id: "3",
        type: "action",
        position: { x: 500, y: 100 },
        data: { label: "Send Notification" },
      },
    ],
    edges: [
      { id: "e1-2", source: "1", target: "2" },
      { id: "e2-3", source: "2", target: "3" },
    ],
  };

  test("should execute a workflow successfully", async () => {
    const workflow = await Workflow.create(workflowData);

    const response = await request(app).post(
      `/api/executions/${workflow._id}/run`,
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.execution.status).toBe("completed");
    expect(response.body.execution.logs).toHaveLength(3);
    expect(response.body.execution.completedAt).toBeTruthy();
  });

  test("should save execution history", async () => {
    const workflow = await Workflow.create(workflowData);

    await request(app).post(`/api/executions/${workflow._id}/run`);

    const response = await request(app).get(
      `/api/executions/${workflow._id}/history`,
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(1);
    expect(response.body.executions[0].status).toBe("completed");
  });

  test("should return an empty history when no executions exist", async () => {
    const workflow = await Workflow.create(workflowData);

    const response = await request(app).get(
      `/api/executions/${workflow._id}/history`,
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(0);
    expect(response.body.executions).toEqual([]);
  });

  test("should reject an invalid workflow ID when running", async () => {
    const response = await request(app).post("/api/executions/invalid-id/run");

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an invalid workflow ID when fetching history", async () => {
    const response = await request(app).get(
      "/api/executions/invalid-id/history",
    );

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should return 404 when executing a nonexistent workflow", async () => {
    const id = new mongoose.Types.ObjectId();

    const response = await request(app).post(`/api/executions/${id}/run`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("should return 404 when fetching history for a nonexistent workflow", async () => {
    const id = new mongoose.Types.ObjectId();

    const response = await request(app).get(`/api/executions/${id}/history`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("should record a failed execution for a workflow with no trigger", async () => {
    const invalidWorkflow = await Workflow.create({
      ...workflowData,
      name: "Invalid Execution Workflow",
      nodes: [
        {
          id: "1",
          type: "action",
          position: { x: 100, y: 100 },
          data: { label: "Send Notification" },
        },
      ],
      edges: [],
    });

    const response = await request(app).post(
      `/api/executions/${invalidWorkflow._id}/run`,
    );

    expect(response.statusCode).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.execution.status).toBe("failed");
  });
});
