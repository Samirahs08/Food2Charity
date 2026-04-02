const categoryIcons = {
  'Cooked Food':     { icon: '', bg: 'bg-orange-100', text: 'text-orange-700', label: 'CF' },
  'Raw Vegetables':  { icon: '', bg: 'bg-green-100',  text: 'text-green-700', label: 'RV' },
  'Packaged Food':   { icon: '', bg: 'bg-blue-100',   text: 'text-blue-700', label: 'PF' },
  'Beverages':       { icon: '', bg: 'bg-cyan-100',   text: 'text-cyan-700', label: 'BV' },
  'Dairy':           { icon: '', bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'DY' },
  'Grains':          { icon: '', bg: 'bg-amber-100',  text: 'text-amber-700', label: 'GR' },
  'Fruits':          { icon: '', bg: 'bg-red-100',    text: 'text-red-700', label: 'FR' },
  'Bakery':          { icon: '', bg: 'bg-rose-100',   text: 'text-rose-700', label: 'BK' },
  'Other':           { icon: '', bg: 'bg-gray-100',   text: 'text-gray-700', label: 'OT' },
};

const FoodCategoryIcon = ({ category, size = 'md' }) => {
  const config = categoryIcons[category] || categoryIcons['Other'];
  const sizeClass = size === 'lg' ? 'w-12 h-12 text-sm' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-xs';

  return (
    <div className={`${sizeClass} rounded-xl ${config.bg} ${config.text} flex items-center justify-center flex-shrink-0 font-bold`} title={category}>
      {config.label}
    </div>
  );
};

export const getCategoryIcon = (cat) => (categoryIcons[cat] || categoryIcons['Other']).label;

export default FoodCategoryIcon;
