import React, { useState } from "react";
import { createCase, updateCase } from "../services/api";
import { useToast } from "../context/ToastContext";
import type { ICase, CaseFormData } from "../types";

const STAGES = ["Filing", "Evidence", "Arguments", "Order Reserved"] as const;

interface Props {
  caseData: ICase | null;
  onClose: () => void;
  onSaved: () => void;
}

const empty: CaseFormData = {
  caseTitle: "",
  clientName: "",
  courtName: "",
  caseType: "",
  nextHearingDate: "",
  stage: "Filing",
  notes: "",
};

const CaseFormModal: React.FC<Props> = ({ caseData, onClose, onSaved }) => {
  const isEdit = !!caseData;
  const [form, setForm] = useState<CaseFormData>(
    caseData
      ? {
          caseTitle: caseData.caseTitle,
          clientName: caseData.clientName,
          courtName: caseData.courtName,
          caseType: caseData.caseType,
          nextHearingDate: caseData.nextHearingDate.split("T")[0],
          stage: caseData.stage,
          notes: caseData.notes || "",
        }
      : empty
  );
  const [errors, setErrors] = useState<Partial<Record<keyof CaseFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.caseTitle || form.caseTitle.length < 3) errs.caseTitle = "Title must be at least 3 characters";
    if (!form.clientName) errs.clientName = "Client name is required";
    if (!form.courtName) errs.courtName = "Court name is required";
    if (!form.caseType) errs.caseType = "Case type is required";
    if (!form.nextHearingDate) errs.nextHearingDate = "Hearing date is required";
    if (!form.stage) errs.stage = "Stage is required";
    if (form.notes && form.notes.length > 1000) errs.notes = "Notes cannot exceed 1000 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit && caseData) {
        await updateCase(caseData._id, form);
        showToast("Case updated successfully", "success");
      } else {
        await createCase(form);
        showToast("Case created successfully", "success");
      }
      onSaved();
    } catch (err: unknown) {
      showToast((err as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const setField = (field: keyof CaseFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEdit ? "Edit Case" : "New Case"}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Case Title *</label>
              <input
                className={`form-control ${errors.caseTitle ? "error" : ""}`}
                value={form.caseTitle}
                onChange={(e) => setField("caseTitle", e.target.value)}
                placeholder="Enter case title"
              />
              {errors.caseTitle && <div className="form-error">{errors.caseTitle}</div>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Client Name *</label>
                <input
                  className={`form-control ${errors.clientName ? "error" : ""}`}
                  value={form.clientName}
                  onChange={(e) => setField("clientName", e.target.value)}
                  placeholder="Client name"
                />
                {errors.clientName && <div className="form-error">{errors.clientName}</div>}
              </div>
              <div className="form-group">
                <label>Court Name *</label>
                <input
                  className={`form-control ${errors.courtName ? "error" : ""}`}
                  value={form.courtName}
                  onChange={(e) => setField("courtName", e.target.value)}
                  placeholder="Court name"
                />
                {errors.courtName && <div className="form-error">{errors.courtName}</div>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Case Type *</label>
                <input
                  className={`form-control ${errors.caseType ? "error" : ""}`}
                  value={form.caseType}
                  onChange={(e) => setField("caseType", e.target.value)}
                  placeholder="e.g. Civil, Criminal"
                />
                {errors.caseType && <div className="form-error">{errors.caseType}</div>}
              </div>
              <div className="form-group">
                <label>Stage *</label>
                <select
                  className={`form-control ${errors.stage ? "error" : ""}`}
                  value={form.stage}
                  onChange={(e) => setField("stage", e.target.value)}
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {errors.stage && <div className="form-error">{errors.stage}</div>}
              </div>
            </div>

            <div className="form-group">
              <label>Next Hearing Date *</label>
              <input
                type="date"
                className={`form-control ${errors.nextHearingDate ? "error" : ""}`}
                value={form.nextHearingDate}
                onChange={(e) => setField("nextHearingDate", e.target.value)}
              />
              {errors.nextHearingDate && <div className="form-error">{errors.nextHearingDate}</div>}
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                className={`form-control ${errors.notes ? "error" : ""}`}
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
                placeholder="Optional notes (max 1000 chars)"
                rows={3}
              />
              {errors.notes && <div className="form-error">{errors.notes}</div>}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : isEdit ? "Update Case" : "Create Case"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CaseFormModal;
