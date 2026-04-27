import { useCallback, useEffect, useState } from 'react';
import { transactionService } from '../services/transactionService';

const PAGE_SIZE = 15;
const DASHBOARD_TABLE_SIZE = 50;

export function useTransactions({
  activeTab,
  activeTime,
  fraudTime,
  deepTimeFilter,
  searchedUser,
  fraudSignal,
}) {
  const [transactions, setTransactions] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [dashboardChartTransactions, setDashboardChartTransactions] = useState([]);
  const [dashboardLiveTransactions, setDashboardLiveTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState(null);

  const getKey = useCallback((item) => {
    return (
      item.id ??
      item.transactionId ??
      item.uniqueId ??
      `${item.userId}-${item.timestamp}-${item.amount}-${item.status}`
    );
  }, []);

  const clearTransactions = useCallback(() => {
    setTransactions([]);
    setSummaryData(null);
    setDashboardChartTransactions([]);
    setDashboardLiveTransactions([]);
    setCurrentPage(0);
    setTotalPages(0);
    setError(null);
  }, []);

  const handlePagedResponse = useCallback((response, page) => {
    const content = response.data.content || response.data || [];
    setTransactions(content);
    setTotalPages(response.data.totalPages || 1);
    setCurrentPage(page);
  }, []);

  const loadDashboardChart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const endTime = Date.now();
      const startTime = endTime - activeTime.value * 60 * 1000;

      const response = await transactionService.getTransactions({
        startTime,
        endTime,
        page: 0,
        size: 500,
      });

      setDashboardChartTransactions(response.data.content || response.data || []);
    } catch (err) {
      setError('Dashboard grafik verisi alınamadı.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeTime]);

  const loadDashboardLive = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const endTime = Date.now();
      const startTime = endTime - 24 * 60 * 60 * 1000;

      const response = await transactionService.getTransactions({
        startTime,
        endTime,
        page: 0,
        size: DASHBOARD_TABLE_SIZE,
      });

      setDashboardLiveTransactions(response.data.content || response.data || []);
      setCurrentPage(0);
      setTotalPages(1);
    } catch (err) {
      setError('Dashboard son işlemler verisi alınamadı.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAllTransactions = useCallback(
    async (page = 0) => {
      try {
        setLoading(true);
        setError(null);

        const endTime = Date.now();
        const startTime = endTime - deepTimeFilter.value * 60 * 1000;

        const response = await transactionService.getTransactions({
          startTime,
          endTime,
          page,
          size: PAGE_SIZE,
        });

        handlePagedResponse(response, page);
      } catch (err) {
        setError('İşlemler alınamadı.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [deepTimeFilter, handlePagedResponse]
  );

  const loadAllTransactionsSummary = useCallback(async () => {
    try {
      const endTime = Date.now();
      const startTime = endTime - deepTimeFilter.value * 60 * 1000;

      const response = await transactionService.getTransactionsSummary({
        startTime,
        endTime,
      });

      setSummaryData(response.data);
    } catch (err) {
      console.error(err);
    }
  }, [deepTimeFilter]);

  const loadFrauds = useCallback(
    async (page = 0) => {
      try {
        setLoading(true);
        setError(null);

        const endTime = Date.now();
        const startTime = endTime - fraudTime.value * 60 * 1000;

        const response = await transactionService.getFrauds({
          startTime,
          endTime,
          page,
          size: PAGE_SIZE,
        });

        handlePagedResponse(response, page);
      } catch (err) {
        setError('Fraud kayıtları alınamadı.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [fraudTime, handlePagedResponse]
  );

  const loadFraudsSummary = useCallback(async () => {
    try {
      const endTime = Date.now();
      const startTime = endTime - fraudTime.value * 60 * 1000;

      const response = await transactionService.getFraudsSummary({
        startTime,
        endTime,
      });

      setSummaryData(response.data);
    } catch (err) {
      console.error(err);
    }
  }, [fraudTime]);

  const loadUserHistory = useCallback(
    async (page = 0, userId = searchedUser) => {
      if (!userId?.trim()) {
        setTransactions([]);
        setSummaryData(null);
        setCurrentPage(0);
        setTotalPages(0);
        setError(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const endTime = Date.now();
        const startTime = endTime - deepTimeFilter.value * 60 * 1000;

        const response = await transactionService.getUserTransactions({
          userId,
          startTime,
          endTime,
          page,
          size: PAGE_SIZE,
        });

        handlePagedResponse(response, page);
      } catch (err) {
        setError('Kullanıcı geçmişi alınamadı.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [searchedUser, deepTimeFilter, handlePagedResponse]
  );

  const loadUserHistorySummary = useCallback(
    async (userId = searchedUser) => {
      if (!userId?.trim()) {
        setSummaryData(null);
        return;
      }

      try {
        const endTime = Date.now();
        const startTime = endTime - deepTimeFilter.value * 60 * 1000;

        const response = await transactionService.getUserTransactionsSummary({
          userId,
          startTime,
          endTime,
        });

        setSummaryData(response.data);
      } catch (err) {
        console.error(err);
      }
    },
    [searchedUser, deepTimeFilter]
  );

  const prependDashboardTransaction = useCallback(
    (transaction) => {
      if (!transaction) return;

      setDashboardLiveTransactions((prev) => {
        const exists = prev.some((item) => getKey(item) === getKey(transaction));
        if (exists) return prev;
        return [transaction, ...prev].slice(0, DASHBOARD_TABLE_SIZE);
      });

      const now = Date.now();
      const activeWindowStart = now - activeTime.value * 60 * 1000;
      const txTimestamp = transaction.timestamp ?? 0;

      if (txTimestamp >= activeWindowStart && txTimestamp <= now) {
        setDashboardChartTransactions((prev) => {
          const exists = prev.some((item) => getKey(item) === getKey(transaction));
          if (exists) return prev;

          return [transaction, ...prev]
            .filter((item) => {
              const itemTimestamp = item.timestamp ?? 0;
              return itemTimestamp >= activeWindowStart && itemTimestamp <= now;
            })
            .sort((a, b) => a.timestamp - b.timestamp);
        });
      }
    },
    [activeTime, getKey]
  );

  const applyRealtimeTransaction = useCallback(
    (transaction) => {
      if (!transaction) return;

      const now = Date.now();

      if (activeTab === 'dashboard') {
        prependDashboardTransaction(transaction);
        return;
      }

      if (activeTab === 'all_transactions') {
        const startTime = now - deepTimeFilter.value * 60 * 1000;
        const inWindow = transaction.timestamp >= startTime && transaction.timestamp <= now;
        if (!inWindow) return;

        setSummaryData((prev) => {
          if (!prev) return prev;

          const isFraud = transaction.status === 'FRAUD';
          const totalAmount = (prev.totalAmount || 0) + (transaction.amount || 0);
          const totalCount = (prev.totalCount || 0) + 1;
          const fraudCount = (prev.fraudCount || 0) + (isFraud ? 1 : 0);
          const approvedCount = (prev.approvedCount || 0) + (isFraud ? 0 : 1);

          return {
            ...prev,
            totalAmount,
            totalCount,
            fraudCount,
            approvedCount,
            averageAmount: totalCount > 0 ? totalAmount / totalCount : 0,
          };
        });

        if (currentPage === 0) {
          setTransactions((prev) => {
            const exists = prev.some((item) => getKey(item) === getKey(transaction));
            if (exists) return prev;
            return [transaction, ...prev].slice(0, PAGE_SIZE);
          });
        }
        return;
      }

      if (activeTab === 'user') {
        if (!searchedUser?.trim()) return;
        if (transaction.userId !== searchedUser) return;

        const startTime = now - deepTimeFilter.value * 60 * 1000;
        const inWindow = transaction.timestamp >= startTime && transaction.timestamp <= now;
        if (!inWindow) return;

        setSummaryData((prev) => {
          if (!prev) return prev;

          const isFraud = transaction.status === 'FRAUD';
          const totalAmount = (prev.totalAmount || 0) + (transaction.amount || 0);
          const totalCount = (prev.totalCount || 0) + 1;
          const fraudCount = (prev.fraudCount || 0) + (isFraud ? 1 : 0);
          const approvedCount = (prev.approvedCount || 0) + (isFraud ? 0 : 1);

          return {
            ...prev,
            totalAmount,
            totalCount,
            fraudCount,
            approvedCount,
            averageAmount: totalCount > 0 ? totalAmount / totalCount : 0,
            uniqueUserCount: 1,
          };
        });

        if (currentPage === 0) {
          setTransactions((prev) => {
            const exists = prev.some((item) => getKey(item) === getKey(transaction));
            if (exists) return prev;
            return [transaction, ...prev].slice(0, PAGE_SIZE);
          });
        }
        return;
      }

      if (activeTab === 'frauds') {
        if (transaction.status !== 'FRAUD') return;

        const startTime = now - fraudTime.value * 60 * 1000;
        const inWindow = transaction.timestamp >= startTime && transaction.timestamp <= now;
        if (!inWindow) return;

        setSummaryData((prev) => {
          if (!prev) return prev;

          const totalAmount = (prev.totalAmount || 0) + (transaction.amount || 0);
          const totalCount = (prev.totalCount || 0) + 1;

          return {
            ...prev,
            totalAmount,
            totalCount,
            fraudCount: totalCount,
            approvedCount: 0,
            averageAmount: totalCount > 0 ? totalAmount / totalCount : 0,
          };
        });

        if (currentPage === 0) {
          setTransactions((prev) => {
            const exists = prev.some((item) => getKey(item) === getKey(transaction));
            if (exists) return prev;
            return [transaction, ...prev].slice(0, PAGE_SIZE);
          });
        }
      }
    },
    [
      activeTab,
      deepTimeFilter,
      fraudTime,
      searchedUser,
      currentPage,
      getKey,
      prependDashboardTransaction,
    ]
  );

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboardChart();
      loadDashboardLive();
    } else if (activeTab === 'all_transactions') {
      loadAllTransactions(0);
      loadAllTransactionsSummary();
    } else if (activeTab === 'frauds') {
      loadFrauds(0);
      loadFraudsSummary();
    } else if (activeTab === 'user') {
      if (searchedUser) {
        loadUserHistory(0, searchedUser);
        loadUserHistorySummary(searchedUser);
      } else {
        setTransactions([]);
        setSummaryData(null);
        setCurrentPage(0);
        setTotalPages(0);
        setError(null);
      }
    }
  }, [
    activeTab,
    activeTime,
    fraudTime,
    deepTimeFilter,
    searchedUser,
    loadDashboardChart,
    loadDashboardLive,
    loadAllTransactions,
    loadAllTransactionsSummary,
    loadFrauds,
    loadFraudsSummary,
    loadUserHistory,
    loadUserHistorySummary,
  ]);

  useEffect(() => {
    if (activeTab === 'frauds' && fraudSignal > 0) {
      loadFrauds(currentPage);
      loadFraudsSummary();
    }
  }, [fraudSignal, activeTab, currentPage, loadFrauds, loadFraudsSummary]);

  return {
    transactions,
    summaryData,
    dashboardChartTransactions,
    dashboardLiveTransactions,
    loading,
    error,
    currentPage,
    totalPages,
    loadAllTransactions,
    loadFrauds,
    loadUserHistory,
    clearTransactions,
    prependDashboardTransaction,
    applyRealtimeTransaction,
  };
}