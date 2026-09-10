package com.miniproject.healthrisk;

/*
 * This is the Spring Boot entry point for the entire backend.
 * It starts the REST API server that receives patient risk requests,
 * talks to the ML service, stores predictions in MySQL, and serves
 * dashboard/explainability data back to the React frontend.
 */

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class HealthRiskApplication {
    /*
     * This method starts the Java web application when the backend container starts.
     * In practice, it boots the REST API, JPA layer, and configured Spring beans.
     */
    public static void main(String[] args) {
        SpringApplication.run(HealthRiskApplication.class, args);
    }
}

