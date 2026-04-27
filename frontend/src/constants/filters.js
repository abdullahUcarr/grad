export const TIME_FILTERS = [
  { label: '1dk', value: 1, name: '1 Dakika' },
  { label: '5dk', value: 5, name: '5 Dakika' },
  { label: '15dk', value: 15, name: '15 Dakika' },
  { label: '30dk', value: 30, name: '30 Dakika' },
  { label: '1s', value: 60, name: '1 Saat' },
  { label: '1g', value: 24 * 60, name: '1 Gün' },
];

export const DEEP_TIME_RANGES = [
  { label: 'Son 1 Gün', value: 1 * 24 * 60 },
  { label: 'Son 1 Hafta', value: 7 * 24 * 60 },
  { label: 'Son 1 Ay', value: 30 * 24 * 60 },
  { label: 'Son 6 Ay', value: 180 * 24 * 60 },
  { label: 'Tümü', value: 3650 * 24 * 60 },
];