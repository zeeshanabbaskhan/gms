interface StatusBadgeProps {
  status: string;
}

const statusColors: Record<string, string> = {
  Pending: 'badge-warning',
  Confirmed: 'badge-info',
  Processing: 'badge-info',
  Shipped: 'badge-primary',
  Delivered: 'badge-success',
  Cancelled: 'badge-danger',
  Active: 'badge-success',
  Inactive: 'badge-muted',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const className = statusColors[status] || 'badge-muted';
  return <span className={`badge ${className}`}>{status}</span>;
}
