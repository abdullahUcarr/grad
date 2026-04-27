import { DEEP_TIME_RANGES } from '../constants/filters';
import { THEME_TRANSITION } from '../constants/theme';

function FilterBar({
  activeTab,
  searchInput,
  setSearchInput,
  deepTimeFilter,
  setDeepTimeFilter,
  onSearch,
  viewMode,
  setViewMode,
  theme,
}) {
  return (
    <div
      style={{
        backgroundColor: theme.cardBg,
        padding: '25px 30px',
        borderRadius: '12px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        gap: '16px',
        flexWrap: 'wrap',
        transition: THEME_TRANSITION,
      }}
    >
      <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {activeTab === 'user' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label
              style={{
                fontSize: '13px',
                fontWeight: 'bold',
                color: theme.textMuted,
                textTransform: 'uppercase',
                transition: THEME_TRANSITION,
              }}
            >
              Kullanıcı ID
            </label>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearch()}
              placeholder="Örn: user_1"
              style={{
                padding: '10px 15px',
                borderRadius: '6px',
                border: `1px solid ${theme.inputBorder}`,
                backgroundColor: theme.inputBg,
                color: theme.textMain,
                width: '250px',
                fontSize: '15px',
                outline: 'none',
                transition: THEME_TRANSITION,
              }}
            />
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label
            style={{
              fontSize: '13px',
              fontWeight: 'bold',
              color: theme.textMuted,
              textTransform: 'uppercase',
              transition: THEME_TRANSITION,
            }}
          >
            Zaman Aralığı
          </label>

          <select
            value={deepTimeFilter.value}
            onChange={(e) =>
              setDeepTimeFilter(
                DEEP_TIME_RANGES.find((range) => range.value === Number(e.target.value))
              )
            }
            style={{
              padding: '10px 15px',
              borderRadius: '6px',
              border: `1px solid ${theme.inputBorder}`,
              backgroundColor: theme.inputBg,
              color: theme.textMain,
              width: '180px',
              fontSize: '15px',
              cursor: 'pointer',
              transition: THEME_TRANSITION,
            }}
          >
            {DEEP_TIME_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {activeTab === 'user' && (
          <button
            onClick={onSearch}
            style={{
              padding: '11px 25px',
              backgroundColor: '#e65100',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Sorgula
          </button>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          backgroundColor: theme.bg,
          padding: '4px',
          borderRadius: '8px',
          border: `1px solid ${theme.border}`,
          transition: THEME_TRANSITION,
        }}
      >
        <button
          onClick={() => setViewMode('table')}
          style={{
            padding: '6px 12px',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '13px',
            backgroundColor: viewMode === 'table' ? theme.cardBg : 'transparent',
            color: viewMode === 'table' ? theme.textMain : theme.textMuted,
            transition: THEME_TRANSITION,
          }}
        >
          Tablo
        </button>
        <button
          onClick={() => setViewMode('raw')}
          style={{
            padding: '6px 12px',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '13px',
            backgroundColor: viewMode === 'raw' ? theme.cardBg : 'transparent',
            color: viewMode === 'raw' ? theme.textMain : theme.textMuted,
            transition: THEME_TRANSITION,
          }}
        >
          {'{ }'} Raw JSON
        </button>
      </div>
    </div>
  );
}

export default FilterBar;