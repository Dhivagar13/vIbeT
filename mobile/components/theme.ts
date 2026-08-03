export const colors = {
  primary: '#4F46E5',
  success: '#10B981',
  secondary: '#6366F1',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  text: '#111827',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  error: '#EF4444',
  warning: '#F59E0B',
};

export const ROLE_COLOR: Record<string, keyof typeof colors> = {
  admin: 'primary',
  faculty: 'success',
  student: 'secondary',
};
