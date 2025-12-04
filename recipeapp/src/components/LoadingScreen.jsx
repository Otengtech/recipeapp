// components/LoadingScreen.jsx
import React from "react";

const LoadingScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
        {/* <div className="text-center text-2xl text-amber-400 mb-4">Fecthing Recipes</div> */}
      <div className="flex items-center space-x-3">
        <div className="w-6 h-6 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: "-0.3s" }}></div>
        <div className="w-6 h-6 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: "-0.15s" }}></div>
        <div className="w-6 h-6 bg-amber-300 rounded-full animate-bounce"></div>
      </div>
    </div>
  );
};

export default LoadingScreen;
