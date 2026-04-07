import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCases, deleteCase, getRole } from "../services/api";
import { useToast } from "../context/ToastContext";
import type { ICase } from "../types";
import CaseFormModal from "../components/CaseFormModal";

const STAGES = ["Filing", "Evidence", "Arguments", "Order Reserved"] as const;

const stageBadgeClass = (stage: string) => {
  const map: Record<string, string> = {
    Filing: "badge-filing",
    Evidence: "badge-evidence",
    Arguments: "badge-arguments",
    "Order Reserved": "badge-order-reserved",
  };
  return map[stage] || "";
};

const CaseList: React.FC = () => {
  const [cases, setCases] = useState<ICase[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editCase, setEditCase] = useState<ICase | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const loadCases = async () => {
    setLoading(true);
    try {
      const data = await fetchCases({ search, stage: stageFilter, startDate, endDate });
      setCases(data);
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, [search, stageFilter, startDate, endDate]);

  const handleDelete = async (id: string) => {
    try {
      await deleteCase(id);
      showToast("Case deleted successfully", "success");
      setConfirmDelete(null);
      loadCases();
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStageFilter("");
    setStartDate("");
    setEndDate("");
  };

  const hasFilters = search || stageFilter || startDate || endDate;

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2>Cases</h2>
          <p>Manage case intake records</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditCase(null); setShowModal(true); }}>
          + New Case
        </button>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-input">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by title or client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-select">
          <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
            <option value="">All Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="filter-select">
          <input
            type="date"
            className="form-control"
            style={{ padding: "0.6rem 1rem", fontSize: "0.875rem" }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            placeholder="From"
            title="Hearing from date"
          />
        </div>
        <div className="filter-select">
          <input
            type="date"
            className="form-control"
            style={{ padding: "0.6rem 1rem", fontSize: "0.875rem" }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            placeholder="To"
            title="Hearing to date"
          />
        </div>
        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : cases.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📂</div>
          <h3>No cases found</h3>
          <p>{hasFilters ? "Try adjusting your search or filters." : "Create your first case to get started."}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Case Title</th>
                <th>Client</th>
                <th>Court</th>
                <th>Type</th>
                <th>Next Hearing</th>
                <th>Stage</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c._id}>
                  <td>
                    <span
                      style={{ color: "var(--color-primary-hover)", cursor: "pointer", fontWeight: 600 }}
                      onClick={() => navigate(`/cases/${c._id}`)}
                    >
                      {c.caseTitle}
                    </span>
                  </td>
                  <td>{c.clientName}</td>
                  <td>{c.courtName}</td>
                  <td>{c.caseType}</td>
                  <td>{new Date(c.nextHearingDate).toLocaleDateString()}</td>
                  <td><span className={`badge ${stageBadgeClass(c.stage)}`}>{c.stage}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        title="View"
                        onClick={() => navigate(`/cases/${c._id}`)}
                      >
                        👁
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Edit"
                        onClick={() => { setEditCase(c); setShowModal(true); }}
                      >
                        ✏️
                      </button>
                      {getRole() === "Admin" && (
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          title="Delete"
                          onClick={() => setConfirmDelete(c._id)}
                          style={{ color: "var(--color-danger)" }}
                        >
                          🗑
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <CaseFormModal
          caseData={editCase}
          onClose={() => { setShowModal(false); setEditCase(null); }}
          onSaved={() => { setShowModal(false); setEditCase(null); loadCases(); }}
        />
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-body">
              <div className="confirm-body">
                <div className="confirm-icon">⚠️</div>
                <h3 style={{ marginBottom: "0.5rem" }}>Delete Case?</h3>
                <p>This will permanently delete the case and all associated tasks. This action cannot be undone.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseList;
