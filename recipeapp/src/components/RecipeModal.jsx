// components/RecipeModal.jsx
import React from "react";
import { Heart, Clock, Users, Star, MapPin, Globe } from "lucide-react";

const RecipeModal = ({
  recipe,
  onClose,
  favorites,
  toggleFavorite,
  africanCountries,
  globalCountries,
}) => {
  const isAfricanRecipe = (recipe) => {
    return africanCountries.some((country) =>
      recipe.strArea?.toLowerCase().includes(country.toLowerCase())
    );
  };

  const isGlobalRecipe = (recipe) => {
    return globalCountries.some((country) =>
      recipe.strArea?.toLowerCase().includes(country.toLowerCase())
    );
  };

  const getIngredients = (recipe) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];
      if (ingredient && ingredient.trim() !== "") {
        ingredients.push({ ingredient, measure });
      }
    }
    return ingredients;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
        <div className="relative">
          <img
            src={recipe.strMealThumb}
            alt={recipe.strMeal}
            className="w-full h-64 object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          {isAfricanRecipe(recipe) && (
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-green-500 text-white text-sm font-bold rounded-full flex items-center gap-1">
                <MapPin size={14} />
                African Special
              </span>
            </div>
          )}
          {isGlobalRecipe(recipe) && !isAfricanRecipe(recipe) && (
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-blue-500 text-white text-sm font-bold rounded-full flex items-center gap-1">
                <Globe size={14} />
                Global Cuisine
              </span>
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">
                {recipe.strMeal}
              </h2>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                <span className="text-amber-600 font-medium">
                  {recipe.strCategory}
                </span>
                <span className="text-gray-500">•</span>
                <span className="text-gray-600 flex items-center gap-1">
                  <MapPin size={16} />
                  {recipe.strArea} Cuisine
                </span>
                {isAfricanRecipe(recipe) && (
                  <>
                    <span className="text-gray-500">•</span>
                    <span className="text-green-600 font-medium">
                      African Delicacy
                    </span>
                  </>
                )}
                {isGlobalRecipe(recipe) && !isAfricanRecipe(recipe) && (
                  <>
                    <span className="text-gray-500">•</span>
                    <span className="text-blue-600 font-medium">
                      Global Favorite
                    </span>
                  </>
                )}
              </div>
            </div>

            <button
              onClick={() => toggleFavorite(recipe.idMeal)}
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            >
              <Heart
                size={24}
                className={
                  favorites.includes(recipe.idMeal)
                    ? "text-red-500 fill-red-500"
                    : "text-gray-600"
                }
              />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-amber-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Clock className="text-amber-600" size={20} />
                <span className="font-medium">Prep Time</span>
              </div>
              <p className="mt-1 text-gray-700">30 minutes</p>
            </div>

            <div className="bg-amber-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Users className="text-amber-600" size={20} />
                <span className="font-medium">Servings</span>
              </div>
              <p className="mt-1 text-gray-700">4 people</p>
            </div>

            <div className="bg-amber-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Star className="text-amber-600" size={20} />
                <span className="font-medium">Difficulty</span>
              </div>
              <p className="mt-1 text-gray-700">Intermediate</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Ingredients
              </h3>
              <ul className="space-y-2">
                {getIngredients(recipe).map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span className="text-gray-700">
                      <span className="font-medium">{item.measure}</span>{" "}
                      {item.ingredient}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Instructions
              </h3>
              <div className="prose max-w-none">
                {recipe.strInstructions
                  .split("\n")
                  .filter((step) => step.trim() !== "")
                  .map((step, index) => (
                    <div key={index} className="mb-4">
                      <h4 className="font-medium text-gray-800 mb-1">
                        Step {index + 1}
                      </h4>
                      <p className="text-gray-700">{step}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {recipe.strYoutube && (
            <div className="mt-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Video Tutorial
              </h3>
              <div className="aspect-w-16 aspect-h-9">
                <iframe
                  src={recipe.strYoutube.replace("watch?v=", "embed/")}
                  className="w-full h-64 rounded-lg"
                  allowFullScreen
                  title="Recipe Video"
                ></iframe>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeModal;