import { Request, Response } from "express";
import { Task } from "../models/Task";
import { Case } from "../models/Case";
import mongoose from "mongoose";

const formatValidationError = (err: unknown): string => {
  if (err instanceof mongoose.Error.ValidationError) {
    return Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }
  return (err as Error).message;
};

/** POST /cases/:id/tasks */
export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const caseId = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      res.status(400).json({ error: "Invalid case ID" });
      return;
    }
    const caseExists = await Case.findById(caseId);
    if (!caseExists) {
      res.status(404).json({ error: "Case not found" });
      return;
    }
    const task = new Task({ ...req.body, caseId });
    const saved = await task.save();
    res.status(201).json(saved);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ error: formatValidationError(err) });
      return;
    }
    res.status(500).json({ error: "Failed to create task" });
  }
};

/** GET /cases/:id/tasks */
export const getTasksByCase = async (req: Request, res: Response): Promise<void> => {
  try {
    const caseId = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      res.status(400).json({ error: "Invalid case ID" });
      return;
    }
    const tasks = await Task.find({ caseId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

/** PUT /tasks/:id */
export const updateTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid task ID" });
      return;
    }
    const updated = await Task.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.json(updated);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ error: formatValidationError(err) });
      return;
    }
    res.status(500).json({ error: "Failed to update task" });
  }
};

/** DELETE /tasks/:id */
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid task ID" });
      return;
    }
    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task" });
  }
};

/** PATCH /tasks/:id/status */
export const toggleTaskStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid task ID" });
      return;
    }
    const { status } = req.body;
    if (!status || !["Pending", "Completed"].includes(status)) {
      res.status(400).json({ error: "Status must be 'Pending' or 'Completed'" });
      return;
    }
    const updated = await Task.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!updated) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update task status" });
  }
};
