/*
 * This page renders the operational dashboard for the application.
 * It shows totals, risk distribution, and recent prediction activity from the backend dashboard API.
 */

import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Clock3, TrendingUp } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { api } from "../api";
import { chartPalette } from "../theme";

const initialStats = {
  totalPredictions: 0,
  highRiskPredictions: 0,
  mediumRiskPredictions: 0,
  lowRiskPredictions: 0,
  highRiskPercentage: 0,
  mediumRiskPercentage: 0,
  lowRiskPercentage: 0,
  lastUpdated: null,
  recentPredictions: []
};

export default function Dashboard() {
  /*
   * Fetches dashboard metrics from the backend and keeps the UI synchronized with the stored prediction history.
   */
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard")
      .then((res) => setStats(res.data || initialStats))
      .catch(() => setStats(initialStats))
      .finally(() => setLoading(false));
  }, []);

  const total = Number(stats.totalPredictions) || 0;
  const hasData = total > 0 || (stats.recentPredictions || []).length > 0;

  const riskData = useMemo(() => [
    { name: "High Risk", value: Number(stats.highRiskPredictions) || 0, color: chartPalette[0] },
    { name: "Medium Risk", value: Number(stats.mediumRiskPredictions) || 0, color: chartPalette[1] },
    { name: "Low Risk", value: Number(stats.lowRiskPredictions) || 0, color: chartPalette[3] }
  ], [stats]);

  const recent = Array.isArray(stats.recentPredictions) ? stats.recentPredictions : [];

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-2 border-b border-[#e0999a] pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#873a6c]">Operations</p>
          <h2 className="mt-2 text-3xl font-semibold text-[#3a0f23]">Clinical Dashboard</h2>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#e0999a] bg-white/70 px-3 py-1.5 text-xs text-[#491734]">
          <Clock3 size={14} />
          {stats.lastUpdated ? `Updated ${new Date(stats.lastUpdated).toLocaleString()}` : "Awaiting prediction data"}
        </div>
      </header>

      {loading ? <LoadingState /> : !hasData ? <EmptyState /> : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Metric label="Total predictions" value={total} tone="primary" icon={<Activity size={16} />} />
            <Metric label="High-risk patients" value={stats.highRiskPredictions || 0} tone="danger" icon={<AlertTriangle size={16} />} />
            <Metric label="Medium-risk patients" value={stats.mediumRiskPredictions || 0} tone="warning" icon={<TrendingUp size={16} />} />
            <Metric label="Low-risk patients" value={stats.lowRiskPredictions || 0} tone="success" icon={<CheckCircle2 size={16} />} />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#3a0f23]">Risk Summary</h3>
                <span className="text-sm text-[#873a6c]">{total} total</span>
              </div>
              <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={riskData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={92} paddingAngle={3}>
                        {riskData.map((entry, index) => <Cell key={entry.name} fill={entry.color || chartPalette[index % chartPalette.length]} />)}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}`, 'Patients']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {riskData.map((entry) => (
                    <div key={entry.name} className="rounded border border-[#f1d5d4] bg-[#fff8f8] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-[#491734]">
                          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: entry.color }} />
                          {entry.name}
                        </div>
                        <span className="text-sm font-semibold text-[#3a0f23]">{entry.value}</span>
                      </div>
                      <div className="mt-2 h-2 rounded bg-[#f2d6d0]">
                        <div className="h-2 rounded" style={{ width: `${total ? ((entry.value / total) * 100) : 0}%`, background: entry.color }} />
                      </div>
                      <p className="mt-2 text-xs text-[#873a6c]">{total ? `${((entry.value / total) * 100).toFixed(1)}% of predictions` : '0.0% of predictions'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
              <h3 className="text-lg font-semibold text-[#3a0f23]">Operational Summary</h3>
              <div className="mt-4 space-y-4">
                <StatRow label="High-risk percentage" value={`${Number(stats.highRiskPercentage || 0).toFixed(1)}%`} />
                <StatRow label="Medium-risk percentage" value={`${Number(stats.mediumRiskPercentage || 0).toFixed(1)}%`} />
                <StatRow label="Low-risk percentage" value={`${Number(stats.lowRiskPercentage || 0).toFixed(1)}%`} />
                <StatRow label="Recent activity" value={`${recent.length} stored predictions`} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#3a0f23]">Recent Predictions</h3>
              <span className="text-sm text-[#873a6c]">Latest 10</span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#f2d6d0] text-[#873a6c]">
                    <th className="py-3 pr-4 font-medium">Patient</th>
                    <th className="py-3 pr-4 font-medium">Overall risk</th>
                    <th className="py-3 pr-4 font-medium">Probability</th>
                    <th className="py-3 pr-4 font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((item) => (
                    <tr key={item.id} className="border-b border-[#f8ece8] text-[#491734]">
                      <td className="py-3 pr-4 font-medium">#{item.id}</td>
                      <td className="py-3 pr-4"><RiskPill risk={item.overallRisk || "Low"} /></td>
                      <td className="py-3 pr-4">{Number(item.probability || 0).toFixed(1)}%</td>
                      <td className="py-3 pr-4">{item.timestamp ? new Date(item.timestamp).toLocaleString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function Metric({ label, value, tone, icon }) {
  /*
   * Displays one KPI card with a color-coded clinical tone.
   */
  const tones = {
    primary: "border-[#d9a8b5] bg-[#fdf2f7] text-[#3a0f23]",
    danger: "border-[#f0b7c0] bg-[#fff4f5] text-[#491734]",
    warning: "border-[#efc6a0] bg-[#fff7f0] text-[#491734]",
    success: "border-[#bfd3b0] bg-[#f4f9f1] text-[#491734]"
  };
  return (
    <div className={`rounded-xl border p-5 shadow-sm ${tones[tone] || tones.primary}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#873a6c]">{label}</p>
        <span className="rounded-full bg-white/80 p-2 text-[#7c2b5e]">{icon}</span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-[#3a0f23]">{value}</p>
    </div>
  );
}

function RiskPill({ risk }) {
  const styles = {
    High: "bg-[#fce7ea] text-[#8d2a40] border-[#e8b2bf]",
    Medium: "bg-[#fff3d9] text-[#8b5a00] border-[#efd796]",
    Low: "bg-[#eaf7ea] text-[#2b6a38] border-[#b9d7b9]"
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[risk] || styles.Low}`}>{risk || "Low"}</span>;
}

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded border border-[#f1d5d4] bg-[#fff8f8] px-3 py-2.5 text-sm text-[#491734]">
      <span>{label}</span>
      <span className="font-semibold text-[#3a0f23]">{value}</span>
    </div>
  );
}

function LoadingState() {
  return <div className="rounded-xl border border-[#e0999a] bg-white p-6 text-[#491734]">Loading clinical dashboard…</div>;
}

function EmptyState() {
  return <div className="rounded-xl border border-dashed border-[#c47e8a] bg-white p-8 text-center text-[#491734]">No prediction data available yet. Submit a patient risk assessment to populate the dashboard.</div>;
}

