// components/RecipeCard.jsx
import React from "react";
import { Heart, Clock, Users, MapPin, Globe } from "lucide-react";

const RecipeCard = ({
  recipe,
  isFavorite,
  onFavoriteClick,
  onClick,
  isAfricanRecipe,
  isGlobalRecipe,
}) => {
  return (
    <div
      className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
      onClick={onClick}
    >
      <div className="relative">
        <img
          src={recipe.strMealThumb}
          alt={recipe.strMeal}
          className="w-full h-48 object-cover"
        />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavoriteClick(recipe.idMeal);
          }}
          className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
        >
          <Heart
            size={20}
            className={
              isFavorite
                ? "text-red-500 fill-red-500"
                : "text-gray-600"
            }
          />
        </button>
        {isAfricanRecipe && (
          <div className="absolute top-3 left-3">
            <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
              <MapPin size={12} />
              African
            </span>
          </div>
        )}
        {isGlobalRecipe && !isAfricanRecipe && (
          <div className="absolute top-3 left-3">
            <span className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
              <Globe size={12} />
              Global
            </span>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
          <h3 className="text-white font-semibold text-lg">{recipe.strMeal}</h3>
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">
            {recipe.strCategory}
          </span>
          <span className="text-sm text-gray-500 flex items-center gap-1">
            <MapPin size={14} />
            {recipe.strArea}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mt-3">
          <div className="flex items-center gap-1">
            <Clock size={16} />
            <span>30 mins</span>
          </div>
          <div className="flex items-center gap-1">
            <Users size={16} />
            <span>4 servings</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;