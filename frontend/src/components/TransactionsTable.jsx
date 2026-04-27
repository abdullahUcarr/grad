import { THEME_TRANSITION } from '../constants/theme';
import {
  formatCurrency,
  formatDateTime,
  formatShortId,
  formatTitleCase,
} from '../utils/formatters';

function getEmptyStateMessage(activeTab, searchedUser) {
  if (activeTab === 'user') {
    if (!searchedUser) return "👋 Lütfen incelemek istediğiniz kullanıcının ID'sini girin.";
    return `"${searchedUser}" ID'li kullanıcıya ait işlem bulunamadı.`;
  }

  return 'Seçili zaman diliminde sisteme yansıyan bir veri yok.';
}

function formatRuleLabel(rule) {
  switch (rule) {
    case 'VELOCITY':
      return 'Hız';
    case 'AMOUNT':
      return 'Tutar';
    case 'LOCATION':
      return 'Konum';
    default:
      return rule;
  }
}

function normalizeViolatedRules(violatedRules) {
  if (!violatedRules) return [];

  if (Array.isArray(violatedRules)) {
    return violatedRules.filter(Boolean);
  }

  if (typeof violatedRules === 'string') {
    return violatedRules
      .split(',')
      .map((rule) => rule.trim())
      .filter(Boolean);
  }

  return [];
}

function TransactionsTable({
  transactions,
  loading,
  error,
  activeTab,
  searchedUser,
  viewMode,
  theme,
  onViewAll,
}) {
  const title =
    activeTab === 'frauds'
      ? '🚨 Operasyon Listesi'
      : '📋 Detaylı İşlem Kayıtları';

  return (
    <>
      {activeTab !== 'dashboard' && transactions.length > 0 && !loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '15px' }}>
          <h3 style={{ margin: 0, color: theme.textMain, transition: THEME_TRANSITION }}>{title}</h3>
        </div>
      )}

      <div
        style={{
          backgroundColor: theme.cardBg,
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
          overflow: 'hidden',
          transition: THEME_TRANSITION,
        }}
      >
        {loading ? (
          <div style={{ padding: '50px', textAlign: 'center', color: theme.textMuted, transition: THEME_TRANSITION }}>
            Yükleniyor...
          </div>
        ) : error ? (
          <div style={{ padding: '50px', textAlign: 'center', color: '#e74c3c', transition: THEME_TRANSITION }}>
            {error}
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ padding: '60px 30px', textAlign: 'center', transition: THEME_TRANSITION }}>
            <span style={{ fontSize: '40px', display: 'block' }}>
              {activeTab === 'user' && !searchedUser ? '👤' : '🔍'}
            </span>
            <p style={{ color: theme.textMain, fontWeight: '500', transition: THEME_TRANSITION }}>
              {getEmptyStateMessage(activeTab, searchedUser)}
            </p>
          </div>
        ) : viewMode === 'raw' || viewMode === 'json' ? (
          <pre
            style={{
              margin: 0,
              padding: '20px',
              overflowX: 'auto',
              color: theme.textMain,
              backgroundColor: theme.cardBg,
              transition: THEME_TRANSITION,
            }}
          >
            {JSON.stringify(transactions, null, 2)}
          </pre>
        ) : (
          <>
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <thead>
                  <tr
                    style={{
                      backgroundColor: theme.tableHeaderBg,
                      borderBottom: `2px solid ${theme.border}`,
                      transition: THEME_TRANSITION,
                    }}
                  >
                    <th style={{ padding: '16px 20px', color: theme.textMuted, fontSize: '12px', textAlign: 'left', transition: THEME_TRANSITION }}>İŞLEM ID</th>
                    <th style={{ padding: '16px 20px', color: theme.textMuted, fontSize: '12px', textAlign: 'left', transition: THEME_TRANSITION }}>KULLANICI</th>
                    <th style={{ padding: '16px 20px', color: theme.textMuted, fontSize: '12px', textAlign: 'right', transition: THEME_TRANSITION }}>TUTAR</th>
                    <th style={{ padding: '16px 20px', color: theme.textMuted, fontSize: '12px', textAlign: 'center', transition: THEME_TRANSITION }}>LOKASYON</th>
                    <th style={{ padding: '16px 20px', color: theme.textMuted, fontSize: '12px', textAlign: 'center', transition: THEME_TRANSITION }}>TARİH</th>
                    <th style={{ padding: '16px 20px', color: theme.textMuted, fontSize: '12px', textAlign: 'center', transition: THEME_TRANSITION }}>DURUM</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((tx, index) => {
                    const violatedRules = normalizeViolatedRules(tx.violatedRules);
                    const isFraud = tx.status === 'FRAUD';

                    return (
                      <tr
                        key={
                          tx.id ??
                          tx.transactionId ??
                          tx.uniqueId ??
                          `${tx.userId}-${tx.timestamp}-${tx.amount}-${tx.status}-${index}`
                        }
                        style={{
                          borderBottom: `1px solid ${theme.tableRowBorder}`,
                          backgroundColor: isFraud ? theme.fraudRowBg : 'transparent',
                          transition: THEME_TRANSITION,
                        }}
                      >
                        <td style={{ padding: '14px 20px', fontFamily: 'monospace', color: theme.textMuted, fontSize: '13px', transition: THEME_TRANSITION }}>
                          {formatShortId(tx.transactionId || tx.id)}
                        </td>

                        <td style={{ padding: '14px 20px', fontWeight: '600', color: theme.textMain, transition: THEME_TRANSITION }}>
                          {tx.userId}
                        </td>

                        <td style={{ padding: '14px 20px', fontWeight: '500', color: theme.textMain, textAlign: 'right', transition: THEME_TRANSITION }}>
                          {formatCurrency(tx.amount)}
                        </td>

                        <td style={{ padding: '14px 20px', color: theme.textMuted, textAlign: 'center', transition: THEME_TRANSITION }}>
                          {formatTitleCase(tx.location)}
                        </td>

                        <td style={{ padding: '14px 20px', color: theme.textMuted, textAlign: 'center', transition: THEME_TRANSITION }}>
                          {formatDateTime(tx.timestamp)}
                        </td>

                        <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: '20px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                backgroundColor: isFraud ? '#fdecea' : '#e8f5e9',
                                color: isFraud ? '#d32f2f' : '#2e7d32',
                              }}
                            >
                              {tx.status}
                            </span>

                            {isFraud && violatedRules.length > 0 && (
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  justifyContent: 'center',
                                  gap: '4px',
                                }}
                              >
                                {violatedRules.map((rule) => (
                                  <span
                                    key={`${tx.transactionId || tx.id}-${rule}`}
                                    style={{
                                      padding: '2px 8px',
                                      borderRadius: '999px',
                                      fontSize: '10px',
                                      fontWeight: 'bold',
                                      backgroundColor: '#fff3cd',
                                      color: '#8a5a00',
                                      border: '1px solid #f6d88a',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {formatRuleLabel(rule)}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {activeTab === 'dashboard' && (
              <div
                style={{
                  padding: '15px',
                  textAlign: 'center',
                  borderTop: `1px solid ${theme.border}`,
                  transition: THEME_TRANSITION,
                }}
              >
                <button
                  onClick={onViewAll}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#1976d2',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Tüm İşlemleri Detaylı İncele ➔
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default TransactionsTable;