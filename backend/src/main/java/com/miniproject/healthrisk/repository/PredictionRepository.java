package com.miniproject.healthrisk.repository;

/*
 * This repository manages the saved prediction records.
 * It is responsible for counting risk totals, fetching recent prediction history,
 * and supporting the dashboard and detail retrieval workflows.
 */

import com.miniproject.healthrisk.model.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Map;

public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    @Query("select count(p) as totalPredictions from Prediction p")
    Map<String, Object> dashboardTotals();

    List<Prediction> findTop10ByOrderByPredictionDateDesc();
}

