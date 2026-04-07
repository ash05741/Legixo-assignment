import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITask extends Document {
  title: string;
  dueDate: Date;
  ownerName: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "Completed";
  caseId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },
    ownerName: {
      type: String,
      required: [true, "Owner name is required"],
      trim: true,
    },
    priority: {
      type: String,
      required: true,
      enum: {
        values: ["Low", "Medium", "High"],
        message: "Priority must be one of: Low, Medium, High",
      },
      default: "Medium",
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ["Pending", "Completed"],
        message: "Status must be one of: Pending, Completed",
      },
      default: "Pending",
    },
    caseId: {
      type: Schema.Types.ObjectId,
      ref: "Case",
      required: [true, "Case ID is required"],
    },
  },
  { timestamps: true }
);

export const Task = mongoose.model<ITask>("Task", TaskSchema);
