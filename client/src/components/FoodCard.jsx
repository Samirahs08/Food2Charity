import { Link } from "react-router-dom";
import FoodCategoryIcon from "./FoodCategoryIcon";
import { FiClock, FiMapPin } from "react-icons/fi";

const FoodCard = ({ food }) => {
  return (
    <Link
      to={`/food/${food._id}`}
      className="block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
    >
      {food.foodImage && (
        <div className="h-48 overflow-hidden">
          <img
            src={food.foodImage}
            alt={food.foodName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <FoodCategoryIcon category={food.category || food.foodCategory || "Other"} />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-lg group-hover:text-emerald-600 transition-colors truncate">
              {food.foodName}
            </h3>
            <p className="text-sm text-gray-500">{food.foodQuantity || `${food.quantity} ${food.unit}`}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
          {food.pickupLocation && (
            <span className="flex items-center gap-1">
              <FiMapPin className="w-3 h-3" /> {food.pickupLocation}
            </span>
          )}
          {food.expiredDateTime && (
            <span className="flex items-center gap-1">
              <FiClock className="w-3 h-3" /> {new Date(food.expiredDateTime).toLocaleDateString()}
            </span>
          )}
        </div>
        {food.donator && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
            <img
              src={food.donator.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(food.donator.name || "D")}&background=059669&color=fff`}
              alt=""
              className="w-6 h-6 rounded-full border border-emerald-200"
            />
            <span className="text-xs text-gray-600 font-medium">{food.donator.name || food.donator.email}</span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default FoodCard;
