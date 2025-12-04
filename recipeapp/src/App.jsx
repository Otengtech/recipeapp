// App.jsx
import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import RecipeGrid from "./components/RecipeGrid";
import RecipeModal from "./components/RecipeModal";
import LoadingScreen from "./components/LoadingScreen";
import Pagination from "./components/Pagination";
import { Search, Filter, ChevronDown, ChefHat, ChevronUp } from "lucide-react";
import { RefreshCw, X, Settings, RotateCcw, Globe, LayoutGrid, MapPin } from 'lucide-react';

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
  const [cuisineType, setCuisineType] = useState("all");

  // Simplified country lists
  const africanCountries = [
    "Ghanaian",
    "Nigerian",
    "Kenyan",
    "Moroccan",
    "Egyptian",
  ];
  const globalCountries = [
    "Italian",
    "French",
    "Spanish",
    "Mexican",
    "Chinese",
    "Japanese",
  ];

  // Direct API calls without proxy - using JSONP approach
  const jsonpFetch = (url) => {
    return new Promise((resolve, reject) => {
      const callbackName =
        "jsonp_callback_" + Math.round(100000 * Math.random());
      const script = document.createElement("script");

      window[callbackName] = (data) => {
        delete window[callbackName];
        document.body.removeChild(script);
        resolve(data);
      };

      script.src =
        url + (url.indexOf("?") >= 0 ? "&" : "?") + "callback=" + callbackName;
      script.onerror = () => {
        reject(new Error("JSONP request failed"));
        document.body.removeChild(script);
      };

      document.body.appendChild(script);
    });
  };

  // Fallback fetch function
  const safeFetch = async (url) => {
    try {
      // Try direct fetch first
      const response = await fetch(url);
      if (response.ok) {
        return await response.json();
      }
      throw new Error("Direct fetch failed");
    } catch (error) {
      try {
        // Try with CORS proxy as fallback
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(
          url
        )}`;
        const response = await fetch(proxyUrl);
        return await response.json();
      } catch (proxyError) {
        // Try another proxy
        try {
          const proxyUrl2 = `https://corsproxy.io/?${encodeURIComponent(url)}`;
          const response = await fetch(proxyUrl2);
          return await response.json();
        } catch (finalError) {
          console.error("All fetch methods failed:", finalError);
          throw finalError;
        }
      }
    }
  };

  // Simplified API calls
  const fetchRandomRecipes = async (count = 20) => {
    try {
      // Fetch from multiple areas to get variety
      const areasToFetch = [...africanCountries, ...globalCountries].slice(
        0,
        5
      );
      const allRecipes = [];

      for (const area of areasToFetch) {
        try {
          const data = await safeFetch(
            `https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`
          );

          if (data.meals) {
            // Get only first 2-3 recipes from each area
            const limitedMeals = data.meals.slice(0, 3);
            const recipePromises = limitedMeals.map((meal) =>
              fetchRecipeDetails(meal.idMeal)
            );

            const areaRecipes = await Promise.all(recipePromises);
            const validRecipes = areaRecipes.filter(
              (recipe) => recipe !== null
            );
            allRecipes.push(...validRecipes);

            // Stop if we have enough recipes
            if (allRecipes.length >= count) break;
          }
        } catch (error) {
          console.log(`Could not fetch ${area} recipes:`, error);
          continue;
        }
      }

      // If we don't have enough recipes, add some fallback recipes
      if (allRecipes.length < count) {
        try {
          const fallbackData = await safeFetch(
            "https://www.themealdb.com/api/json/v1/1/filter.php?c=Seafood"
          );
          if (fallbackData.meals) {
            const fallbackRecipes = await Promise.all(
              fallbackData.meals
                .slice(0, 5)
                .map((meal) => fetchRecipeDetails(meal.idMeal))
            );
            allRecipes.push(...fallbackRecipes.filter((r) => r));
          }
        } catch (error) {
          console.log("Fallback fetch failed:", error);
        }
      }

      // Remove duplicates
      const uniqueRecipes = allRecipes.filter(
        (recipe, index, self) =>
          index === self.findIndex((r) => r.idMeal === recipe.idMeal)
      );

      return uniqueRecipes.slice(0, count);
    } catch (error) {
      console.error("Error in fetchRandomRecipes:", error);
      return [];
    }
  };

  const fetchRecipeDetails = async (id) => {
    try {
      const data = await safeFetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
      );
      return data.meals ? data.meals[0] : null;
    } catch (error) {
      console.error(`Error fetching recipe ${id}:`, error);
      return null;
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await safeFetch(
        "https://www.themealdb.com/api/json/v1/1/categories.php"
      );
      return data.categories || [];
    } catch (error) {
      console.error("Error fetching categories:", error);
      return [];
    }
  };

  const fetchAreas = async () => {
    try {
      const data = await safeFetch(
        "https://www.themealdb.com/api/json/v1/1/list.php?a=list"
      );
      const allAreas = data.meals || [];

      // Filter and prioritize our target areas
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
          ![...africanCountries, ...globalCountries].some((country) =>
            area.strArea.toLowerCase().includes(country.toLowerCase())
          )
      );
      return [...africanAreas, ...globalAreas, ...otherAreas];
    } catch (error) {
      console.error("Error fetching areas:", error);
      return [];
    }
  };

  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      setInitialLoading(true);
      try {
        // Fetch all data sequentially to avoid rate limits
        const [categoriesData, areasData] = await Promise.all([
          fetchCategories(),
          fetchAreas(),
        ]);

        setCategories(categoriesData);
        setAreas(areasData);

        // Fetch initial recipes
        const initialRecipes = await fetchRandomRecipes(24);
        setRecipes(initialRecipes);
        setLoading(false);
      } catch (error) {
        console.error("Initialization error:", error);
        setLoading(false);
      } finally {
        setInitialLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Filter recipes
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

    if (cuisineType === "african") {
      filtered = filtered.filter((recipe) =>
        africanCountries.some((country) =>
          recipe.strArea?.toLowerCase().includes(country.toLowerCase())
        )
      );
    } else if (cuisineType === "global") {
      filtered = filtered.filter((recipe) =>
        globalCountries.some((country) =>
          recipe.strArea?.toLowerCase().includes(country.toLowerCase())
        )
      );
    }

    setFilteredRecipes(filtered);
    setTotalPages(Math.ceil(filtered.length / recipesPerPage));
    setCurrentPage(1);
  }, [
    recipes,
    searchTerm,
    categoryFilter,
    areaFilter,
    cuisineType,
    recipesPerPage,
  ]);

  // Load more recipes
  const loadMoreRecipes = async () => {
    if (loadingMore || !hasMoreRecipes) return;

    setLoadingMore(true);
    try {
      const newRecipes = await fetchRandomRecipes(8);
      if (newRecipes.length === 0) {
        setHasMoreRecipes(false);
      } else {
        setRecipes((prev) => {
          const combined = [...prev, ...newRecipes];
          // Remove duplicates
          return combined.filter(
            (recipe, index, self) =>
              index === self.findIndex((r) => r.idMeal === recipe.idMeal)
          );
        });
      }
    } catch (error) {
      console.error("Error loading more recipes:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const toggleFavorite = (recipeId) => {
    if (favorites.includes(recipeId)) {
      setFavorites(favorites.filter((id) => id !== recipeId));
    } else {
      setFavorites([...favorites, recipeId]);
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setCategoryFilter("All");
    setAreaFilter("All");
    setCuisineType("all");
  };

  const scrollToTop = () => {
    document.getElementById("targetSection")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const indexOfLastRecipe = currentPage * recipesPerPage;
  const indexOfFirstRecipe = indexOfLastRecipe - recipesPerPage;
  const currentRecipes = filteredRecipes.slice(
    indexOfFirstRecipe,
    indexOfLastRecipe
  );

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    scrollToTop();
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      scrollToTop();
    } else if (hasMoreRecipes && !loadingMore) {
      loadMoreRecipes().then(() => {
        setCurrentPage(currentPage + 1);
        scrollToTop();
      });
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      scrollToTop();
    }
  };

  if (initialLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-gradient-to-r from-gray-900/95 via-gray-900/90 to-gray-900/95 backdrop-blur-md shadow-xl border-b border-gray-800 sticky top-0 z-50">
  <div className="container mx-auto px-4 py-5">
    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
      
      {/* Logo with improved design */}
      <div className="flex items-center gap-2 group cursor-pointer">
        <div className="relative">
          {/* <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full blur-md transition-all"></div> */}
          <ChefHat className="relative w-10 h-10 text-amber-500 group-hover:text-amber-400 transition-colors" />
        </div>
        <div>
          <div className="text-2xl font-bold bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 bg-clip-text text-transparent">
            RECIPE
          </div>
          <div className="text-xs text-gray-400 -mt-1">Global Cuisines</div>
        </div>
      </div>

      {/* Search Bar with transparent background */}
      <div className="relative flex-1 w-full md:w-auto max-w-xl">
        <div className="relative">
           <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={20}
        />
          <input
            type="text"
            placeholder="Search recipes, ingredients, or cuisines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-12 py-3 bg-gray-900/70 border border-gray-700/50 
                     rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500/50
                     focus:border-amber-500 text-white placeholder-gray-400
                     hover:bg-gray-900/80 transition-all duration-300
                     backdrop-blur-sm"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 
                       hover:bg-gray-800/50 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-gray-400 hover:text-white" />
            </button>
          )}
        </div>
      </div>

      {/* Actions with improved design */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-800/70 hover:bg-gray-800 
                     rounded-xl transition-all duration-300 border border-gray-700/50
                     hover:border-amber-500/30 group"
        >
          <Filter size={18} className="text-amber-400 group-hover:text-amber-300" />
          <span className="text-white font-medium">Filters</span>
          {showFilters ? (
            <ChevronUp size={16} className="text-amber-400" />
          ) : (
            <ChevronDown size={16} className="text-gray-400 group-hover:text-amber-400" />
          )}
        </button>

        <button
          onClick={async () => {
            setLoading(true);
            const newRecipes = await fetchRandomRecipes(24);
            setRecipes(newRecipes);
            setLoading(false);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 
                     hover:from-amber-600 hover:to-orange-600 text-white rounded-xl 
                     transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/20
                     active:scale-95"
        >
          <RefreshCw size={18} />
          <span className="font-medium">Refresh</span>
        </button>
      </div>
    </div>

    {/* Filters Dropdown with transparent backgrounds */}
    {showFilters && (
      <div className="mt-4 animate-slideDown">
        <div className="bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-gray-700/50 p-5 shadow-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-400" />
              Filter Recipes
            </h3>
            <button
              onClick={resetFilters}
              className="flex items-center gap-2 text-sm text-gray-300 hover:text-white 
                       hover:bg-gray-800/50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Cuisine Type */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-200 mb-1 flex items-center gap-2">
                <Globe className="w-4 h-4 text-amber-400" />
                Cuisine Type
              </label>
              <div className="relative">
                <select
                  value={cuisineType}
                  onChange={(e) => setCuisineType(e.target.value)}
                  className="w-full p-3 bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 
                           rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50
                           focus:border-amber-500 text-white appearance-none
                           hover:bg-gray-800/80 transition-all duration-300
                           cursor-pointer"
                >
                  <option value="all">All Cuisines</option>
                  <option value="african">African Only</option>
                  <option value="global">Global Only</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-200 mb-1 flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-amber-400" />
                Category
              </label>
              <div className="relative">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full p-3 bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 
                           rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50
                           focus:border-amber-500 text-white appearance-none
                           hover:bg-gray-800/80 transition-all duration-300
                           cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.strCategory} value={category.strCategory}>
                      {category.strCategory}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Cuisine */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-200 mb-1 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                Region / Cuisine
              </label>
              <div className="relative">
                <select
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                  className="w-full p-3 bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 
                           rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50
                           focus:border-amber-500 text-white appearance-none
                           hover:bg-gray-800/80 transition-all duration-300
                           cursor-pointer"
                >
                  <option value="All">All Regions</option>
                  {areas.map((area) => (
                    <option key={area.strArea} value={area.strArea}>
                      {area.strArea}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Active Filters Indicator */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Active Filters
              </label>
              <div className="h-full bg-gradient-to-br from-gray-800/60 to-gray-900/60 
                           backdrop-blur-sm rounded-xl border border-gray-700/50 p-4">
                <div className="flex flex-wrap gap-2 mb-3 min-h-[2rem]">
                  {cuisineType !== "all" && (
                    <span className="px-3 py-1.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 
                                 text-amber-300 rounded-lg text-sm border border-amber-500/30">
                      {cuisineType}
                    </span>
                  )}
                  {categoryFilter !== "All" && (
                    <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 
                                 text-blue-300 rounded-lg text-sm border border-blue-500/30">
                      {categoryFilter}
                    </span>
                  )}
                  {areaFilter !== "All" && (
                    <span className="px-3 py-1.5 bg-gradient-to-r from-green-500/20 to-emerald-500/20 
                                 text-green-300 rounded-lg text-sm border border-green-500/30">
                      {areaFilter}
                    </span>
                  )}
                  {(cuisineType === "all" && categoryFilter === "All" && areaFilter === "All") && (
                    <span className="text-gray-400 text-sm">No active filters</span>
                  )}
                </div>
                <button
                  onClick={resetFilters}
                  className="w-full px-4 py-2 bg-gray-800 hover:bg-gray-700 
                           text-white rounded-lg transition-colors border border-gray-700/50
                           hover:border-gray-600 font-medium"
                >
                  Clear All Filters
                </button>
              </div>
            </div>

          </div>
          
          {/* Mobile Close Button */}
          <div className="flex md:hidden mt-4 pt-4 border-t border-gray-700/50">
            <button
              onClick={() => setShowFilters(false)}
              className="w-full px-4 py-2.5 bg-gray-800/60 hover:bg-gray-800 
                       text-white rounded-lg transition-colors font-medium"
            >
              Close Filters
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
</header>


      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 bg-gradient-to-br from-amber-50 via-white to-blue-50 rounded-2xl p-6 lg:p-8 border border-gradient-to-r from-amber-200/50 via-transparent to-blue-200/50 shadow-lg">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            {/* Left Content */}
            <div className="flex-1">
              {/* Title with decorative element */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-8 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full"></div>
                <h2 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Global Culinary Journey
                </h2>
              </div>

              <p className="text-gray-600 mb-6 text-base lg:text-lg max-w-2xl">
                Discover authentic flavors from African nations and explore
                exotic cuisines from every corner of the world
              </p>

              {/* Filter Buttons with enhanced design */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setCuisineType("all")}
                  className={`group relative px-5 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 ${
                    cuisineType === "all"
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30"
                      : "bg-white/90 hover:bg-white text-gray-700 border border-gray-300 hover:border-amber-300 hover:shadow-md"
                  }`}
                >
                  {cuisineType === "all" && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping"></div>
                  )}
                  <span className="font-medium">All Cuisines</span>
                  {cuisineType === "all" && (
                    <span className="ml-1 text-sm opacity-90">✓</span>
                  )}
                </button>

                <button
                  onClick={() => setCuisineType("african")}
                  className={`group relative px-5 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 ${
                    cuisineType === "african"
                      ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30"
                      : "bg-white/90 hover:bg-white text-gray-700 border border-gray-300 hover:border-green-300 hover:shadow-md"
                  }`}
                >
                  {cuisineType === "african" && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping"></div>
                  )}
                  <div
                    className={`w-2 h-2 rounded-full ${
                      cuisineType === "african" ? "bg-white" : "bg-green-500"
                    }`}
                  ></div>
                  <span className="font-medium">African</span>
                  {cuisineType === "african" && (
                    <span className="ml-1 text-sm opacity-90">✓</span>
                  )}
                </button>

                <button
                  onClick={() => setCuisineType("global")}
                  className={`group relative px-5 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 ${
                    cuisineType === "global"
                      ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                      : "bg-white/90 hover:bg-white text-gray-700 border border-gray-300 hover:border-blue-300 hover:shadow-md"
                  }`}
                >
                  {cuisineType === "global" && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping"></div>
                  )}
                  <div
                    className={`w-2 h-2 rounded-full ${
                      cuisineType === "global" ? "bg-white" : "bg-blue-500"
                    }`}
                  ></div>
                  <span className="font-medium">Global</span>
                  {cuisineType === "global" && (
                    <span className="ml-1 text-sm opacity-90">✓</span>
                  )}
                </button>
              </div>
            </div>

            {/* Right Content - Countries Preview */}
            <div className="w-full lg:w-auto lg:min-w-[320px]">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 p-5 shadow-lg">
                {/* African Countries */}
                <div className="mb-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full bg-gradient-to-r from-green-400 to-emerald-500"></div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">
                        African Cuisines
                      </div>
                      <div className="text-xs text-gray-500">
                        Traditional recipes from across Africa
                      </div>
                    </div>
                    <div className="px-2 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
                      {africanCountries.length}+
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {africanCountries.slice(0, 4).map((country) => (
                      <div key={country} className="relative group">
                        <span className="px-3 py-1.5 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-lg text-sm font-medium border border-green-200 group-hover:scale-105 transition-transform cursor-pointer inline-flex items-center gap-1">
                          {country}
                          <span className="text-green-400 text-xs">•</span>
                        </span>
                      </div>
                    ))}
                    {africanCountries.length > 4 && (
                      <span className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
                        +{africanCountries.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Divider */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300/50"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-2 bg-white text-gray-400 text-xs">
                      AND
                    </span>
                  </div>
                </div>

                {/* Global Countries */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500"></div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">
                        Global Cuisines
                      </div>
                      <div className="text-xs text-gray-500">
                        International flavors from around the world
                      </div>
                    </div>
                    <div className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
                      {globalCountries.length}+
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {globalCountries.slice(0, 4).map((country) => (
                      <div key={country} className="relative group">
                        <span className="px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-lg text-sm font-medium border border-blue-200 group-hover:scale-105 transition-transform cursor-pointer inline-flex items-center gap-1">
                          {country}
                          <span className="text-blue-400 text-xs">•</span>
                        </span>
                      </div>
                    ))}
                    {globalCountries.length > 4 && (
                      <span className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
                        +{globalCountries.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2 md:mb-0">
                  {filteredRecipes.length} Recipes Available
                  <span className="text-lg font-normal text-amber-600 ml-2">
                    (Page {currentPage} of {totalPages})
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
                        onClick={() => setSelectedRecipe(recipe)}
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
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-5 w-5 ${
                                favorites.includes(recipe.idMeal)
                                  ? "text-red-500 fill-red-500"
                                  : "text-gray-600"
                              }`}
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                          {africanCountries.some((country) =>
                            recipe.strArea
                              ?.toLowerCase()
                              .includes(country.toLowerCase())
                          ) && (
                            <div className="absolute top-3 left-3">
                              <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                                African
                              </span>
                            </div>
                          )}
                          {globalCountries.some((country) =>
                            recipe.strArea
                              ?.toLowerCase()
                              .includes(country.toLowerCase())
                          ) &&
                            !africanCountries.some((country) =>
                              recipe.strArea
                                ?.toLowerCase()
                                .includes(country.toLowerCase())
                            ) && (
                              <div className="absolute top-3 left-3">
                                <span className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded-full">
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
                            <span className="text-sm text-gray-500">
                              {recipe.strArea}
                            </span>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-3">
                            <div className="flex items-center gap-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <span>30 mins</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                              </svg>
                              <span>4 servings</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-center items-center mt-8 gap-4">
                    <button
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                        currentPage === 1
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-amber-500 hover:bg-amber-600 text-white"
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Previous
                    </button>

                    <div className="flex items-center gap-2">
                      {Array.from(
                        { length: Math.min(5, totalPages) },
                        (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) pageNum = i + 1;
                          else if (currentPage <= 3) pageNum = i + 1;
                          else if (currentPage >= totalPages - 2)
                            pageNum = totalPages - 4 + i;
                          else pageNum = currentPage - 2 + i;

                          return (
                            <button
                              key={pageNum}
                              onClick={() => paginate(pageNum)}
                              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                                currentPage === pageNum
                                  ? "bg-amber-500 text-white"
                                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        }
                      )}

                      {totalPages > 5 && currentPage < totalPages - 2 && (
                        <>
                          <span className="text-gray-400">...</span>
                          <button
                            onClick={() => paginate(totalPages)}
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

                    <button
                      onClick={nextPage}
                      disabled={currentPage === totalPages && !hasMoreRecipes}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                        currentPage === totalPages && !hasMoreRecipes
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-amber-500 hover:bg-amber-600 text-white"
                      }`}
                    >
                      {loadingMore ? "Loading..." : "Next"}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>

                  {loadingMore && (
                    <div className="flex justify-center mt-4">
                      <div className="flex items-center gap-2 text-amber-600">
                        <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-amber-500"></div>
                        Loading more recipes...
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
          </>
        )}
      </main>

      {selectedRecipe && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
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
            </div>

            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">
                    {selectedRecipe.strMeal}
                  </h2>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-amber-600 font-medium">
                      {selectedRecipe.strCategory}
                    </span>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-600">
                      {selectedRecipe.strArea} Cuisine
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => toggleFavorite(selectedRecipe.idMeal)}
                  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-6 w-6 ${
                      favorites.includes(selectedRecipe.idMeal)
                        ? "text-red-500 fill-red-500"
                        : "text-gray-600"
                    }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-amber-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-amber-600"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="font-medium">Prep Time</span>
                  </div>
                  <p className="mt-1 text-gray-700">30 minutes</p>
                </div>

                <div className="bg-amber-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-amber-600"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                    </svg>
                    <span className="font-medium">Servings</span>
                  </div>
                  <p className="mt-1 text-gray-700">4 people</p>
                </div>

                <div className="bg-amber-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-amber-600"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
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
                    {(() => {
                      const ingredients = [];
                      for (let i = 1; i <= 20; i++) {
                        const ingredient = selectedRecipe[`strIngredient${i}`];
                        const measure = selectedRecipe[`strMeasure${i}`];
                        if (ingredient && ingredient.trim() !== "") {
                          ingredients.push(
                            <li key={i} className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                              <span className="text-gray-700">
                                <span className="font-medium">{measure}</span>{" "}
                                {ingredient}
                              </span>
                            </li>
                          );
                        }
                      }
                      return ingredients;
                    })()}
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
    </div>
  );
};

export default App;
