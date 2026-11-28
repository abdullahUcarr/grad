import axios from 'axios';

// Query endpointleri worker-service üzerindedir (varsayılan: 8081).
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/queries`,
});

export const transactionService = {
  getTransactions({ startTime, endTime, page = 0, size = 15 }) {
    return api.get('/transactions', {
      params: { startTime, endTime, page, size },
    });
  },

  getTransactionsSummary({ startTime, endTime }) {
    return api.get('/transactions/summary', {
      params: { startTime, endTime },
    });
  },

  getUserTransactions({ userId, startTime, endTime, page = 0, size = 15 }) {
    return api.get(`/user/${encodeURIComponent(userId)}`, {
      params: { startTime, endTime, page, size },
    });
  },

  getUserTransactionsSummary({ userId, startTime, endTime }) {
    return api.get(`/user/${encodeURIComponent(userId)}/summary`, {
      params: { startTime, endTime },
    });
  },

  getFrauds({ startTime, endTime, page = 0, size = 15 }) {
    return api.get('/frauds', {
      params: { startTime, endTime, page, size },
    });
  },

  getFraudsSummary({ startTime, endTime }) {
    return api.get('/frauds/summary', {
      params: { startTime, endTime },
    });
  },
};