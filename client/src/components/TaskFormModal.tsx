import React, { useState } from "react";
import { createTask, updateTask } from "../services/api";
import { useToast } from "../context/ToastContext";
import type { ITask, TaskFormData } from "../types";

const PRIORITIES = ["Low", "Medium", "High"] as const;

interface Props {
  caseId: string;
  taskData: ITask | null;
  onClose: () => void;
  onSaved: () => void;
}

const empty: TaskFormData = {
  title: "",
  dueDate: "",
  ownerName: "",
  priority: "Medium",
  status: "Pending",
};

const TaskFormModal: React.FC<Props> = ({ caseId, taskData, onClose, onSaved }) => {
  const isEdit = !!taskData;
  const [form, setForm] = useState<TaskFormData>(
    taskData
      ? {
          title: taskData.title,
          dueDate: taskData.dueDate.split("T")[0],
          ownerName: taskData.ownerName,
          priority: taskData.priority,
          status: taskData.status,
        }
      : empty
  );
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.title) errs.title = "Task title is required";
    if (!form.dueDate) errs.dueDate = "Due date is required";
    if (!form.ownerName) errs.ownerName = "Owner name is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit && taskData) {
        await updateTask(taskData._id, form);
        showToast("Task updated successfully", "success");
      } else {
        await createTask(caseId, form);
        showToast("Task created successfully", "success");
      }
      onSaved();
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const setField = (field: keyof TaskFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEdit ? "Edit Task" : "New Task"}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Title *</label>
              <input
                className={`form-control ${errors.title ? "error" : ""}`}
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="Task title"
              />
              {errors.title && <div className="form-error">{errors.title}</div>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Due Date *</label>
                <input
                  type="date"
                  className={`form-control ${errors.dueDate ? "error" : ""}`}
                  value={form.dueDate}
                  onChange={(e) => setField("dueDate", e.target.value)}
                />
                {errors.dueDate && <div className="form-error">{errors.dueDate}</div>}
              </div>
              <div className="form-group">
                <label>Owner *</label>
                <input
                  className={`form-control ${errors.ownerName ? "error" : ""}`}
                  value={form.ownerName}
                  onChange={(e) => setField("ownerName", e.target.value)}
                  placeholder="Task owner name"
                />
                {errors.ownerName && <div className="form-error">{errors.ownerName}</div>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Priority</label>
                <select
                  className="form-control"
                  value={form.priority}
                  onChange={(e) => setField("priority", e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              {isEdit && (
                <div className="form-group">
                  <label>Status</label>
                  <select
                    className="form-control"
                    value={form.status}
                    onChange={(e) => setField("status", e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : isEdit ? "Update Task" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormModal;
