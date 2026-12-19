import express from "express";
import { projectsRouter } from "./routes/projects.ts";

export const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api/projects", projectsRouter);