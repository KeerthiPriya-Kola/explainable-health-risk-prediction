package com.miniproject.healthrisk.config;

/*
 * This config class creates the RestTemplate used by the backend to communicate with the Python ML service.
 * It sets a timeout so the application fails gracefully if the ML service is slow or unavailable.
 */

import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;

@Configuration
public class AppConfig {
    /*
     * This bean makes HTTP calls to http://ml-service:5000 (or localhost in local development).
     * The timeout prevents hangs when the ML service is down or overloaded.
     */
    @Bean
    RestTemplate restTemplate(RestTemplateBuilder builder) {
        return builder
                .setConnectTimeout(Duration.ofSeconds(5))
                .setReadTimeout(Duration.ofSeconds(15))
                .build();
    }
}

