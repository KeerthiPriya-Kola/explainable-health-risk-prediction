package com.miniproject.healthrisk.dto;

/*
 * This DTO represents the response returned after a prediction is processed.
 * It provides the frontend with the risk values, explanation data, and recommendation list
 * needed by the Results, Explainability, and Recommendations pages.
 */

import java.util.List;
import java.util.Map;

public record PredictionResponse(
        Long id,
        String diabetesRisk,
        String heartRisk,
        Double diabetesProbability,
        Double heartProbability,
        Map<String, Object> explanation,
        List<String> recommendations,
        String overallRisk,
        String modelVersion,
        String predictionTimestamp,
        String status
) {
}

