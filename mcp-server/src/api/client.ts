import axios from "axios";
import { config } from "../config.js";

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 10000,
});