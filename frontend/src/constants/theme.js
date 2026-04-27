export const THEME_TRANSITION =
  'background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease';

export const getTheme = (isDarkMode) => ({
  bg: isDarkMode ? '#121212' : '#f4f7f6',
  cardBg: isDarkMode ? '#1e1e1e' : '#ffffff',
  textMain: isDarkMode ? '#ffffff' : '#2c3e50',
  textMuted: isDarkMode ? '#aaaaaa' : '#7f8c8d',
  border: isDarkMode ? '#333333' : '#e0e6ed',
  inputBg: isDarkMode ? '#2d2d2d' : '#ffffff',
  inputBorder: isDarkMode ? '#444444' : '#dfe6e9',
  tableHeaderBg: isDarkMode ? '#252525' : '#f8f9fa',
  tableRowBorder: isDarkMode ? '#2d2d2d' : '#f1f2f6',
  fraudRowBg: isDarkMode ? '#3a1c1c' : '#fff5f5',
  cleanRowBg: isDarkMode ? '#1a2e1a' : '#f0fdf4',
  chartLineClean: '#2ecc71',
  chartLineFraud: '#e74c3c',
});