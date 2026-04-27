import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import FilterBar from '../components/FilterBar';
import SummaryCards from '../components/SummaryCards';
import DashboardChart from '../components/DashboardChart';
import LiveFeedPanel from '../components/LiveFeedPanel';
import TransactionsTable from '../components/TransactionsTable';
import Pagination from '../components/Pagination';
import { TIME_FILTERS, DEEP_TIME_RANGES } from '../constants/filters';
import { getTheme, THEME_TRANSITION } from '../constants/theme';
import { useTransactions } from '../hooks/useTransactions';
import { useFraudAlerts } from '../hooks/useFraudAlerts';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const [searchInput, setSearchInput] = useState('');
  const [searchedUser, setSearchedUser] = useState('');
  const [activeTime, setActiveTime] = useState(TIME_FILTERS[4]);
  const [fraudTime, setFraudTime] = useState(TIME_FILTERS[4]);
  const [deepTimeFilter, setDeepTimeFilter] = useState(DEEP_TIME_RANGES[2]);

  const theme = getTheme(isDarkMode);

  useEffect(() => {
    document.body.style.backgroundColor = theme.bg;
    document.body.style.color = theme.textMain;
  }, [theme]);

  const {
    liveAlert,
    latestTransaction,
    alertHistory,
    isPaused,
    setIsPaused,
    clearAlertHistory,
    fraudSignal,
    feedFilter,
    setFeedFilter,
  } = useFraudAlerts();

  const {
    transactions,
    summaryData,
    dashboardChartTransactions,
    dashboardLiveTransactions,
    loading,
    error,
    totalPages,
    currentPage,
    loadAllTransactions,
    loadFrauds,
    loadUserHistory,
    clearTransactions,
    applyRealtimeTransaction,
  } = useTransactions({
    activeTab,
    activeTime,
    fraudTime,
    deepTimeFilter,
    searchedUser,
    fraudSignal,
  });

  useEffect(() => {
    if (latestTransaction) {
      applyRealtimeTransaction(latestTransaction);
    }
  }, [latestTransaction, applyRealtimeTransaction]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setViewMode('table');

    if (tab !== 'user') {
      setSearchInput('');
      setSearchedUser('');
    }

    clearTransactions();

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleUserSearch = () => {
    const trimmedValue = searchInput.trim();
    if (!trimmedValue) return;

    setSearchedUser(trimmedValue);
    loadUserHistory(0, trimmedValue);
  };

  const hasFraudBadge = Boolean(liveAlert);

  const segmentedButtonStyle = (isActive) => ({
    padding: '8px 14px',
    fontSize: '12px',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    backgroundColor: isActive ? theme.cardBg : 'transparent',
    color: isActive ? theme.textMain : theme.textMuted,
    transition: THEME_TRANSITION,
  });

  const dashboardKpi = useMemo(() => {
    const totalSpent = dashboardChartTransactions.reduce(
      (sum, tx) => sum + (tx.amount || 0),
      0
    );
    const fraudCount = dashboardChartTransactions.filter(
      (tx) => tx.status === 'FRAUD'
    ).length;

    return {
      totalSpent,
      fraudCount,
      totalCount: dashboardChartTransactions.length,
    };
  }, [dashboardChartTransactions]);

  const listKpi = useMemo(() => {
    return {
      totalSpent: summaryData?.totalAmount || 0,
      fraudCount: summaryData?.fraudCount || 0,
      totalCount: summaryData?.totalCount || 0,
    };
  }, [summaryData]);

  const fraudKpi = useMemo(() => {
    return {
      totalSpent: summaryData?.totalAmount || 0,
      fraudCount: summaryData?.fraudCount || 0,
      uniqueUserCount: summaryData?.uniqueUserCount || 0,
      averageAmount: summaryData?.averageAmount || 0,
    };
  }, [summaryData]);

  return (
    <div
      style={{
        backgroundColor: theme.bg,
        color: theme.textMain,
        minHeight: '100vh',
        width: '100%',
        padding: '20px',
        fontFamily: 'system-ui, sans-serif',
        transition: THEME_TRANSITION,
      }}
    >
      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        <Navbar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((prev) => !prev)}
          theme={theme}
          hasFraudBadge={hasFraudBadge}
        />

        {activeTab === 'dashboard' &&
          dashboardChartTransactions.length > 0 &&
          !loading && (
            <SummaryCards
              totalSpent={dashboardKpi.totalSpent}
              fraudCount={dashboardKpi.fraudCount}
              totalCount={dashboardKpi.totalCount}
              theme={theme}
            />
          )}

        {(activeTab === 'user' || activeTab === 'all_transactions') &&
          summaryData &&
          !loading && (
            <SummaryCards
              totalSpent={listKpi.totalSpent}
              fraudCount={listKpi.fraudCount}
              totalCount={listKpi.totalCount}
              theme={theme}
            />
          )}

        {activeTab === 'frauds' &&
          summaryData &&
          !loading && (
            <SummaryCards
              totalSpent={fraudKpi.totalSpent}
              fraudCount={fraudKpi.fraudCount}
              totalCount={fraudKpi.fraudCount}
              uniqueUserCount={fraudKpi.uniqueUserCount}
              averageAmount={fraudKpi.averageAmount}
              fraudOnly
              theme={theme}
            />
          )}

        {activeTab === 'dashboard' && (
          <div className="dashboard-grid">
            <DashboardChart
              loading={loading}
              transactions={dashboardChartTransactions}
              activeTime={activeTime}
              setActiveTime={setActiveTime}
              theme={theme}
            />

            <LiveFeedPanel
              theme={theme}
              liveAlert={liveAlert}
              alertHistory={alertHistory}
              isPaused={isPaused}
              setIsPaused={setIsPaused}
              clearAlertHistory={clearAlertHistory}
              feedFilter={feedFilter}
              setFeedFilter={setFeedFilter}
            />
          </div>
        )}

        {(activeTab === 'user' || activeTab === 'all_transactions') && (
          <FilterBar
            activeTab={activeTab}
            searchInput={searchInput}
            setSearchInput={setSearchInput}
            deepTimeFilter={deepTimeFilter}
            setDeepTimeFilter={setDeepTimeFilter}
            onSearch={handleUserSearch}
            viewMode={viewMode}
            setViewMode={setViewMode}
            theme={theme}
          />
        )}

        {activeTab === 'frauds' && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '15px',
              padding: '12px 16px',
              backgroundColor: theme.cardBg,
              border: `1px solid ${theme.border}`,
              borderRadius: '12px',
              transition: THEME_TRANSITION,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span style={{ color: theme.textMain, fontWeight: 'bold' }}>
                Zaman Aralığı
              </span>

              <div
                style={{
                  display: 'flex',
                  gap: '4px',
                  backgroundColor: theme.bg,
                  padding: '4px',
                  borderRadius: '8px',
                  border: `1px solid ${theme.border}`,
                  flexWrap: 'wrap',
                  transition: THEME_TRANSITION,
                }}
              >
                {TIME_FILTERS.map((filter) => (
                  <button
                    key={filter.label}
                    onClick={() => setFraudTime(filter)}
                    style={segmentedButtonStyle(fraudTime.label === filter.label)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '4px',
                backgroundColor: theme.bg,
                padding: '4px',
                borderRadius: '8px',
                border: `1px solid ${theme.border}`,
                transition: THEME_TRANSITION,
              }}
            >
              <button
                onClick={() => setViewMode('table')}
                style={segmentedButtonStyle(viewMode === 'table')}
              >
                Tablo
              </button>
              <button
                onClick={() => setViewMode('json')}
                style={segmentedButtonStyle(viewMode === 'json')}
              >
                {'{}'} Raw JSON
              </button>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div
            style={{
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h3 style={{ margin: 0, color: theme.textMain }}>🧾 Son 50 İşlem</h3>
              <p
                style={{
                  margin: '4px 0 0 0',
                  color: theme.textMuted,
                  fontSize: '13px',
                }}
              >
                Canlı akıştan beslenir.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '4px',
                backgroundColor: theme.bg,
                padding: '4px',
                borderRadius: '8px',
                border: `1px solid ${theme.border}`,
                transition: THEME_TRANSITION,
              }}
            >
              <button
                onClick={() => setViewMode('table')}
                style={segmentedButtonStyle(viewMode === 'table')}
              >
                Tablo
              </button>
              <button
                onClick={() => setViewMode('json')}
                style={segmentedButtonStyle(viewMode === 'json')}
              >
                {'{}'} Raw JSON
              </button>
            </div>
          </div>
        )}

        <TransactionsTable
          transactions={activeTab === 'dashboard' ? dashboardLiveTransactions : transactions}
          loading={loading}
          error={error}
          activeTab={activeTab}
          searchedUser={searchedUser}
          viewMode={viewMode}
          theme={theme}
          onViewAll={() => handleTabChange('all_transactions')}
        />

        {activeTab !== 'dashboard' && transactions.length > 0 && !loading && totalPages > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPrev={() => {
              const prevPage = currentPage - 1;
              if (activeTab === 'all_transactions') loadAllTransactions(prevPage);
              if (activeTab === 'frauds') loadFrauds(prevPage);
              if (activeTab === 'user') loadUserHistory(prevPage, searchedUser);
            }}
            onNext={() => {
              const nextPage = currentPage + 1;
              if (activeTab === 'all_transactions') loadAllTransactions(nextPage);
              if (activeTab === 'frauds') loadFrauds(nextPage);
              if (activeTab === 'user') loadUserHistory(nextPage, searchedUser);
            }}
            theme={theme}
          />
        )}
      </div>
    </div>
  );
}

export default App;