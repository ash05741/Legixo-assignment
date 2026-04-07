import { Request, Response } from "express";
import { Case } from "../models/Case";
import { Task } from "../models/Task";

/** GET /dashboard/summary */
export const getDashboardSummary = async (_req: Request, res: Response): Promise<void> => {
  try {
    const totalCases = await Case.countDocuments();

    // Hearings in next 7 days
    const now = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(now.getDate() + 7);

    const upcomingHearings = await Case.countDocuments({
      nextHearingDate: { $gte: now, $lte: sevenDaysLater },
    });

    const pendingTasks = await Task.countDocuments({ status: "Pending" });
    const completedTasks = await Task.countDocuments({ status: "Completed" });

    res.json({
      totalCases,
      upcomingHearings,
      pendingTasks,
      completedTasks,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch dashboard summary" });
  }
};
