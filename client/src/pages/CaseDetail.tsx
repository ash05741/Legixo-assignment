import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation } from "@apollo/client";
import {
  fetchCaseById,
  fetchTasks,
  deleteTask,
  getRole,
  deleteCase,
} from "../services/api";
import { UPDATE_TASK_STATUS_MUTATION } from "../graphql/queries";
import { useToast } from "../context/ToastContext";
import TaskFormModal from "../components/TaskFormModal";
import CaseFormModal from "../components/CaseFormModal";
import type { ICase, ITask } from "../types";

const priorityClass = (p: string) => `badge badge-${p.toLowerCase()}`;
const stageBadgeClass = (stage: string) => {
  const map: Record<string, string> = {
    Filing: "badge-filing",
    Evidence: "badge-evidence",
    Arguments: "badge-arguments",
    "Order Reserved": "badge-order-reserved",
  };
  return `badge ${map[stage] || ""}`;
};

const CaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [caseData, setCaseData] = useState<ICase | null>(null);
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editTask, setEditTask] = useState<ITask | null>(null);
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [confirmDeleteTask, setConfirmDeleteTask] = useState<string | null>(null);
  const [confirmDeleteCase, setConfirmDeleteCase] = useState(false);

  const [updateTaskStatusGql] = useMutation(UPDATE_TASK_STATUS_MUTATION);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [c, t] = await Promise.all([fetchCaseById(id), fetchTasks(id)]);
      setCaseData(c);
      setTasks(t);
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleStatus = async (task: ITask) => {
    const newStatus = task.status === "Pending" ? "Completed" : "Pending";
    try {
      // Using GraphQL mutation for status toggle (bonus)
      await updateTaskStatusGql({ variables: { taskId: task._id, status: newStatus } });
      showToast(`Task marked as ${newStatus}`, "success");
      loadData();
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
      showToast("Task deleted", "success");
      setConfirmDeleteTask(null);
      loadData();
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    }
  };

  const handleDeleteCase = async () => {
    if (!id) return;
    try {
      await deleteCase(id);
      showToast("Case deleted successfully", "success");
      navigate("/cases");
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    }
  };

  if (loading) {
    return <div className="loader"><div className="spinner" /></div>;
  }

  if (!caseData) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📂</div>
        <h3>Case not found</h3>
        <p>The case you are looking for does not exist or was deleted.</p>
        <button className="btn btn-primary" style={{ marginTop: "1rem" }} onClick={() => navigate("/cases")}>
          Back to Cases
        </button>
      </div>
    );
  }

  const pendingTasks = tasks.filter((t) => t.status === "Pending");
  const completedTasks = tasks.filter((t) => t.status === "Completed");

  return (
    <div>
      <button className="back-link" onClick={() => navigate("/cases")}>
        ← Back to Cases
      </button>

      <div className="case-detail-header">
        <div>
          <h2 style={{ marginBottom: "0.25rem" }}>{caseData.caseTitle}</h2>
          <span className={stageBadgeClass(caseData.stage)}>{caseData.stage}</span>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowCaseModal(true)}>
            ✏️ Edit
          </button>
          {getRole() === "Admin" && (
            <button className="btn btn-danger btn-sm" onClick={() => setConfirmDeleteCase(true)}>
              🗑 Delete
            </button>
          )}
        </div>
      </div>

      {/* Case info grid */}
      <div className="case-detail-info">
        <div className="info-item">
          <label>Client</label>
          <span>{caseData.clientName}</span>
        </div>
        <div className="info-item">
          <label>Court</label>
          <span>{caseData.courtName}</span>
        </div>
        <div className="info-item">
          <label>Case Type</label>
          <span>{caseData.caseType}</span>
        </div>
        <div className="info-item">
          <label>Next Hearing</label>
          <span>{new Date(caseData.nextHearingDate).toLocaleDateString()}</span>
        </div>
        {caseData.notes && (
          <div className="info-item" style={{ gridColumn: "1 / -1" }}>
            <label>Notes</label>
            <span>{caseData.notes}</span>
          </div>
        )}
      </div>

      {/* Task Section */}
      <div className="section-header">
        <h3>Hearing Tasks ({tasks.length})</h3>
        <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setShowTaskModal(true); }}>
          + Add Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state" style={{ padding: "2rem" }}>
          <div className="empty-icon">📋</div>
          <h3>No tasks yet</h3>
          <p>Create hearing preparation tasks to track readiness.</p>
        </div>
      ) : (
        <>
          {/* Pending Tasks */}
          {pendingTasks.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.75rem" }}>
                Pending ({pendingTasks.length})
              </div>
              <div className="task-list">
                {pendingTasks.map((task) => (
                  <div className="task-card" key={task._id}>
                    <button className="task-check" onClick={() => handleToggleStatus(task)} title="Mark completed">
                      ✓
                    </button>
                    <div className="task-info">
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        <span>📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                        <span>👤 {task.ownerName}</span>
                        <span className={priorityClass(task.priority)}>{task.priority}</span>
                      </div>
                    </div>
                    <div className="task-actions">
                      <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => { setEditTask(task); setShowTaskModal(true); }}>
                        ✏️
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Delete" style={{ color: "var(--color-danger)" }} onClick={() => setConfirmDeleteTask(task._id)}>
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed Tasks */}
          {completedTasks.length > 0 && (
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.75rem" }}>
                Completed ({completedTasks.length})
              </div>
              <div className="task-list">
                {completedTasks.map((task) => (
                  <div className="task-card completed" key={task._id}>
                    <button className="task-check" onClick={() => handleToggleStatus(task)} title="Mark pending">
                      ✓
                    </button>
                    <div className="task-info">
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        <span>📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                        <span>👤 {task.ownerName}</span>
                        <span className={priorityClass(task.priority)}>{task.priority}</span>
                      </div>
                    </div>
                    <div className="task-actions">
                      <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => { setEditTask(task); setShowTaskModal(true); }}>
                        ✏️
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Delete" style={{ color: "var(--color-danger)" }} onClick={() => setConfirmDeleteTask(task._id)}>
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Task Form Modal */}
      {showTaskModal && id && (
        <TaskFormModal
          caseId={id}
          taskData={editTask}
          onClose={() => { setShowTaskModal(false); setEditTask(null); }}
          onSaved={() => { setShowTaskModal(false); setEditTask(null); loadData(); }}
        />
      )}

      {/* Case Edit Modal */}
      {showCaseModal && (
        <CaseFormModal
          caseData={caseData}
          onClose={() => setShowCaseModal(false)}
          onSaved={() => { setShowCaseModal(false); loadData(); }}
        />
      )}

      {/* Confirm Delete Task */}
      {confirmDeleteTask && (
        <div className="modal-overlay" onClick={() => setConfirmDeleteTask(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-body">
              <div className="confirm-body">
                <div className="confirm-icon">⚠️</div>
                <h3 style={{ marginBottom: "0.5rem" }}>Delete Task?</h3>
                <p>This action cannot be undone.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmDeleteTask(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDeleteTask(confirmDeleteTask)}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Case */}
      {confirmDeleteCase && (
        <div className="modal-overlay" onClick={() => setConfirmDeleteCase(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-body">
              <div className="confirm-body">
                <div className="confirm-icon">⚠️</div>
                <h3 style={{ marginBottom: "0.5rem" }}>Delete Case?</h3>
                <p>This will permanently delete the case and all associated tasks.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmDeleteCase(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDeleteCase}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseDetail;
