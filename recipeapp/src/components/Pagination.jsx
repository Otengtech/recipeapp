// components/Pagination.jsx
import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({
  currentPage,
  totalPages,
  paginate,
  hasMoreRecipes,
  loadingMore,
  nextPage,
  prevPage,
}) => {
  return (
    <div className="flex justify-center items-center mt-8 gap-4">
      {/* Previous */}
      <button
        onClick={prevPage}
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
          else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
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
        })}

        {/* Last page button (if needed) */}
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

      {/* Next */}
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
        <ChevronRight size={18} />
      </button>
    </div>
  );
};

export default Pagination;