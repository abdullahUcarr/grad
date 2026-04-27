import { THEME_TRANSITION } from '../constants/theme';

const tabStyle = (isActive, activeBg, activeColor, theme) => ({
  padding: '10px 20px',
  cursor: 'pointer',
  border: 'none',
  borderRadius: '8px',
  backgroundColor: isActive ? activeBg : 'transparent',
  color: isActive ? activeColor : theme.textMuted,
  fontWeight: 'bold',
  transition: THEME_TRANSITION,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

const alertBadgeStyle = {
  width: '18px',
  height: '18px',
  borderRadius: '50%',
  backgroundColor: '#ef4444',
  color: '#ffffff',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px',
  fontWeight: 'bold',
  lineHeight: 1,
  flexShrink: 0,
};

function Navbar({
  activeTab,
  onTabChange,
  isDarkMode,
  onToggleTheme,
  theme,
  hasFraudBadge,
}) {
  return (
    <div
      style={{
        backgroundColor: theme.cardBg,
        padding: '20px 30px',
        borderRadius: '12px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
        marginBottom: '20px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '20px',
        justifyContent: 'space-between',
        alignItems: 'center',
        transition: THEME_TRANSITION,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <h1
          style={{
            color: theme.textMain,
            margin: 0,
            fontSize: '24px',
            transition: THEME_TRANSITION,
          }}
        >
          🛡️ Kartaca Fraud Dashboard
        </h1>

        <button
          onClick={onToggleTheme}
          aria-label="Tema değiştir"
          title={isDarkMode ? 'Açık moda geç' : 'Koyu moda geç'}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            margin: 0,
            cursor: 'pointer',
            color: theme.textMain,
            fontSize: '24px',
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: THEME_TRANSITION,
          }}
        >
          {isDarkMode ? '☀' : '☾'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
        <button
          onClick={() => onTabChange('dashboard')}
          style={tabStyle(
            activeTab === 'dashboard',
            isDarkMode ? '#388e3c' : '#e8f5e9',
            isDarkMode ? '#c8e6c9' : '#2e7d32',
            theme
          )}
        >
          <span>📊 Genel Bakış</span>
          {hasFraudBadge && <span style={alertBadgeStyle}>!</span>}
        </button>

        <button
          onClick={() => onTabChange('all_transactions')}
          style={tabStyle(
            activeTab === 'all_transactions',
            isDarkMode ? '#0d47a1' : '#e3f2fd',
            isDarkMode ? '#90caf9' : '#1976d2',
            theme
          )}
        >
          <span>📋 Tüm İşlemler</span>
        </button>

        <button
          onClick={() => onTabChange('user')}
          style={tabStyle(
            activeTab === 'user',
            isDarkMode ? '#f57f17' : '#fff3e0',
            isDarkMode ? '#ffe0b2' : '#e65100',
            theme
          )}
        >
          <span>👤 Kullanıcı İnceleme</span>
        </button>

        <button
          onClick={() => onTabChange('frauds')}
          style={tabStyle(
            activeTab === 'frauds',
            isDarkMode ? '#b71c1c' : '#ffebee',
            isDarkMode ? '#ef9a9a' : '#d32f2f',
            theme
          )}
        >
          <span>🚨 Fraud Radarı</span>
        </button>
      </div>
    </div>
  );
}

export default Navbar;