require("dotenv").config();
process.env.RECAPTCHA_BYPASS ||= "jest-only-recaptcha-bypass";
const recaptchaTestSecret = process.env.RECAPTCHA_BYPASS;
const request = require("supertest");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
const prisma = require("../db/prisma");
let agent;
let saveRes;
let csrfToken;
const { app, server } = require("../app");

beforeAll(async () => {
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();
  agent = request.agent(app);
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

describe("register a user ", () => {
  let saveRes = null;

  it("46. it creates the user entry", async () => {
    const newUser = {
      name: "John Deere",
      email: "jdeere@example.com",
      password: "Pa$$word20",
    };
    saveRes = await agent
      .post("/api/users/register")
      .set("X-Recaptcha-Test", recaptchaTestSecret)
      .send(newUser);
    expect(saveRes.status).toBe(201);
  });

  it("47. Registration returns an object with the expected name.", () => {
    expect(saveRes.body.user.name).toBe("John Deere");
  });

  it("48. The returned object includes a csrfToken.", () => {
    expect(saveRes.body.csrfToken).toBeDefined();
  });
});

it("49. You can logon as the newly registered user.", async () => {
  saveRes = await agent.post("/api/users/logon").send({
    email: "jdeere@example.com",
    password: "Pa$$word20",
  });
  csrfToken = saveRes.body.csrfToken;
  expect(saveRes.status).toBe(200);
});

it("50. You are logged in: /api/tasks should not return a 401.", async () => {
  saveRes = await agent.get("/api/tasks");
  expect(saveRes.status).not.toBe(401);
});

it("51. You can log out.", async () => {
  saveRes = await agent
    .post("/api/users/logoff")
    .set("X-CSRF-TOKEN", csrfToken);
  expect(saveRes.status).toBe(200);
});

it("52. You are really logged out: /api/tasks now returns a 401.", async () => {
  saveRes = await agent.get("/api/tasks");
  expect(saveRes.status).toBe(401);
});

it("Registration rejects invalid user data.", async () => {
  saveRes = await agent
    .post("/api/users/register")
    .set("X-Recaptcha-Test", recaptchaTestSecret)
    .send({
      name: "John Deere",
      email: "jdeere@example.com",
    });
  expect(saveRes.status).toBe(400);
});

it("Registration rejects requests without a valid reCAPTCHA token or test bypass.", async () => {
  saveRes = await agent.post("/api/users/register").send({});
  expect(saveRes.status).toBe(400);
  expect(saveRes.body.message).toBe(
    "Bot verification failed. Please complete the reCAPTCHA.",
  );
});
