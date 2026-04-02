const LoadingSpinner = ({ size = "md", className = "" }) => {
  const sizeClass = size === "lg" ? "w-12 h-12 border-4" : size === "sm" ? "w-6 h-6 border-2" : "w-10 h-10 border-4";

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`${sizeClass} border-emerald-100 border-t-emerald-500 rounded-full animate-spin`} />
    </div>
  );
};

export default LoadingSpinner;
