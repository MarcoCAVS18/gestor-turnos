// src/constants/colors.js

export const PREDEFINED_COLORS = [
  { name: 'Pink', value: '#EC4899', category: 'primary' },
  { name: 'Indigo', value: '#6366F1', category: 'primary' },
  { name: 'Red', value: '#EF4444', category: 'danger' },
  { name: 'Green', value: '#10B981', category: 'success' },
  { name: 'Purple', value: '#8B5CF6', category: 'primary' },
  { name: 'Blue', value: '#3B82F6', category: 'info' },
  { name: 'Yellow', value: '#F59E0B', category: 'warning' },
  { name: 'Orange', value: '#F97316', category: 'warning' },
  { name: 'Cyan', value: '#06B6D4', category: 'info' },
  { name: 'Lime', value: '#84CC16', category: 'success' }
];

// The accent colours offered in Settings → Appearance (and shown on the landing)
export const ACCENT_COLORS = PREDEFINED_COLORS.slice(0, 6);

export const TURN_TYPE_COLORS = {
  'day': '#F59E0B',
  'afternoon': '#F97316',
  'night': '#6366F1',
  'saturday': '#8B5CF6',
  'sunday': '#EF4444',
  'delivery': '#10B981',
  'mixed': '#6B7280',
};

export const DEFAULT_THEME_COLOR = '#EC4899';