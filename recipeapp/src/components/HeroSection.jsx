// components/HeroSection.jsx
import React from "react";
import { MapPin, Globe } from "lucide-react";

const HeroSection = ({
  cuisineType,
  setCuisineType,
  africanCountries,
  globalCountries,
}) => {
  return (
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
            <div className="text-sm text-gray-600 mb-1">African Countries</div>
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
            <div className="text-sm text-gray-600 mb-1">Global Cuisines</div>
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
  );
};

export default HeroSection;