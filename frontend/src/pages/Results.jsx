/*
 * This page displays the final result summary for the latest patient prediction.
 * It shows diabetes and heart disease probabilities as well as the key clinical summary metadata.
 */

import React from "react";
import { Link } from "react-router-dom";
import RiskBadge from "../components/RiskBadge";
import { latestPrediction } from "../state";

export default function Results() {
  /*
   * Reads the most recent prediction from localStorage and renders it as the current patient result.
   */
  const result = latestPrediction();
  if (!result) return <Empty />;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#873a6c]">Model output</p>
        <h2 className="mt-2 text-3xl font-semibold text-[#3a0f23]">Prediction Results</h2>
        <p className="mt-1 text-sm text-[#873a6c]">Estimated risk for patient reference #{result.id || "new"}. Clinical review recommended.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ResultCard title="Diabetes Risk" risk={result.diabetesRisk} probability={result.diabetesProbability} />
        <ResultCard title="Heart Disease Risk" risk={result.heartRisk} probability={result.heartProbability} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#3a0f23]">Clinical interpretation</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Meta label="Overall risk" value={result.overallRisk || "Low"} />
            <Meta label="Model version" value={result.modelVersion || "N/A"} />
            <Meta label="Prediction timestamp" value={result.predictionTimestamp ? new Date(result.predictionTimestamp).toLocaleString() : "N/A"} />
            <Meta label="Status" value={result.status || "SUCCESS"} />
          </div>
          <p className="mt-5 rounded border border-[#f2d6d0] bg-[#fff9f8] p-3 text-sm leading-6 text-[#491734]">
            This output is a model-based estimate of risk and should not be treated as a confirmed diagnosis. It highlights factors to review clinically, supports follow-up decision-making, and informs recommended next steps.
          </p>
        </div>

        <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#3a0f23]">Next actions</h3>
          <div className="mt-4 space-y-3">
            <Link className="block rounded bg-[#7c2b5e] px-4 py-2.5 text-center font-semibold text-white hover:bg-[#6b2353]" to="/explainability">View explainability</Link>
            <Link className="block rounded border border-[#c47e8a] bg-[#fff5f6] px-4 py-2.5 text-center font-semibold text-[#491734] hover:bg-[#f2d6d0]" to="/recommendations">Recommendations</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ResultCard({ title, risk, probability }) {
  const displayProbability = Number(probability || 0).toFixed(1).replace(/\.0$/, "");
  const progress = Math.min(Math.max(Number(probability) || 0, 0), 100);
  return (
    <div className="rounded-xl border border-[#e0999a] bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-[#3a0f23]">{title}</h3>
        <RiskBadge risk={risk} />
      </div>
      <p className="mt-6 text-5xl font-semibold tracking-tight text-[#491734]">{displayProbability}%</p>
      <p className="mt-2 text-sm text-[#873a6c]">Predicted risk estimate</p>
      <div className="mt-4 h-2.5 rounded-full bg-[#f2d6d0]">
        <div className="h-2.5 rounded-full bg-[#7c2b5e]" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div className="rounded border border-[#f2d6d0] bg-[#fff9f8] p-3">
      <p className="text-xs uppercase tracking-[0.14em] text-[#873a6c]">{label}</p>
      <p className="mt-2 text-sm font-semibold text-[#3a0f23]">{value}</p>
    </div>
  );
}

function Empty() {
  return <div className="rounded-xl border border-dashed border-[#e0999a] bg-white p-8 text-center text-[#491734]">No prediction found. Run a new prediction first to see the risk report.</div>;
}
