package com.miniproject.healthrisk.dto;

/*
 * This DTO defines the exact JSON request shape sent from the Predict page.
 * It tells Spring which values are required and what ranges are acceptable for each clinical input.
 */

import jakarta.validation.constraints.*;

public record PredictionRequest(
        @NotNull(message = "Age is required") @Min(value = 1, message = "Age must be at least 1") @Max(value = 120, message = "Age must be 120 or below") Integer age,
        @NotBlank(message = "Gender is required") @Pattern(regexp = "^(Male|Female|Other)$", message = "Gender must be Male, Female, or Other") String gender,
        @NotNull(message = "Glucose is required") @DecimalMin(value = "0.0", inclusive = false, message = "Glucose must be greater than zero") Double glucose,
        @NotNull(message = "BMI is required") @DecimalMin(value = "0.0", inclusive = false, message = "BMI must be greater than zero") Double bmi,
        @NotNull(message = "Cholesterol is required") @DecimalMin(value = "0.0", inclusive = false, message = "Cholesterol must be greater than zero") Double cholesterol,
        @NotNull(message = "Blood pressure is required") @DecimalMin(value = "0.0", inclusive = false, message = "Blood pressure must be greater than zero") Double bloodPressure,
        @NotNull(message = "Heart rate is required") @DecimalMin(value = "0.0", inclusive = false, message = "Heart rate must be greater than zero") Double heartRate
) {
}

