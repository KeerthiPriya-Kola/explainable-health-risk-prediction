package com.miniproject.healthrisk.service;

/*
 * This class is the main business logic layer for the application.
 * It coordinates the frontend request, calls the Python ML service,
 * saves patient and prediction records into MySQL, and prepares the
 * data needed by the dashboard, results, explainability, and recommendations screens.
 */

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.miniproject.healthrisk.dto.PredictionRequest;
import com.miniproject.healthrisk.dto.PredictionResponse;
import com.miniproject.healthrisk.model.Patient;
import com.miniproject.healthrisk.model.Prediction;
import com.miniproject.healthrisk.repository.PatientRepository;
import com.miniproject.healthrisk.repository.PredictionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class PredictionService {
    private static final DateTimeFormatter TIMESTAMP_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    private final PatientRepository patientRepository;
    private final PredictionRepository predictionRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper mapper;
    private final String mlServiceUrl;

    public PredictionService(PatientRepository patientRepository, PredictionRepository predictionRepository,
                             RestTemplate restTemplate, ObjectMapper mapper,
                             @Value("${ml.service-url}") String mlServiceUrl) {
        this.patientRepository = patientRepository;
        this.predictionRepository = predictionRepository;
        this.restTemplate = restTemplate;
        this.mapper = mapper;
        this.mlServiceUrl = mlServiceUrl;
    }

    /*
     * This is the most important workflow in the backend.
     * It receives a patient assessment, calls the Flask ML service,
     * persists the patient and final prediction in the database,
     * and returns the information that the frontend displays in the Results page.
     */
    public PredictionResponse predict(PredictionRequest request) {
        Map<String, Object> mlResponse;
        try {
            mlResponse = restTemplate.postForObject(mlServiceUrl + "/predict", request, Map.class);
        } catch (RestClientException ex) {
            throw new IllegalStateException("The prediction service is not available right now.", ex);
        }

        if (mlResponse == null || !mlResponse.containsKey("diseases")) {
            throw new IllegalStateException("The prediction service returned an invalid response.");
        }

        Map<String, Object> diseases = (Map<String, Object>) mlResponse.get("diseases");
        Map<String, Object> diabetes = asMap(diseases.get("diabetes"));
        Map<String, Object> heart = asMap(diseases.get("heart"));
        List<String> recommendations = coerceStringList(mlResponse.get("recommendations"));

        Patient patient = new Patient();
        patient.setAge(request.age());
        patient.setGender(request.gender());
        patient.setGlucose(request.glucose());
        patient.setBmi(request.bmi());
        patient.setCholesterol(request.cholesterol());
        patient.setBloodPressure(request.bloodPressure());
        patient.setHeartRate(request.heartRate());
        patientRepository.save(patient);

        Prediction prediction = new Prediction();
        prediction.setPatient(patient);
        prediction.setDiabetesProbability(readDouble(diabetes, "probability"));
        prediction.setHeartProbability(readDouble(heart, "probability"));
        prediction.setDiabetesRisk(readString(diabetes, "risk"));
        prediction.setHeartRisk(readString(heart, "risk"));
        prediction.setModelVersion("2026-06-22-explainability-v3");
        prediction.setExplanationJson(writeJson(Map.of("diabetes", diabetes.get("explanation"), "heart", heart.get("explanation"))));
        prediction.setRecommendationsJson(writeJson(recommendations));
        predictionRepository.save(prediction);

        return toResponse(prediction);
    }

    public Map<String, Object> explanation(Long id) {
        return readJson(findPrediction(id).getExplanationJson(), new TypeReference<>() {});
    }

    public List<String> recommendation(Long id) {
        return readJson(findPrediction(id).getRecommendationsJson(), new TypeReference<>() {});
    }

    /*
     * This method calculates the real operational summary shown on the dashboard.
     * It counts total predictions, groups them by risk level, and prepares recent records
     * for the chart and table in the UI without fabricating any patient data.
     */
    public Map<String, Object> dashboard() {
        List<Prediction> predictions = predictionRepository.findAll();
        long total = predictions.size();
        long high = predictions.stream().filter(p -> "High".equalsIgnoreCase(p.getDiabetesRisk()) || "High".equalsIgnoreCase(p.getHeartRisk())).count();
        long medium = predictions.stream().filter(p -> "Medium".equalsIgnoreCase(p.getDiabetesRisk()) || "Medium".equalsIgnoreCase(p.getHeartRisk())).count();
        long low = predictions.stream().filter(p -> "Low".equalsIgnoreCase(p.getDiabetesRisk()) || "Low".equalsIgnoreCase(p.getHeartRisk())).count();

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("totalPredictions", total);
        dashboard.put("highRiskPredictions", high);
        dashboard.put("mediumRiskPredictions", medium);
        dashboard.put("lowRiskPredictions", low);
        dashboard.put("highRiskPercentage", formatPercentage(high, total));
        dashboard.put("mediumRiskPercentage", formatPercentage(medium, total));
        dashboard.put("lowRiskPercentage", formatPercentage(low, total));
        dashboard.put("lastUpdated", LocalDateTime.now().format(TIMESTAMP_FORMATTER));
        dashboard.put("recentPredictions", predictionRepository.findTop10ByOrderByPredictionDateDesc().stream().map(this::summarizePrediction).toList());
        return dashboard;
    }

    private PredictionResponse toResponse(Prediction prediction) {
        String overallRisk = computeOverallRisk(prediction.getDiabetesRisk(), prediction.getHeartRisk());
        return new PredictionResponse(
                prediction.getId(),
                prediction.getDiabetesRisk(),
                prediction.getHeartRisk(),
                prediction.getDiabetesProbability(),
                prediction.getHeartProbability(),
                explanation(prediction.getId()),
                recommendation(prediction.getId()),
                overallRisk,
                prediction.getModelVersion(),
                prediction.getPredictionDate().format(TIMESTAMP_FORMATTER),
                "SUCCESS"
        );
    }

    private Prediction findPrediction(Long id) {
        return predictionRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Prediction not found: " + id));
    }

    private String writeJson(Object value) {
        try {
            return mapper.writeValueAsString(value);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to serialize prediction payload", ex);
        }
    }

    private <T> T readJson(String value, TypeReference<T> type) {
        try {
            return mapper.readValue(value, type);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to parse stored prediction payload", ex);
        }
    }

    private Map<String, Object> asMap(Object obj) {
        if (obj instanceof Map<?, ?> map) {
            return (Map<String, Object>) map;
        }
        return new LinkedHashMap<>();
    }

    private Double readDouble(Map<String, Object> values, String key) {
        Object value = values.get(key);
        if (value instanceof Number number) {
            return number.doubleValue();
        }
        return 0.0;
    }

    private String readString(Map<String, Object> values, String key) {
        Object value = values.get(key);
        return value == null ? "Low" : String.valueOf(value);
    }

    private Double formatPercentage(long value, long total) {
        if (total == 0) {
            return 0.0;
        }
        return Math.round((value * 10000d / total)) / 100d;
    }

    private String computeOverallRisk(String diabetesRisk, String heartRisk) {
        if ("High".equalsIgnoreCase(diabetesRisk) || "High".equalsIgnoreCase(heartRisk)) {
            return "High";
        }
        if ("Medium".equalsIgnoreCase(diabetesRisk) || "Medium".equalsIgnoreCase(heartRisk)) {
            return "Medium";
        }
        return "Low";
    }

    private List<String> coerceStringList(Object val) {
        if (val instanceof List<?> list) {
            List<String> values = new ArrayList<>();
            for (Object item : list) {
                if (item != null) {
                    values.add(String.valueOf(item));
                }
            }
            return values;
        }
        return new ArrayList<>();
    }

    private Map<String, Object> summarizePrediction(Prediction prediction) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", prediction.getId());
        row.put("diabetesRisk", prediction.getDiabetesRisk());
        row.put("heartRisk", prediction.getHeartRisk());
        row.put("overallRisk", computeOverallRisk(prediction.getDiabetesRisk(), prediction.getHeartRisk()));
        row.put("probability", Math.max(prediction.getDiabetesProbability(), prediction.getHeartProbability()));
        row.put("timestamp", prediction.getPredictionDate().format(TIMESTAMP_FORMATTER));
        return row;
    }
}

