export const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36'];

export const COLOR_OPTIONS = [
  { hex: '#284682', name: 'كحلي' },
  { hex: '#e1e1de', name: 'أبيض' },
  { hex: '#b42832', name: 'أحمر' },
  { hex: '#232326', name: 'أسود' },
  { hex: '#5f6e3c', name: 'زيتي' },
  { hex: '#781932', name: 'خمري' },
  { hex: '#78aad7', name: 'سماوي' },
  { hex: '#bea57d', name: 'بيج' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'الأحدث' },
  { value: 'price_asc', label: 'السعر: من الأقل' },
  { value: 'price_desc', label: 'السعر: من الأعلى' },
] as const;
