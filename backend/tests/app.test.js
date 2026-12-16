const request = require("supertest");
const app = require("../src/app");

describe("NexFlow API", () => {
  describe("GET /api/health", () => {
    test("should return API health status", async () => {
      const response = await request(app).get("/api/health");

      expect(response.statusCode).toBe(200);

      expect(response.body).toEqual({
        success: true,
        message: "NexFlow API is running",
      });
    });
  });

  describe("404 Handler", () => {
    test("should return 404 for unknown routes", async () => {
      const response = await request(app).get("/api/unknown");

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("Route not found");
    });
  });

  describe("Error Handler", () => {
    test("should reject malformed JSON", async () => {
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        const response = await request(app)
          .post("/api/workflows")
          .set("Content-Type", "application/json")
          .send('{"name":');

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Unexpected end of JSON input");
      } finally {
        consoleSpy.mockRestore();
      }
    });
  });

  describe("CORS", () => {
    test("should include the configured frontend origin", async () => {
      const response = await request(app)
        .get("/api/health")
        .set("Origin", "http://localhost:5173");

      expect(response.statusCode).toBe(200);

      expect(response.headers["access-control-allow-origin"]).toBe(
        "http://localhost:5173",
      );
    });
  });
});
