export interface ICase {
  _id: string;
  caseTitle: string;
  clientName: string;
  courtName: string;
  caseType: string;
  nextHearingDate: string;
  stage: "Filing" | "Evidence" | "Arguments" | "Order Reserved";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITask {
  _id: string;
  title: string;
  dueDate: string;
  ownerName: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "Completed";
  caseId: string;
  createdAt: string;
  updatedAt: string;
}

export interface IDashboardSummary {
  totalCases: number;
  upcomingHearings: number;
  pendingTasks: number;
  completedTasks: number;
}

export type UserRole = "Admin" | "Intern";

export interface CaseFormData {
  caseTitle: string;
  clientName: string;
  courtName: string;
  caseType: string;
  nextHearingDate: string;
  stage: ICase["stage"];
  notes: string;
}

export interface TaskFormData {
  title: string;
  dueDate: string;
  ownerName: string;
  priority: ITask["priority"];
  status: ITask["status"];
}
