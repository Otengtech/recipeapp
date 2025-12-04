// components/RecipeGrid.jsx
import React from "react";
import RecipeCard from "./RecipeCard";

const RecipeGrid = ({
  recipes,
  filteredRecipes,
  favorites,
  toggleFavorite,
  fetchRecipeDetails,
  categoryFilter,
  areaFilter,
  cuisineType,
  loadingMore,
  hasMoreRecipes,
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

  if (recipes.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">
          No recipes found matching your criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2 md:mb-0">
          {filteredRecipes.length}+ Recipes Available
          <span className="text-lg font-normal text-amber-600 ml-2">
            (Page {currentPage} of {totalPages}+)
          </span>
        </h2>
        <div className="text-sm text-gray-600">
          {cuisineType !== "all" && `${cuisineType} cuisine • `}
          {categoryFilter !== "All" && `Category: ${categoryFilter} `}
          {areaFilter !== "All" && `Cuisine: ${areaFilter}`}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.idMeal}
            recipe={recipe}
            isFavorite={favorites.includes(recipe.idMeal)}
            onFavoriteClick={toggleFavorite}
            onClick={() => fetchRecipeDetails(recipe)}
            isAfricanRecipe={isAfricanRecipe(recipe)}
            isGlobalRecipe={isGlobalRecipe(recipe)}
          />
        ))}
      </div>

      {loadingMore && (
        <div className="flex justify-center mt-4">
          <div className="flex items-center gap-2 text-amber-600">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-amber-500"></div>
            Loading more delicious recipes...
          </div>
        </div>
      )}

      {!hasMoreRecipes && currentPage === totalPages && (
        <div className="text-center mt-4 text-gray-500">
          You've reached the end of our recipe collection!
        </div>
      )}
    </div>
  );
};

export default RecipeGrid;