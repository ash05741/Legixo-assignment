import { Request, Response } from "express";
import { Case } from "../models/Case";
import { Task } from "../models/Task";
import mongoose from "mongoose";

// Helper to extract Mongoose validation errors
const formatValidationError = (err: unknown): string => {
  if (err instanceof mongoose.Error.ValidationError) {
    return Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }
  return (err as Error).message;
};

/** POST /cases */
export const createCase = async (req: Request, res: Response): Promise<void> => {
  try {
    const newCase = new Case(req.body);
    const saved = await newCase.save();
    res.status(201).json(saved);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ error: formatValidationError(err) });
      return;
    }
    res.status(500).json({ error: "Failed to create case" });
  }
};

/** GET /cases — supports search & filter via query params */
export const getCases = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, stage, startDate, endDate } = req.query;
    const filter: Record<string, unknown> = {};

    // Search by caseTitle or clientName (case-insensitive)
    if (search && typeof search === "string") {
      filter.$or = [
        { caseTitle: { $regex: search, $options: "i" } },
        { clientName: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by stage
    if (stage && typeof stage === "string") {
      filter.stage = stage;
    }

    // Filter by hearing date range
    if (startDate || endDate) {
      filter.nextHearingDate = {};
      if (startDate && typeof startDate === "string") {
        (filter.nextHearingDate as Record<string, Date>).$gte = new Date(startDate);
      }
      if (endDate && typeof endDate === "string") {
        (filter.nextHearingDate as Record<string, Date>).$lte = new Date(endDate);
      }
    }

    const cases = await Case.find(filter).sort({ createdAt: -1 });
    res.json(cases);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch cases" });
  }
};

/** GET /cases/:id */
export const getCaseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid case ID" });
      return;
    }
    const found = await Case.findById(id);
    if (!found) {
      res.status(404).json({ error: "Case not found" });
      return;
    }
    res.json(found);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch case" });
  }
};

/** PUT /cases/:id */
export const updateCase = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid case ID" });
      return;
    }
    const updated = await Case.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      res.status(404).json({ error: "Case not found" });
      return;
    }
    res.json(updated);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ error: formatValidationError(err) });
      return;
    }
    res.status(500).json({ error: "Failed to update case" });
  }
};

/** DELETE /cases/:id — cascade deletes associated tasks */
export const deleteCase = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid case ID" });
      return;
    }
    const deleted = await Case.findByIdAndDelete(id);
    if (!deleted) {
      res.status(404).json({ error: "Case not found" });
      return;
    }
    // Cascade: remove all tasks associated with this case
    await Task.deleteMany({ caseId: id });
    res.json({ message: "Case and associated tasks deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete case" });
  }
};
