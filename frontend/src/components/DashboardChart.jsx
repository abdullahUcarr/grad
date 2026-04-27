import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TIME_FILTERS } from '../constants/filters';
import { THEME_TRANSITION } from '../constants/theme';
import { formatCurrency } from '../utils/formatters';

function DashboardChart({ loading, transactions, activeTime, setActiveTime, theme }) {
  const chartData = useMemo(() => {
    const groupedData = {};
    const sortedTransactions = [...transactions].sort((a, b) => a.timestamp - b.timestamp);

    sortedTransactions.forEach((tx) => {
      const timeKey = new Date(tx.timestamp).toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      if (!groupedData[timeKey]) {
        groupedData[timeKey] = {
          saat: timeKey,
          onayliTutar: 0,
          fraudTutar: 0,
        };
      }

      if (tx.status === 'APPROVED') {
        groupedData[timeKey].onayliTutar += tx.amount || 0;
      } else {
        groupedData[timeKey].fraudTutar += tx.amount || 0;
      }
    });

    return Object.values(groupedData);
  }, [transactions]);

  const riskyUsers = useMemo(() => {
    const frauds = transactions.filter((tx) => tx.status === 'FRAUD');
    const grouped = new Map();

    frauds.forEach((tx) => {
      const existing = grouped.get(tx.userId) || {
        userId: tx.userId,
        fraudCount: 0,
        totalFraudAmount: 0,
      };

      existing.fraudCount += 1;
      existing.totalFraudAmount += tx.amount || 0;

      grouped.set(tx.userId, existing);
    });

    return Array.from(grouped.values())
      .sort((a, b) => {
        if (b.fraudCount !== a.fraudCount) {
          return b.fraudCount - a.fraudCount;
        }
        return b.totalFraudAmount - a.totalFraudAmount;
      })
      .slice(0, 5);
  }, [transactions]);

  return (
    <div
      style={{
        backgroundColor: theme.cardBg,
        padding: '25px',
        borderRadius: '12px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
        transition: THEME_TRANSITION,
        minWidth: 0,
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          gap: '12px',
          flexWrap: 'wrap',
          minWidth: 0,
        }}
      >
        <h3 style={{ margin: 0, color: theme.textMain, transition: THEME_TRANSITION }}>
          📊 Sistem Geneli ({activeTime.name})
        </h3>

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
              onClick={() => setActiveTime(filter)}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 'bold',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                backgroundColor: activeTime.label === filter.label ? theme.cardBg : 'transparent',
                color: activeTime.label === filter.label ? theme.textMain : theme.textMuted,
                transition: THEME_TRANSITION,
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p style={{ color: theme.textMuted, transition: THEME_TRANSITION }}>Yükleniyor...</p>
      ) : chartData.length === 0 ? (
        <p style={{ color: theme.textMuted, transition: THEME_TRANSITION }}>Veri yok.</p>
      ) : (
        <>
          <div
            style={{
              width: '100%',
              height: 350,
              minWidth: 0,
              minHeight: 350,
              marginBottom: '18px',
            }}
          >
            <ResponsiveContainer width="99%" height={350}>
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={theme.border} vertical={false} />
                <XAxis
                  dataKey="saat"
                  stroke={theme.textMuted}
                  fontSize={12}
                  interval="preserveStartEnd"
                  minTickGap={32}
                />
                <YAxis
                  stroke={theme.textMuted}
                  fontSize={12}
                  tickFormatter={(value) => `₺${value}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.cardBg,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '8px',
                    color: theme.textMain,
                  }}
                  formatter={(value, name) => {
                    if (name === 'onayliTutar') return [formatCurrency(value), '✅ Onaylanan'];
                    if (name === 'fraudTutar') return [formatCurrency(value), '🚨 Şüpheli'];
                    return [formatCurrency(value), name];
                  }}
                />
                <Legend />
                <Bar dataKey="onayliTutar" name="Onaylanan" stackId="a" fill={theme.chartLineClean} />
                <Bar dataKey="fraudTutar" name="Şüpheli" stackId="a" fill={theme.chartLineFraud} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            style={{
              backgroundColor: theme.bg,
              border: `1px solid ${theme.border}`,
              borderRadius: '12px',
              padding: '14px',
              transition: THEME_TRANSITION,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '10px',
                flexWrap: 'wrap',
              }}
            >
              <h4
                style={{
                  margin: 0,
                  color: theme.textMain,
                  fontSize: '14px',
                  transition: THEME_TRANSITION,
                }}
              >
                🔎 En Riskli Kullanıcılar
              </h4>

              <span
                style={{
                  fontSize: '11px',
                  color: theme.textMuted,
                  transition: THEME_TRANSITION,
                }}
              >
                Seçili zaman aralığına göre
              </span>
            </div>

            {riskyUsers.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  color: theme.textMuted,
                  fontSize: '13px',
                  transition: THEME_TRANSITION,
                }}
              >
                Bu zaman aralığında fraud kaydı yok.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {riskyUsers.map((user, index) => (
                  <div
                    key={user.userId}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '36px minmax(0, 1fr) auto auto',
                      gap: '10px',
                      alignItems: 'center',
                      padding: '10px 12px',
                      backgroundColor: theme.cardBg,
                      border: `1px solid ${theme.border}`,
                      borderRadius: '10px',
                      transition: THEME_TRANSITION,
                    }}
                  >
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: '#fdecea',
                        color: '#d32f2f',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: 'bold',
                      }}
                    >
                      {index + 1}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          color: theme.textMain,
                          fontSize: '13px',
                          fontWeight: '600',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          transition: THEME_TRANSITION,
                        }}
                      >
                        {user.userId}
                      </div>
                      <div
                        style={{
                          color: theme.textMuted,
                          fontSize: '11px',
                          transition: THEME_TRANSITION,
                        }}
                      >
                        Fraud sayısı: {user.fraudCount}
                      </div>
                    </div>

                    <div
                      style={{
                        padding: '4px 8px',
                        borderRadius: '999px',
                        backgroundColor: '#fdecea',
                        color: '#d32f2f',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {user.fraudCount} olay
                    </div>

                    <div
                      style={{
                        color: theme.textMain,
                        fontSize: '12px',
                        fontWeight: '600',
                        whiteSpace: 'nowrap',
                        transition: THEME_TRANSITION,
                      }}
                    >
                      {formatCurrency(user.totalFraudAmount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default DashboardChart;