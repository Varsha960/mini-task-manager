const request = require("supertest");
const app = require("../src/app");

async function signup(email = "tasks@example.com") {
  const res = await request(app)
    .post("/api/auth/signup")
    .send({ name: "Task User", email, password: "Secret123!" });

  return res.body.token;
}

describe("tasks", () => {
  it("requires authentication", async () => {
    await request(app).get("/api/tasks").expect(401);
  });

  it("creates, lists, updates, and deletes a user task", async () => {
    const token = await signup();

    const created = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Write README", description: "Document setup", status: "pending" })
      .expect(201);

    const taskId = created.body.task._id;

    const list = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(list.body.tasks).toHaveLength(1);

    const updated = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "completed" })
      .expect(200);

    expect(updated.body.task.status).toBe("completed");

    await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);
  });
});

