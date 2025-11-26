// App.jsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Clock,
  Users,
  Star,
  Heart,
  Filter,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Globe,
} from "lucide-react";
import "./App.css";

const App = () => {
  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [areaFilter, setAreaFilter] = useState("All");
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [recipesPerPage] = useState(16);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreRecipes, setHasMoreRecipes] = useState(true);
  const [cuisineType, setCuisineType] = useState("all"); // 'african', 'global', 'all'

  // Enhanced country lists
  const africanCountries = [
    "Ghanaian",
    "Nigerian",
    "Kenyan",
    "Ethiopian",
    "Moroccan",
    "Egyptian",
    "South African",
    "Senegalese",
    "Tunisian",
    "Algerian",
  ];
  const globalCountries = [
    "Italian",
    "French",
    "Spanish",
    "Mexican",
    "Chinese",
    "Japanese",
    "Thai",
    "Indian",
    "American",
    "British",
    "Greek",
    "Turkish",
    "Portuguese",
    "Vietnamese",
    "Korean",
  ];

  // All countries combined
  const allCountries = [...africanCountries, ...globalCountries];

  // Fetch initial data
  useEffect(() => {
    const initializeApp = async () => {
      setInitialLoading(true);
      await Promise.all([
        fetchInitialRecipes(),
        fetchCategories(),
        fetchAreas(),
      ]);
      setInitialLoading(false);
    };

    initializeApp();
  }, []);

  // Filter recipes based on search and filters
  useEffect(() => {
    let filtered = recipes;

    if (searchTerm) {
      filtered = filtered.filter((recipe) =>
        recipe.strMeal.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== "All") {
      filtered = filtered.filter(
        (recipe) => recipe.strCategory === categoryFilter
      );
    }

    if (areaFilter !== "All") {
      filtered = filtered.filter((recipe) => recipe.strArea === areaFilter);
    }

    // Filter by cuisine type
    if (cuisineType === "african") {
      filtered = filtered.filter((recipe) => isAfricanRecipe(recipe));
    } else if (cuisineType === "global") {
      filtered = filtered.filter((recipe) => isGlobalRecipe(recipe));
    }

    setFilteredRecipes(filtered);
    setTotalPages(Math.ceil(filtered.length / recipesPerPage));
    setCurrentPage(1); // Reset to first page when filters change
  }, [
    recipes,
    searchTerm,
    categoryFilter,
    areaFilter,
    cuisineType,
    recipesPerPage,
  ]);

  const scrollToTop = () => {
  document.getElementById("targetSection")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
};

  // Fetch initial recipes mix
  const fetchInitialRecipes = async () => {
    setLoading(true);
    try {
      // Fetch African recipes
      const africanRecipes = await fetchRecipesByCountries(africanCountries, 8);

      // Fetch Global recipes
      const globalRecipes = await fetchRecipesByCountries(globalCountries, 8);

      // Fetch random recipes to fill any gaps
      const randomRecipes = await fetchRandomRecipes(16);

      // Combine all recipes and remove duplicates
      const allRecipes = [
        ...africanRecipes,
        ...globalRecipes,
        ...randomRecipes,
      ];
      const uniqueRecipes = removeDuplicateRecipes(allRecipes);

      setRecipes(uniqueRecipes.slice(0, 32)); // Initial set of 32 recipes
    } catch (error) {
      console.error("Error fetching initial recipes:", error);
      // Fallback to random recipes
      const randomRecipes = await fetchRandomRecipes(32);
      setRecipes(randomRecipes);
    } finally {
      setLoading(false);
    }
  };

  // Fetch recipes by specific countries
  const fetchRecipesByCountries = async (countries, perCountry = 2) => {
    const allRecipes = [];

    for (const country of countries) {
      try {
        const response = await fetch(
          `https://www.themealdb.com/api/json/v1/1/filter.php?a=${country}`
        );
        const data = await response.json();

        if (data.meals) {
          // Get recipe details for the first few meals
          const mealPromises = data.meals.slice(0, perCountry).map((meal) =>
            fetch(
              `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`
            )
              .then((response) => response.json())
              .then((data) => data.meals[0])
              .catch(() => null)
          );

          const countryRecipes = await Promise.all(mealPromises);
          const validRecipes = countryRecipes.filter(
            (recipe) => recipe !== null
          );
          allRecipes.push(...validRecipes);
        }
      } catch (error) {
        console.error(`Error fetching ${country} recipes:`, error);
      }
    }

    return allRecipes;
  };

  // Remove duplicate recipes by id
  const removeDuplicateRecipes = (recipes) => {
    const seen = new Set();
    return recipes.filter((recipe) => {
      if (seen.has(recipe.idMeal)) {
        return false;
      }
      seen.add(recipe.idMeal);
      return true;
    });
  };

  const fetchRandomRecipes = async (count = 16) => {
    try {
      const requests = Array.from({ length: count }, () =>
        fetch("https://www.themealdb.com/api/json/v1/1/random.php").then(
          (response) => response.json()
        )
      );

      const responses = await Promise.all(requests);
      return responses.map((response) => response.meals[0]);
    } catch (error) {
      console.error("Error fetching random recipes:", error);
      return [];
    }
  };

  // Infinite loading - fetch more recipes when needed
  const loadMoreRecipes = async () => {
    if (loadingMore || !hasMoreRecipes) return;

    setLoadingMore(true);
    try {
      // Mix of African, Global, and Random recipes for variety
      const newAfricanRecipes = await fetchRecipesByCountries(
        africanCountries,
        2
      );
      const newGlobalRecipes = await fetchRecipesByCountries(
        globalCountries,
        2
      );
      const newRandomRecipes = await fetchRandomRecipes(8);

      const allNewRecipes = [
        ...newAfricanRecipes,
        ...newGlobalRecipes,
        ...newRandomRecipes,
      ];
      const uniqueNewRecipes = removeDuplicateRecipes(allNewRecipes);

      if (uniqueNewRecipes.length === 0) {
        setHasMoreRecipes(false);
      } else {
        setRecipes((prev) => {
          const combined = [...prev, ...uniqueNewRecipes];
          return removeDuplicateRecipes(combined);
        });
      }
    } catch (error) {
      console.error("Error loading more recipes:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(
        "https://www.themealdb.com/api/json/v1/1/categories.php"
      );
      const data = await response.json();
      setCategories(data.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchAreas = async () => {
    try {
      const response = await fetch(
        "https://www.themealdb.com/api/json/v1/1/list.php?a=list"
      );
      const data = await response.json();
      const allAreas = data.meals || [];

      // Prioritize African and Global countries in the area filter
      const africanAreas = allAreas.filter((area) =>
        africanCountries.some((country) =>
          area.strArea.toLowerCase().includes(country.toLowerCase())
        )
      );
      const globalAreas = allAreas.filter((area) =>
        globalCountries.some((country) =>
          area.strArea.toLowerCase().includes(country.toLowerCase())
        )
      );
      const otherAreas = allAreas.filter(
        (area) =>
          !allCountries.some((country) =>
            area.strArea.toLowerCase().includes(country.toLowerCase())
          )
      );
      setAreas([...africanAreas, ...globalAreas, ...otherAreas]);
    } catch (error) {
      console.error("Error fetching areas:", error);
    }
  };

  const fetchRecipeDetails = async (id) => {
    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
      );
      const data = await response.json();
      setSelectedRecipe(data.meals[0]);
    } catch (error) {
      console.error("Error fetching recipe details:", error);
    }
  };

  const toggleFavorite = (recipeId) => {
    if (favorites.includes(recipeId)) {
      setFavorites(favorites.filter((id) => id !== recipeId));
    } else {
      setFavorites([...favorites, recipeId]);
    }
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

  const resetFilters = () => {
    setSearchTerm("");
    setCategoryFilter("All");
    setAreaFilter("All");
    setCuisineType("all");
  };

  // Check if recipe is from an African country
  const isAfricanRecipe = (recipe) => {
    return africanCountries.some((country) =>
      recipe.strArea?.toLowerCase().includes(country.toLowerCase())
    );
  };

  // Check if recipe is from a Global country
  const isGlobalRecipe = (recipe) => {
    return globalCountries.some((country) =>
      recipe.strArea?.toLowerCase().includes(country.toLowerCase())
    );
  };

  // Get current recipes for pagination
  const indexOfLastRecipe = currentPage * recipesPerPage;
  const indexOfFirstRecipe = indexOfLastRecipe - recipesPerPage;
  const currentRecipes = filteredRecipes.slice(
    indexOfFirstRecipe,
    indexOfLastRecipe
  );

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    } else if (hasMoreRecipes && !loadingMore) {
      // Load more recipes if we're at the last page
      loadMoreRecipes().then(() => {
        setCurrentPage(currentPage + 1);
      });
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Auto-load more recipes when approaching the end
  useEffect(() => {
    if (currentPage >= totalPages - 2 && hasMoreRecipes && !loadingMore) {
      loadMoreRecipes();
    }
  }, [currentPage, totalPages, hasMoreRecipes, loadingMore]);

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-amber-500 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Loading World Cuisines
          </h2>
          <p className="text-gray-600">
            Discovering recipes from Africa and around the globe...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                WorldRecipe
              </h1>
              <p className="text-gray-600 mt-1">
                Discover delicious meals from Africa and around the world
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Filter size={18} />
                Filters
                {showFilters ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </button>

              <button
                onClick={fetchInitialRecipes}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors"
              >
                Refresh Recipes
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-6 relative">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search for recipes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cuisine Type
                  </label>
                  <select
                    value={cuisineType}
                    onChange={(e) => setCuisineType(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="all">All Cuisines</option>
                    <option value="african">African Only</option>
                    <option value="global">Global Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((category) => (
                      <option
                        key={category.strCategory}
                        value={category.strCategory}
                      >
                        {category.strCategory}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cuisine
                  </label>
                  <select
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="All">All Cuisines</option>
                    {areas.map((area) => (
                      <option key={area.strArea} value={area.strArea}>
                        {area.strArea}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={resetFilters}
                    className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
          </div>
        ) : (
          <>
            {/* Cuisine Highlights */}
            <div className="mb-8 bg-gradient-to-r from-amber-50 to-blue-50 rounded-xl p-6 border border-amber-200">
              <div className="flex flex-col lg:flex-row items-center justify-between">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    Global Culinary Journey
                  </h2>
                  <p className="text-gray-600 mb-4">
                    Explore authentic recipes from African nations and exotic
                    cuisines from around the world
                  </p>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setCuisineType("all")}
                      className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                        cuisineType === "all"
                          ? "bg-amber-500 text-white"
                          : "bg-white text-gray-700 border hover:bg-amber-50"
                      }`}
                    >
                      <Globe size={16} />
                      All Cuisines
                    </button>

                    <button
                      onClick={() => setCuisineType("african")}
                      className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                        cuisineType === "african"
                          ? "bg-green-500 text-white"
                          : "bg-white text-gray-700 border hover:bg-green-50"
                      }`}
                    >
                      <MapPin size={16} />
                      African
                    </button>

                    <button
                      onClick={() => setCuisineType("global")}
                      className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                        cuisineType === "global"
                          ? "bg-blue-500 text-white"
                          : "bg-white text-gray-700 border hover:bg-blue-50"
                      }`}
                    >
                      <Globe size={16} />
                      Global
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 mt-4 lg:mt-0 flex-wrap justify-center" id="targetSection">
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">
                      African Countries
                    </div>
                    <div className="flex gap-1 flex-wrap justify-center">
                      {africanCountries.slice(0, 4).map((country) => (
                        <span
                          key={country}
                          className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium"
                        >
                          {country}
                        </span>
                      ))}
                      {africanCountries.length > 4 && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          +{africanCountries.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="w-px bg-gray-300 mx-2"></div>

                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">
                      Global Cuisines
                    </div>
                    <div className="flex gap-1 flex-wrap justify-center">
                      {globalCountries.slice(0, 4).map((country) => (
                        <span
                          key={country}
                          className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
                        >
                          {country}
                        </span>
                      ))}
                      {globalCountries.length > 4 && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          +{globalCountries.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recipe Grid */}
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

              {currentRecipes.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">
                    No recipes found matching your criteria.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {currentRecipes.map((recipe) => (
                      <div
                        key={recipe.idMeal}
                        className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                        onClick={() => fetchRecipeDetails(recipe.idMeal)}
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
                              toggleFavorite(recipe.idMeal);
                            }}
                            className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
                          >
                            <Heart
                              size={20}
                              className={
                                favorites.includes(recipe.idMeal)
                                  ? "text-red-500 fill-red-500"
                                  : "text-gray-600"
                              }
                            />
                          </button>
                          {isAfricanRecipe(recipe) && (
                            <div className="absolute top-3 left-3">
                              <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                                <MapPin size={12} />
                                African
                              </span>
                            </div>
                          )}
                          {isGlobalRecipe(recipe) &&
                            !isAfricanRecipe(recipe) && (
                              <div className="absolute top-3 left-3">
                                <span className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                                  <Globe size={12} />
                                  Global
                                </span>
                              </div>
                            )}
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                            <h3 className="text-white font-semibold text-lg">
                              {recipe.strMeal}
                            </h3>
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
                    ))}
                  </div>

                  {/* Pagination */}
<div className="flex justify-center items-center mt-8 gap-4">

  {/* Previous */}
  <button
    onClick={() => {
      prevPage();
      scrollToTop();
    }}
    disabled={currentPage === 1}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
      currentPage === 1
        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
        : "bg-amber-500 hover:bg-amber-600 text-white"
    }`}
  >
    <ChevronLeft size={18} />
    Previous
  </button>

  {/* Page Numbers */}
  <div className="flex items-center gap-2">
    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
      let pageNum;
      if (totalPages <= 5) pageNum = i + 1;
      else if (currentPage <= 3) pageNum = i + 1;
      else if (currentPage >= totalPages - 2)
        pageNum = totalPages - 4 + i;
      else pageNum = currentPage - 2 + i;

      return (
        <button
          key={pageNum}
          onClick={() => {
            paginate(pageNum);
            scrollToTop();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            currentPage === pageNum
              ? "bg-amber-500 text-white"
              : "bg-gray-100 hover:bg-gray-200 text-gray-700"
          }`}
        >
          {pageNum}
        </button>
      );
    })}

    {/* Last page button (if needed) */}
    {totalPages > 5 && currentPage < totalPages - 2 && (
      <>
        <span className="text-gray-400">...</span>
        <button
          onClick={() => {
            paginate(totalPages);
            scrollToTop();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            currentPage === totalPages
              ? "bg-amber-500 text-white"
              : "bg-gray-100 hover:bg-gray-200 text-gray-700"
          }`}
        >
          {totalPages}
        </button>
      </>
    )}
  </div>

  {/* Next */}
  <button
    onClick={() => {
      nextPage();
      scrollToTop();
    }}
    disabled={currentPage === totalPages && !hasMoreRecipes}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
      currentPage === totalPages && !hasMoreRecipes
        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
        : "bg-amber-500 hover:bg-amber-600 text-white"
    }`}
  >
    {loadingMore ? "Loading..." : "Next"}
    <ChevronRight size={18} />
  </button>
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
                </>
              )}
            </div>

            {/* Recipe Details Modal */}
            {selectedRecipe && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fadeIn">
                <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
                  <div className="relative">
                    <img
                      src={selectedRecipe.strMealThumb}
                      alt={selectedRecipe.strMeal}
                      className="w-full h-64 object-cover"
                    />
                    <button
                      onClick={() => setSelectedRecipe(null)}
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
                    {isAfricanRecipe(selectedRecipe) && (
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-green-500 text-white text-sm font-bold rounded-full flex items-center gap-1">
                          <MapPin size={14} />
                          African Special
                        </span>
                      </div>
                    )}
                    {isGlobalRecipe(selectedRecipe) &&
                      !isAfricanRecipe(selectedRecipe) && (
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
                          {selectedRecipe.strMeal}
                        </h2>
                        <div className="flex items-center gap-4 mt-2 flex-wrap">
                          <span className="text-amber-600 font-medium">
                            {selectedRecipe.strCategory}
                          </span>
                          <span className="text-gray-500">•</span>
                          <span className="text-gray-600 flex items-center gap-1">
                            <MapPin size={16} />
                            {selectedRecipe.strArea} Cuisine
                          </span>
                          {isAfricanRecipe(selectedRecipe) && (
                            <>
                              <span className="text-gray-500">•</span>
                              <span className="text-green-600 font-medium">
                                African Delicacy
                              </span>
                            </>
                          )}
                          {isGlobalRecipe(selectedRecipe) &&
                            !isAfricanRecipe(selectedRecipe) && (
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
                        onClick={() => toggleFavorite(selectedRecipe.idMeal)}
                        className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                      >
                        <Heart
                          size={24}
                          className={
                            favorites.includes(selectedRecipe.idMeal)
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
                          {getIngredients(selectedRecipe).map((item, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                              <span className="text-gray-700">
                                <span className="font-medium">
                                  {item.measure}
                                </span>{" "}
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
                          {selectedRecipe.strInstructions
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

                    {selectedRecipe.strYoutube && (
                      <div className="mt-8">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">
                          Video Tutorial
                        </h3>
                        <div className="aspect-w-16 aspect-h-9">
                          <iframe
                            src={selectedRecipe.strYoutube.replace(
                              "watch?v=",
                              "embed/"
                            )}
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
            )}
          </>
        )}
      </main>

      {/* <footer className="bg-gray-100 border-t mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-600">Powered by TheMealDB API | African & Global Cuisine Collection</p>
            <div className="flex items-center gap-4 mt-4 md:mt-0">
              <button className="text-gray-600 hover:text-amber-600 transition-colors">About</button>
              <button className="text-gray-600 hover:text-amber-600 transition-colors">Contact</button>
              <button className="text-gray-600 hover:text-amber-600 transition-colors">Privacy</button>
            </div>
          </div>
        </div>
      </footer> */}
    </div>
  );
};

export default App;
