const statusConfig = {
  pending:    { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', label: 'Pending', dot: 'bg-yellow-500' },
  accepted:   { bg: 'bg-blue-100',   text: 'text-blue-700',   border: 'border-blue-200',   label: 'Accepted', dot: 'bg-blue-500' },
  in_transit: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', label: 'In Transit', dot: 'bg-purple-500' },
  'in-transit':{ bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', label: 'In Transit', dot: 'bg-purple-500' },
  completed:  { bg: 'bg-green-100',  text: 'text-green-700',  border: 'border-green-200',  label: 'Completed', dot: 'bg-green-500' },
  cancelled:  { bg: 'bg-red-100',    text: 'text-red-600',    border: 'border-red-200',    label: 'Cancelled', dot: 'bg-red-500' },
};

const StatusBadge = ({ status, size = 'sm' }) => {
  const config = statusConfig[status] || statusConfig['pending'];
  const sizeClass = size === 'lg' ? 'text-sm px-3.5 py-1.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-semibold capitalize rounded-full ${sizeClass} ${config.bg} ${config.text} ${config.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {(status || '').replace('_', ' ')}
    </span>
  );
};

export default StatusBadge;
