package com.miniproject.healthrisk.model;

/*
 * This entity represents a stored ML prediction result.
 * It keeps the diabetes and heart risk outputs along with the explanation and recommendations
 * so the frontend can show the result, explainability, and recommendation pages later.
 */

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "predictions")
public class Prediction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "patient_id")
    private Patient patient;
    @Column(name = "diabetes_probability")
    private Double diabetesProbability;
    @Column(name = "heart_probability")
    private Double heartProbability;
    @Column(name = "diabetes_risk")
    private String diabetesRisk;
    @Column(name = "heart_risk")
    private String heartRisk;
    @Column(name = "model_version")
    private String modelVersion;
    @Column(name = "prediction_date")
    private LocalDateTime predictionDate = LocalDateTime.now();
    @Lob
    @Column(columnDefinition = "TEXT")
    private String explanationJson;
    @Lob
    @Column(columnDefinition = "TEXT")
    private String recommendationsJson;

    public Long getId() { return id; }
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
    public Double getDiabetesProbability() { return diabetesProbability; }
    public void setDiabetesProbability(Double diabetesProbability) { this.diabetesProbability = diabetesProbability; }
    public Double getHeartProbability() { return heartProbability; }
    public void setHeartProbability(Double heartProbability) { this.heartProbability = heartProbability; }
    public String getDiabetesRisk() { return diabetesRisk; }
    public void setDiabetesRisk(String diabetesRisk) { this.diabetesRisk = diabetesRisk; }
    public String getHeartRisk() { return heartRisk; }
    public void setHeartRisk(String heartRisk) { this.heartRisk = heartRisk; }
    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
    public LocalDateTime getPredictionDate() { return predictionDate; }
    public String getExplanationJson() { return explanationJson; }
    public void setExplanationJson(String explanationJson) { this.explanationJson = explanationJson; }
    public String getRecommendationsJson() { return recommendationsJson; }
    public void setRecommendationsJson(String recommendationsJson) { this.recommendationsJson = recommendationsJson; }
}

