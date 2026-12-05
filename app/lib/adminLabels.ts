const ACTION_LABELS: Record<string, string> = {
  USER_LOGIN: 'Citizen signed in',
  ADMIN_LOGIN: 'Admin signed in',
  USER_REGISTERED: 'New citizen registered',
  USER_STATUS_UPDATED: 'Account status updated',
  PASSWORD_RESET_REQUESTED: 'Password reset requested',
  PASSWORD_RESET_COMPLETED: 'Password updated',
  CASE_CREATED: 'Complaint started',
  CASE_UPDATED: 'Complaint saved',
  CASE_DELETED: 'Complaint deleted',
  DOCUMENT_UPLOADED: 'Document uploaded',
  DOCUMENT_DELETED: 'Document removed',
};

/**
 * Converts internal activity action codes into clear, plain-English labels.
 */
export function formatActivityAction(action?: string): string {
  if (!action) return 'Activity recorded';
  if (ACTION_LABELS[action]) return ACTION_LABELS[action];
  return action
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Formats an ISO date or timestamp into a clean Indian date/time string.
 */
export function formatShortDate(value?: string | Date): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value?: string | Date): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
