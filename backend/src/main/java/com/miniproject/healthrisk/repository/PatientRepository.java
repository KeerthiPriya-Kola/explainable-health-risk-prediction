package com.miniproject.healthrisk.repository;

/*
 * This repository provides database access for the patient table.
 * Spring Data JPA handles the CRUD operations automatically for patient records.
 */

import com.miniproject.healthrisk.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatientRepository extends JpaRepository<Patient, Long> {
}

