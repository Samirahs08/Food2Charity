import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const illustrations = {
  donation: { title: 'No Donations Yet', subtitle: 'Start by donating some food to those in need!' },
  request:  { title: 'No Requests Yet', subtitle: 'Browse available food to make your first request.' },
  search:   { title: 'No Results Found', subtitle: 'Try adjusting your search or filter criteria.' },
  data:     { title: 'No Data Available', subtitle: 'Once there is activity, analytics will appear here.' },
  user:     { title: 'No Users Found', subtitle: 'No users match your current filters.' },
  general:  { title: 'Nothing Here', subtitle: 'This section is empty for now.' },
};

const EmptyState = ({ type = 'general', actionLabel, actionLink, onAction, className = '' }) => {
  const config = illustrations[type] || illustrations.general;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`text-center py-16 px-6 ${className}`}
    >
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4"
      >
        <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
      </motion.div>
      <h3 className="text-lg font-bold text-gray-700 mb-1">{config.title}</h3>
      <p className="text-sm text-gray-400 max-w-sm mx-auto mb-5">{config.subtitle}</p>
      {actionLabel && actionLink && (
        <Link
          to={actionLink}
          className="inline-flex items-center gap-2 bg-emerald-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-emerald-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 bg-emerald-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-emerald-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
};

export default EmptyState;
