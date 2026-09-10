package com.miniproject.healthrisk.controller;

/*
 * This controller exposes the backend REST API used by the frontend.
 * It is the HTTP-facing layer that receives patient input, calls the service layer,
 * and returns prediction results, explanations, recommendations, and dashboard metrics.
 */

import com.miniproject.healthrisk.dto.PredictionRequest;
import com.miniproject.healthrisk.dto.PredictionResponse;
import com.miniproject.healthrisk.service.PredictionService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.OPTIONS})
public class PredictionController {
    private final PredictionService service;

    public PredictionController(PredictionService service) {
        this.service = service;
    }

    /*
     * This endpoint is used when the user submits patient clinical values from the Predict page.
     * The request is validated, forwarded to the ML service, stored in the database, and returned
     * as a structured prediction response for the UI to display.
     */
    @PostMapping("/predict")
    @Operation(summary = "Predict diabetes and heart disease risk")
    public PredictionResponse predict(@Valid @RequestBody PredictionRequest request) {
        return service.predict(request);
    }

    /*
     * This endpoint retrieves the explanation payload saved for a stored prediction.
     * The frontend uses it on the Explainability page to show which features influenced the result.
     */
    @GetMapping("/explanation/{id}")
    public Map<String, Object> explanation(@PathVariable Long id) {
        return service.explanation(id);
    }

    /*
     * This endpoint returns the recommendation list linked to a saved prediction.
     * The user can view it on the Recommendations page after submitting a prediction.
     */
    @GetMapping("/recommendation/{id}")
    public List<String> recommendation(@PathVariable Long id) {
        return service.recommendation(id);
    }

    /*
     * This endpoint provides aggregated operational data for the dashboard.
     * It returns totals, percentages, and recent activity from stored predictions.
     */
    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return service.dashboard();
    }
}

