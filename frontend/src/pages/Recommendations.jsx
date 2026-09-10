/*
 * This page shows practical follow-up actions tied to the patient’s clinical values.
 * The recommendations are generated from the same prediction payload to support next-step review.
 */

import React from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { latestPrediction } from "../state";

export default function Recommendations() {
  /*
   * Reads the saved recommendation list for the most recent prediction and renders it in a patient-friendly format.
   */
  const result = latestPrediction();
  const items = result?.recommendations || [];

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#873a6c]">Clinical guidance</p>
        <h2 className="mt-2 text-3xl font-semibold text-[#3a0f23]">Personalized recommendations</h2>
        <p className="mt-1 text-sm text-[#873a6c]">Evidence-based next steps generated from the submitted parameters; review with a clinician as needed.</p>
      </div>

      <div className="rounded-xl border border-[#e0999a] bg-white p-6 shadow-sm">
        {items.length === 0 ? (
          <div className="rounded border border-dashed border-[#e0999a] p-4 text-[#491734]">No recommendations available for this prediction.</div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item} className="flex gap-3 rounded border border-[#c47e8a]/60 bg-[#fdf3f4] px-4 py-3 text-[#491734]">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#7c2b5e]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-[#e0999a] bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3 text-[#491734]">
          <ShieldAlert className="mt-0.5 shrink-0 text-[#7c2b5e]" size={20} />
          <p className="text-sm leading-6">
            Recommendations support a clinical review conversation and are not a diagnosis or guaranteed treatment plan. The model estimates risk based on submitted data and should be interpreted alongside the patient’s full clinical context.
          </p>
        </div>
      </div>
    </section>
  );
}
