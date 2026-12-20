import express from "express";
import { projectsRouter } from "./routes/projects.ts";
import { rolesRouter } from "./routes/roles.ts";
import { skillsRouter } from "./routes/skills.ts";
import { errorHandler } from "./middleware/errorHandler.ts";

export const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api/projects", projectsRouter);
app.use("/api/roles", rolesRouter);
app.use("/api/skills", skillsRouter);

app.use(errorHandler);