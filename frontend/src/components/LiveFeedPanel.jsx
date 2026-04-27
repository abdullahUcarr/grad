import { THEME_TRANSITION } from '../constants/theme';
import { formatCurrency, formatTitleCase, formatDateTime } from '../utils/formatters';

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

function LiveFeedPanel({
  theme,
  liveAlert,
  alertHistory,
  isPaused,
  setIsPaused,
  clearAlertHistory,
  feedFilter,
  setFeedFilter,
}) {
  const filterButtonStyle = (active) => ({
    background: active ? theme.cardBg : theme.bg,
    border: `1px solid ${theme.border}`,
    borderRadius: '6px',
    padding: '4px 8px',
    cursor: 'pointer',
    color: active ? theme.textMain : theme.textMuted,
    fontSize: '11px',
    fontWeight: 'bold',
    transition: THEME_TRANSITION,
  });

  const liveAlertRules = normalizeViolatedRules(liveAlert?.violatedRules);

  return (
    <>
      <style>
        {`
          @keyframes liveFeedFlashFraud {
            0% {
              transform: scale(0.985);
              box-shadow: 0 0 0 0 rgba(231, 76, 60, 0.00);
              opacity: 0.88;
            }
            25% {
              transform: scale(1.01);
              box-shadow: 0 0 0 6px rgba(231, 76, 60, 0.22);
              opacity: 1;
            }
            55% {
              transform: scale(1.005);
              box-shadow: 0 0 18px rgba(231, 76, 60, 0.28);
            }
            100% {
              transform: scale(1);
              box-shadow: 0 0 0 0 rgba(231, 76, 60, 0.00);
              opacity: 1;
            }
          }

          @keyframes liveFeedFlashApproved {
            0% {
              transform: scale(0.985);
              box-shadow: 0 0 0 0 rgba(46, 204, 113, 0.00);
              opacity: 0.88;
            }
            25% {
              transform: scale(1.01);
              box-shadow: 0 0 0 6px rgba(46, 204, 113, 0.22);
              opacity: 1;
            }
            55% {
              transform: scale(1.005);
              box-shadow: 0 0 18px rgba(46, 204, 113, 0.24);
            }
            100% {
              transform: scale(1);
              box-shadow: 0 0 0 0 rgba(46, 204, 113, 0.00);
              opacity: 1;
            }
          }
        `}
      </style>

      {liveAlert && (
        <div
          style={{
            position: 'fixed',
            right: '20px',
            bottom: '20px',
            zIndex: 9999,
            backgroundColor: '#c0392b',
            color: 'white',
            padding: '15px 20px',
            borderRadius: '10px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
            borderLeft: '5px solid #ff9ff3',
            maxWidth: '360px',
            width: 'calc(100vw - 40px)',
            pointerEvents: 'none',
          }}
        >
          <h3 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>
            🚨 CANLI FRAUD ALARMI!
          </h3>

          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.4 }}>
            <strong>{liveAlert.userId}</strong> az önce{' '}
            <strong>{formatCurrency(liveAlert.amount)}</strong> tutarında şüpheli işlem denedi!
          </p>

          {liveAlertRules.length > 0 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                marginTop: '10px',
              }}
            >
              {liveAlertRules.map((rule) => (
                <span
                  key={`live-alert-${rule}`}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '999px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    color: '#ffffff',
                    border: '1px solid rgba(255,255,255,0.28)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatRuleLabel(rule)}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          backgroundColor: theme.cardBg,
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
          height: '545px',
          display: 'flex',
          flexDirection: 'column',
          transition: THEME_TRANSITION,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <h3
            style={{
              margin: 0,
              color: theme.textMain,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '16px',
              transition: THEME_TRANSITION,
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                backgroundColor: isPaused
                  ? '#95a5a6'
                  : alertHistory[0]?.status === 'FRAUD'
                  ? '#e74c3c'
                  : '#2ecc71',
                borderRadius: '50%',
              }}
            />
            Canlı Akış
          </h3>

          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setFeedFilter('all')}
              style={filterButtonStyle(feedFilter === 'all')}
            >
              Tümü
            </button>

            <button
              onClick={() => setFeedFilter('fraud')}
              style={filterButtonStyle(feedFilter === 'fraud')}
            >
              Fraud
            </button>

            <button
              onClick={() => setFeedFilter('approved')}
              style={filterButtonStyle(feedFilter === 'approved')}
            >
              Approved
            </button>

            <button
              onClick={() => setIsPaused((prev) => !prev)}
              title={isPaused ? 'Akışı Başlat' : 'Akışı Dondur'}
              style={{
                background: theme.bg,
                border: `1px solid ${theme.border}`,
                borderRadius: '6px',
                padding: '4px 8px',
                cursor: 'pointer',
                color: theme.textMain,
                fontSize: '12px',
                transition: THEME_TRANSITION,
              }}
            >
              {isPaused ? '▶️' : '⏸️'}
            </button>

            <button
              onClick={clearAlertHistory}
              title="Listeyi Temizle"
              style={{
                background: theme.bg,
                border: `1px solid ${theme.border}`,
                borderRadius: '6px',
                padding: '4px 8px',
                cursor: 'pointer',
                color: theme.textMain,
                fontSize: '12px',
                transition: THEME_TRANSITION,
              }}
            >
              🗑️
            </button>
          </div>
        </div>

        <div
          style={{
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            paddingRight: '4px',
          }}
        >
          {alertHistory.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                color: theme.textMuted,
                marginTop: '40px',
                fontSize: '13px',
                transition: THEME_TRANSITION,
              }}
            >
              🌐 Sistem dinleniyor...
            </p>
          ) : (
            alertHistory.map((alert) => {
              const isFraud = alert.status === 'FRAUD';
              const violatedRules = normalizeViolatedRules(alert.violatedRules);
              const isFresh = Date.now() - (alert.receivedAt || 0) < 3000;

              return (
                <div
                  key={alert.uniqueId}
                  style={{
                    backgroundColor: isFraud ? theme.fraudRowBg : theme.cleanRowBg,
                    border: `1px solid ${isFraud ? '#e74c3c' : '#2ecc71'}`,
                    borderLeft: `4px solid ${isFraud ? '#e74c3c' : '#2ecc71'}`,
                    borderRadius: '6px',
                    padding: '10px',
                    transition: THEME_TRANSITION,
                    animation: isFresh
                      ? isFraud
                        ? 'liveFeedFlashFraud 1.6s ease-out'
                        : 'liveFeedFlashApproved 1.6s ease-out'
                      : 'none',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                    <strong style={{ color: theme.textMain, transition: THEME_TRANSITION }}>
                      {alert.userId}
                    </strong>
                    <span style={{ color: theme.textMuted, transition: THEME_TRANSITION }}>
                      {formatDateTime(alert.receivedAt || alert.timestamp)}
                    </span>
                  </div>

                  <div
                    style={{
                      color: isFraud ? '#e74c3c' : '#2ecc71',
                      fontWeight: 'bold',
                      fontSize: '13px',
                      margin: '3px 0',
                    }}
                  >
                    {isFraud ? '🚨' : '✅'} {formatCurrency(alert.amount)}
                  </div>

                  <div style={{ color: theme.textMuted, fontSize: '10px', transition: THEME_TRANSITION }}>
                    📍 {formatTitleCase(alert.location) || 'Bilinmiyor'}
                  </div>

                  {isFraud && violatedRules.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px',
                        marginTop: '8px',
                      }}
                    >
                      {violatedRules.map((rule) => (
                        <span
                          key={`${alert.uniqueId}-${rule}`}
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
              );
            })
          )}
        </div>

        {isPaused && (
          <div
            style={{
              marginTop: '10px',
              textAlign: 'center',
              backgroundColor: '#f39c1222',
              color: '#f39c12',
              fontSize: '11px',
              padding: '5px',
              borderRadius: '4px',
              fontWeight: 'bold',
            }}
          >
            ⚠️ AKIŞ DONDURULDU
          </div>
        )}
      </div>
    </>
  );
}

export default LiveFeedPanel;