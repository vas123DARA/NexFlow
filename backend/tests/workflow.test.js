const mongoose = require("mongoose");
const request = require("supertest");
const os = require("os");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../src/app");
const Workflow = require("../src/models/Workflow");

jest.setTimeout(120000);

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: {
      os: os,
    },
  });
});

afterEach(async () => {
  await Workflow.deleteMany({});
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("Workflow API", () => {
  const workflowData = {
    name: "Employee Leave Approval",
    description: "Automates employee leave requests",
    status: "draft",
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
    ],
    edges: [
      {
        id: "e1-2",
        source: "1",
        target: "2",
      },
    ],
  };

  test("should create a workflow", async () => {
    const response = await request(app)
      .post("/api/workflows")
      .send(workflowData);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe(workflowData.name);
  });

  test("should return all workflows", async () => {
    await Workflow.create(workflowData);

    const response = await request(app).get("/api/workflows");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(1);
    expect(response.body.data[0].name).toBe(workflowData.name);
  });

  test("should return a workflow by ID", async () => {
    const workflow = await Workflow.create(workflowData);

    const response = await request(app).get(`/api/workflows/${workflow._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe(workflowData.name);
  });

  test("should update a workflow", async () => {
    const workflow = await Workflow.create(workflowData);

    const response = await request(app)
      .put(`/api/workflows/${workflow._id}`)
      .send({
        name: "Updated Leave Approval",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe("Updated Leave Approval");
  });

  test("should delete a workflow", async () => {
    const workflow = await Workflow.create(workflowData);

    const response = await request(app).delete(
      `/api/workflows/${workflow._id}`,
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedWorkflow = await Workflow.findById(workflow._id);

    expect(deletedWorkflow).toBeNull();
  });

  test("should reject a workflow without a name", async () => {
    const response = await request(app).post("/api/workflows").send({
      description: "Workflow without a name",
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an invalid workflow status", async () => {
    const response = await request(app).post("/api/workflows").send({
      name: "Invalid Workflow",
      status: "published",
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject duplicate node IDs", async () => {
    const invalidWorkflow = {
      ...workflowData,
      nodes: [
        workflowData.nodes[0],
        {
          ...workflowData.nodes[1],
          id: "1",
        },
      ],
    };

    const response = await request(app)
      .post("/api/workflows")
      .send(invalidWorkflow);

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject connections to nonexistent nodes", async () => {
    const invalidWorkflow = {
      ...workflowData,
      edges: [
        {
          id: "e1-3",
          source: "1",
          target: "999",
        },
      ],
    };

    const response = await request(app)
      .post("/api/workflows")
      .send(invalidWorkflow);

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an invalid workflow ID", async () => {
    const response = await request(app).get("/api/workflows/invalid-id");

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should return 404 for a nonexistent workflow", async () => {
    const id = new mongoose.Types.ObjectId();

    const response = await request(app).get(`/api/workflows/${id}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("should reject unexpected request fields", async () => {
    const response = await request(app)
      .post("/api/workflows")
      .send({
        ...workflowData,
        unexpectedField: "invalid",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
