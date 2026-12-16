const request = require("supertest");
const app = require("../src/app");

describe("AI Workflow Generation API", () => {
  const endpoint = "/api/ai/generate-workflow";

  test("should generate a leave management workflow", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ prompt: "Create a leave management workflow" });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.workflow.name).toBe("Leave Management Workflow");
    expect(response.body.workflow.nodes).toHaveLength(4);
  });

  test("should generate an expense approval workflow", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ prompt: "Create an expense approval workflow" });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.workflow.name).toBe("Expense Approval Workflow");
  });

  test("should generate an IT access request workflow", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ prompt: "Create an IT access request workflow" });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.workflow.name).toBe("IT Access Request Workflow");
  });

  test("should reject an unsupported workflow prompt", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ prompt: "Create a payroll workflow" });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an empty prompt", async () => {
    const response = await request(app).post(endpoint).send({ prompt: "" });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject a prompt longer than 500 characters", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ prompt: "a".repeat(501) });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
