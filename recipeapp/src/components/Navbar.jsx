// components/Navbar.jsx
import React from "react";
import { Search, Filter, ChevronDown, ChevronUp, RefreshCw, ChefHat, X } from "lucide-react";

const Navbar = ({
  searchTerm,
  setSearchTerm,
  showFilters,
  setShowFilters,
  categories,
  categoryFilter,
  setCategoryFilter,
  areas,
  areaFilter,
  setAreaFilter,
  cuisineType,
  setCuisineType,
  resetFilters,
  fetchInitialRecipes,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-amber-50 to-white shadow-lg border-b border-amber-100">
      <div className="container mx-auto px-4 py-4 lg:py-6">
        {/* Top Row */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          {/* Logo Section */}
          <div className="text-center md:text-left">
            <ChefHat className="w-10 h-10 text-amber-600" />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl transition-all duration-200 hover:shadow-md active:scale-95"
            >
              <Filter size={18} className="text-amber-600" />
              <span className="font-medium">Filters</span>
              {showFilters ? (
                <ChevronUp size={16} className="text-gray-500" />
              ) : (
                <ChevronDown size={16} className="text-gray-500" />
              )}
            </button>

            <button
              onClick={fetchInitialRecipes}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl transition-all duration-200 hover:shadow-lg active:scale-95"
            >
              <RefreshCw size={18} />
              <span className="font-medium">Refresh</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-2xl mx-auto">
            <div className="relative group">
              <Search
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-amber-500 transition-colors"
                size={22}
              />
              <input
                type="text"
                placeholder="Search recipes, ingredients, or cuisines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-12 py-3.5 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100 transition-all duration-200 text-lg shadow-sm"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={18} className="text-gray-400" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="animate-slideDown">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-4 lg:p-6">
              <div className="flex justify-between items-center mb-4 lg:mb-6">
                <h2 className="text-lg lg:text-xl font-semibold text-gray-800">
                  Filter Recipes
                </h2>
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <X size={16} />
                  Reset All
                </button>
              </div>

              {/* Filter Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {/* Cuisine Type */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <span className="flex items-center gap-2">
                      <span className="text-amber-500">•</span>
                      Cuisine Scope
                    </span>
                  </label>
                  <div className="relative">
                    <select
                      value={cuisineType}
                      onChange={(e) => setCuisineType(e.target.value)}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 appearance-none bg-white cursor-pointer transition-colors"
                    >
                      <option value="all">All Cuisines</option>
                      <option value="african">African Only</option>
                      <option value="global">Global Only</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3">
                      <ChevronDown size={16} className="text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* Category Filter */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <span className="flex items-center gap-2">
                      <span className="text-amber-500">•</span>
                      Category
                    </span>
                  </label>
                  <div className="relative">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 appearance-none bg-white cursor-pointer transition-colors"
                    >
                      <option value="All">All Categories</option>
                      {categories.map((category) => (
                        <option key={category.strCategory} value={category.strCategory}>
                          {category.strCategory}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3">
                      <ChevronDown size={16} className="text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* Area Filter */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <span className="flex items-center gap-2">
                      <span className="text-amber-500">•</span>
                      Region / Area
                    </span>
                  </label>
                  <div className="relative">
                    <select
                      value={areaFilter}
                      onChange={(e) => setAreaFilter(e.target.value)}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 appearance-none bg-white cursor-pointer transition-colors"
                    >
                      <option value="All">All Regions</option>
                      {areas.map((area) => (
                        <option key={area.strArea} value={area.strArea}>
                          {area.strArea}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3">
                      <ChevronDown size={16} className="text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* Active Filters Indicator */}
                <div className="flex items-end">
                  <div className="w-full bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
                    <p className="text-sm text-gray-600 mb-2">
                      Active filters:{" "}
                      <span className="font-semibold text-amber-700">
                        {[cuisineType !== "all" && "Cuisine", categoryFilter !== "All" && "Category", areaFilter !== "All" && "Region"]
                          .filter(Boolean)
                          .join(", ") || "None"}
                      </span>
                    </p>
                    <button
                      onClick={resetFilters}
                      className="w-full px-4 py-2.5 bg-white hover:bg-gray-50 border border-amber-300 text-amber-700 font-medium rounded-lg transition-all duration-200 hover:shadow-sm"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile Filter Actions */}
              <div className="flex lg:hidden mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Close Filters
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;