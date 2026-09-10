package com.miniproject.healthrisk.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.miniproject.healthrisk.model.Prediction;
import com.miniproject.healthrisk.repository.PatientRepository;
import com.miniproject.healthrisk.repository.PredictionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PredictionServiceTest {

    @Mock
    private PatientRepository patientRepository;

    @Mock
    private PredictionRepository predictionRepository;

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private PredictionService service;

    @Test
    void dashboardShouldReturnRiskBreakdownAndPercentages() {
        service = new PredictionService(patientRepository, predictionRepository, restTemplate, new ObjectMapper(), "http://localhost:5000");

        Prediction highRisk = new Prediction();
        highRisk.setDiabetesRisk("High");
        highRisk.setHeartRisk("Low");

        Prediction mediumRisk = new Prediction();
        mediumRisk.setDiabetesRisk("Medium");
        mediumRisk.setHeartRisk("Low");

        Prediction lowRisk = new Prediction();
        lowRisk.setDiabetesRisk("Low");
        lowRisk.setHeartRisk("Low");

        when(predictionRepository.count()).thenReturn(3L);
        when(predictionRepository.findAll()).thenReturn(List.of(highRisk, mediumRisk, lowRisk));

        Map<String, Object> dashboard = service.dashboard();

        assertEquals(3L, dashboard.get("totalPredictions"));
        assertEquals(1L, dashboard.get("highRiskPredictions"));
        assertEquals(1L, dashboard.get("mediumRiskPredictions"));
        assertEquals(1L, dashboard.get("lowRiskPredictions"));
        assertEquals(33.33, ((Number) dashboard.get("highRiskPercentage")).doubleValue(), 0.01);
        assertEquals(33.33, ((Number) dashboard.get("mediumRiskPercentage")).doubleValue(), 0.01);
        assertEquals(33.33, ((Number) dashboard.get("lowRiskPercentage")).doubleValue(), 0.01);
    }
}
