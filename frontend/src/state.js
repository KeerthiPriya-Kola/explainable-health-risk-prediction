/*
 * This file keeps the last prediction in browser localStorage.
 * It lets the application move from Predict to Results, Explainability, and Recommendations
 * without needing a full backend fetch on every page transition.
 */

export function savePrediction(result) {
  localStorage.setItem("latestPrediction", JSON.stringify(result));
}

/*
 * Reads the most recent prediction saved in the browser so the results pages can display it immediately.
 */
export function latestPrediction() {
  return JSON.parse(localStorage.getItem("latestPrediction") || "null");
}

