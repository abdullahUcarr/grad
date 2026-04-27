import { formatCurrency } from '../utils/formatters';
import { THEME_TRANSITION } from '../constants/theme';

function SummaryCards({
  totalSpent,
  fraudCount,
  totalCount,
  theme,
  fraudOnly = false,
  uniqueUserCount,
  averageAmount,
}) {
  const approvedCount = Math.max((totalCount || 0) - (fraudCount || 0), 0);
  const fraudRate =
    totalCount > 0 ? ((fraudCount / totalCount) * 100).toFixed(1) : '0.0';

  const cardStyle = (borderColor) => ({
    backgroundColor: theme.cardBg,
    padding: '20px',
    borderRadius: '12px',
    borderLeft: `5px solid ${borderColor}`,
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    minWidth: 0,
    transition: THEME_TRANSITION,
  });

  const labelStyle = {
    margin: 0,
    color: theme.textMuted,
    fontSize: '12px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    transition: THEME_TRANSITION,
  };

  const valueStyle = {
    margin: '8px 0 0 0',
    color: theme.textMain,
    fontSize: '22px',
    transition: THEME_TRANSITION,
  };

  const subValueStyle = {
    margin: '6px 0 0 0',
    color: theme.textMuted,
    fontSize: '12px',
    transition: THEME_TRANSITION,
  };

  if (fraudOnly) {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '20px',
        }}
      >
        <div style={cardStyle('#e74c3c')}>
          <p style={labelStyle}>Toplam Fraud Tutarı</p>
          <h2 style={{ ...valueStyle, color: '#e74c3c' }}>
            {formatCurrency(totalSpent)}
          </h2>
        </div>

        <div style={cardStyle('#c0392b')}>
          <p style={labelStyle}>Fraud İşlem Sayısı</p>
          <h2 style={{ ...valueStyle, color: '#c0392b' }}>{fraudCount}</h2>
        </div>

        <div style={cardStyle('#8e44ad')}>
          <p style={labelStyle}>Etkilenen Kullanıcı</p>
          <h2 style={{ ...valueStyle, color: '#8e44ad' }}>
            {uniqueUserCount || 0}
          </h2>
        </div>

        <div style={cardStyle('#d35400')}>
          <p style={labelStyle}>Ortalama Fraud Tutarı</p>
          <h2 style={{ ...valueStyle, color: '#d35400' }}>
            {formatCurrency(averageAmount || 0)}
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '20px',
      }}
    >
      <div style={cardStyle('#2ecc71')}>
        <p style={labelStyle}>Toplam Tutar</p>
        <h2 style={valueStyle}>{formatCurrency(totalSpent)}</h2>
      </div>

      <div style={cardStyle(fraudCount > 0 ? '#e74c3c' : '#2ecc71')}>
        <p style={labelStyle}>Şüpheli İşlem</p>
        <h2
          style={{
            ...valueStyle,
            color: fraudCount > 0 ? '#e74c3c' : '#2ecc71',
          }}
        >
          {fraudCount}
        </h2>
        <p style={subValueStyle}>Oran: %{fraudRate}</p>
      </div>

      <div style={cardStyle('#16a085')}>
        <p style={labelStyle}>Temiz İşlem</p>
        <h2 style={{ ...valueStyle, color: '#16a085' }}>{approvedCount}</h2>
      </div>

      <div style={cardStyle('#3498db')}>
        <p style={labelStyle}>Toplam İşlem</p>
        <h2 style={valueStyle}>{totalCount}</h2>
      </div>
    </div>
  );
}

export default SummaryCards;