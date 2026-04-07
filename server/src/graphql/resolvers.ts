import { Case } from "../models/Case";
import { Task } from "../models/Task";

export const resolvers = {
  Query: {
    dashboardSummary: async () => {
      const totalCases = await Case.countDocuments();

      const now = new Date();
      const sevenDaysLater = new Date();
      sevenDaysLater.setDate(now.getDate() + 7);

      const upcomingHearings = await Case.countDocuments({
        nextHearingDate: { $gte: now, $lte: sevenDaysLater },
      });

      const pendingTasks = await Task.countDocuments({ status: "Pending" });
      const completedTasks = await Task.countDocuments({ status: "Completed" });

      return { totalCases, upcomingHearings, pendingTasks, completedTasks };
    },
  },
  Mutation: {
    updateTaskStatus: async (
      _: unknown,
      { taskId, status }: { taskId: string; status: string }
    ) => {
      if (!["Pending", "Completed"].includes(status)) {
        throw new Error("Status must be 'Pending' or 'Completed'");
      }
      const task = await Task.findByIdAndUpdate(taskId, { status }, { new: true });
      if (!task) {
        throw new Error("Task not found");
      }
      return task;
    },
  },
};
