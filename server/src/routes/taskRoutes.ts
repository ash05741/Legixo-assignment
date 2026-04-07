import { Router } from "express";
import {
  createTask,
  getTasksByCase,
  updateTask,
  deleteTask,
  toggleTaskStatus,
} from "../controllers/taskController";

const router = Router();

// Nested under /cases/:id/tasks
router.post("/cases/:id/tasks", createTask);
router.get("/cases/:id/tasks", getTasksByCase);

// Direct task operations
router.put("/tasks/:id", updateTask);
router.delete("/tasks/:id", deleteTask);
router.patch("/tasks/:id/status", toggleTaskStatus);

export default router;
