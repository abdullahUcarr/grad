import { THEME_TRANSITION } from '../constants/theme';

function Pagination({ currentPage, totalPages, onPrev, onNext, theme }) {
  return (
    <div
      style={{
        padding: '20px',
        display: 'flex',
        justifyContent: 'center',
        gap: '15px',
        alignItems: 'center',
        borderTop: `1px solid ${theme.border}`,
        backgroundColor: theme.bg,
        marginTop: '0',
        borderRadius: '0 0 12px 12px',
        transition: THEME_TRANSITION,
      }}
    >
      <button
        disabled={currentPage === 0}
        onClick={onPrev}
        style={{
          padding: '8px 16px',
          borderRadius: '6px',
          border: 'none',
          cursor: currentPage === 0 ? 'not-allowed' : 'pointer',
          backgroundColor: currentPage === 0 ? theme.tableRowBorder : '#1976d2',
          color: 'white',
          fontWeight: 'bold',
          transition: THEME_TRANSITION,
        }}
      >
        Önceki
      </button>

      <span
        style={{
          color: theme.textMain,
          fontWeight: 'bold',
          transition: THEME_TRANSITION,
        }}
      >
        Sayfa {currentPage + 1} / {totalPages || 1}
      </span>

      <button
        disabled={currentPage >= totalPages - 1 || totalPages === 0}
        onClick={onNext}
        style={{
          padding: '8px 16px',
          borderRadius: '6px',
          border: 'none',
          cursor: currentPage >= totalPages - 1 || totalPages === 0 ? 'not-allowed' : 'pointer',
          backgroundColor:
            currentPage >= totalPages - 1 || totalPages === 0 ? theme.tableRowBorder : '#1976d2',
          color: 'white',
          fontWeight: 'bold',
          transition: THEME_TRANSITION,
        }}
      >
        Sonraki
      </button>
    </div>
  );
}

export default Pagination;