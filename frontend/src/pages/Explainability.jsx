/*
 * This page explains why the model produced a certain risk score.
 * It presents top contributing factors from SHAP and LIME so a clinician can review the decision path.
 */

import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { latestPrediction } from "../state";
import { chartPalette } from "../theme";

export default function Explainability() {
  /*
   * Loads the latest saved explanation payload and displays the most important drivers for each disease.
   */
  const result = latestPrediction();
  if (!result) return <div className="rounded-xl border border-dashed border-[#e0999a] bg-white p-8 text-[#491734]">No explanation available yet. Run a prediction to review contributing factors.</div>;

  const diabetes = result.explanation?.diabetes || { shapFactors: [], limeFactors: [], topFactors: [] };
  const heart = result.explanation?.heart || { shapFactors: [], limeFactors: [], topFactors: [] };

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#873a6c]">Explainability</p>
        <h2 className="mt-2 text-3xl font-semibold text-[#3a0f23]">Contributing factors</h2>
        <p className="mt-1 text-sm text-[#873a6c]">Model-derived feature importance for the latest prediction. This supports clinical review, not diagnosis.</p>
      </div>
      <Explain title="Diabetes" data={diabetes} />
      <Explain title="Heart Disease" data={heart} />
    </section>
  );
}

function Explain({ title, data }) {
  const shapFactors = Array.isArray(data?.shapFactors) ? data.shapFactors : [];
  const limeFactors = Array.isArray(data?.limeFactors) ? data.limeFactors : [];
  const topFactors = Array.isArray(data?.topFactors) ? data.topFactors : [];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-[#3a0f23]">{title}: top contributors</h3>
        <div className="mt-4 h-72">
          {shapFactors.length ? (
            <ResponsiveContainer>
              <BarChart data={shapFactors}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0999a" />
                <XAxis dataKey="feature" stroke="#491734" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis stroke="#491734" />
                <Tooltip />
                <Bar dataKey="impact" fill={chartPalette[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </div>
      </div>

      <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-[#3a0f23]">{title}: interpretation</h3>
        <div className="mt-4 space-y-3">
          {topFactors.length ? (
            <div className="rounded border border-[#f2d6d0] bg-[#fff9f8] p-3 text-sm text-[#491734]">
              <span className="font-semibold text-[#3a0f23]">Top factors:</span> {topFactors.join(", ")}
            </div>
          ) : null}
          {limeFactors.length ? limeFactors.map((item, index) => (
            <div key={`${item.feature}-${index}`} className="flex items-center justify-between rounded border border-[#e0999a]/70 bg-[#f2d6d0]/50 px-3 py-2 text-[#491734]">
              <span>{item.feature}</span>
              <span className="font-semibold text-[#7c2b5e]">{item.weight ?? item.impact}</span>
            </div>
          )) : <EmptyListState />}
        </div>
      </div>
    </div>
  );
}

function EmptyChartState() {
  return <div className="grid h-full place-items-center rounded border border-dashed border-[#e0999a] text-sm text-[#873a6c]">No feature importance data available for this prediction.</div>;
}

function EmptyListState() {
  return <div className="rounded border border-dashed border-[#e0999a] p-4 text-sm text-[#873a6c]">No local explanation values available.</div>;
}
