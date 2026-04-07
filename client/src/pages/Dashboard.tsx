import React from "react";
import { useQuery } from "@apollo/client";
import { DASHBOARD_SUMMARY_QUERY } from "../graphql/queries";

const Dashboard: React.FC = () => {
  const { data, loading, error } = useQuery(DASHBOARD_SUMMARY_QUERY, {
    fetchPolicy: "network-only",
  });

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <h2>Dashboard</h2>
          <p>Hearing readiness overview</p>
        </div>
        <div className="loader"><div className="spinner" /></div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="page-header">
          <h2>Dashboard</h2>
          <p>Hearing readiness overview</p>
        </div>
        <div className="empty-state">
          <div className="empty-icon">⚠️</div>
          <h3>Failed to load dashboard</h3>
          <p>{error.message}</p>
        </div>
      </div>
    );
  }

  const summary = data?.dashboardSummary;

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Hearing readiness overview</p>
      </div>

      <div className="metric-grid">
        <div className="metric-card primary">
          <div className="metric-icon">📁</div>
          <div className="metric-value">{summary?.totalCases ?? 0}</div>
          <div className="metric-label">Total Active Cases</div>
        </div>

        <div className="metric-card info">
          <div className="metric-icon">📅</div>
          <div className="metric-value">{summary?.upcomingHearings ?? 0}</div>
          <div className="metric-label">Hearings in Next 7 Days</div>
        </div>

        <div className="metric-card warning">
          <div className="metric-icon">⏳</div>
          <div className="metric-value">{summary?.pendingTasks ?? 0}</div>
          <div className="metric-label">Pending Tasks</div>
        </div>

        <div className="metric-card success">
          <div className="metric-icon">✅</div>
          <div className="metric-value">{summary?.completedTasks ?? 0}</div>
          <div className="metric-label">Completed Tasks</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
