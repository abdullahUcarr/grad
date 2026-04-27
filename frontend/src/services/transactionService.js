import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8081/api/queries',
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
    return api.get(`/user/${userId}`, {
      params: { startTime, endTime, page, size },
    });
  },

  getUserTransactionsSummary({ userId, startTime, endTime }) {
    return api.get(`/user/${userId}/summary`, {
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