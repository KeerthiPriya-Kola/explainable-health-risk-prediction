/*
 * This file creates the shared Axios instance used across the frontend.
 * It centralizes the backend base URL and timeout so every API call follows the same configuration.
 */

import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  timeout: 120000
});

