import { ErrorResponse } from "@azure/cosmos";
import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    res.status(400).json({ error: "The request body isn't valid JSON" });
    return;
  }

  if (error instanceof ErrorResponse && error.code === 404) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  if (error instanceof ErrorResponse && error.code === 409) {
    res.status(409).json({ error: "An item with that id already exists" });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "Something went wrong. Check the admin API's terminal for details." });
};