// utils/api.js - Updated with CORS proxy
const CORS_PROXY = "https://corsproxy.io/?"; // or "https://api.allorigins.win/raw?url="
const MEALDB_BASE = "https://www.themealdb.com/api/json/v1/1";

// Helper function to make CORS requests
const corsFetch = async (endpoint) => {
  const url = `${CORS_PROXY}${encodeURIComponent(MEALDB_BASE + endpoint)}`;
  const response = await fetch(url);
  return response.json();
};

export const fetchInitialRecipes = async () => {
  try {
    const africanCountries = [
      "Ghanaian", "Nigerian", "Kenyan", "Ethiopian", "Moroccan",
      "Egyptian", "South African", "Senegalese", "Tunisian", "Algerian",
    ];
    
    const globalCountries = [
      "Italian", "French", "Spanish", "Mexican", "Chinese",
      "Japanese", "Thai", "Indian", "American", "British",
      "Greek", "Turkish", "Portuguese", "Vietnamese", "Korean",
    ];

    // Use Promise.all for parallel fetching
    const [africanRecipes, globalRecipes, randomRecipes] = await Promise.all([
      fetchRecipesByCountries(africanCountries, 4),
      fetchRecipesByCountries(globalCountries, 4),
      fetchRandomRecipes(12),
    ]);

    // Combine all recipes
    const allRecipes = [...africanRecipes, ...globalRecipes, ...randomRecipes];
    const uniqueRecipes = removeDuplicateRecipes(allRecipes);

    return uniqueRecipes.slice(0, 32);
  } catch (error) {
    console.error("Error fetching initial recipes:", error);
    return await fetchRandomRecipes(12);
  }
};

export const fetchRecipesByCountries = async (countries, perCountry = 2) => {
  const promises = countries.map(async (country) => {
    try {
      const data = await corsFetch(`/filter.php?a=${country}`);
      
      if (data.meals) {
        // Get details for limited number of recipes
        const mealDetails = await Promise.all(
          data.meals.slice(0, perCountry).map(async (meal) => {
            try {
              const detail = await corsFetch(`/lookup.php?i=${meal.idMeal}`);
              return detail.meals ? detail.meals[0] : null;
            } catch {
              return null;
            }
          })
        );
        
        return mealDetails.filter(recipe => recipe !== null);
      }
      return [];
    } catch (error) {
      console.error(`Error fetching ${country} recipes:`, error);
      return [];
    }
  });

  const results = await Promise.all(promises);
  return results.flat();
};

export const fetchRandomRecipes = async (count = 12) => {
  try {
    // Fetch fewer at once to avoid rate limits
    const batchSize = Math.min(count, 6);
    const batches = Math.ceil(count / batchSize);
    
    const allPromises = [];
    
    for (let i = 0; i < batches; i++) {
      const batchPromises = Array.from({ length: Math.min(batchSize, count - i * batchSize) }, () =>
        corsFetch('/random.php')
      );
      allPromises.push(...batchPromises);
    }
    
    const responses = await Promise.all(allPromises);
    return responses.map((response) => response.meals[0]).filter(Boolean);
  } catch (error) {
    console.error("Error fetching random recipes:", error);
    return [];
  }
};

export const fetchCategories = async () => {
  try {
    const data = await corsFetch('/categories.php');
    return data.categories || [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
};

export const fetchAreas = async (africanCountries, globalCountries) => {
  try {
    const data = await corsFetch('/list.php?a=list');
    const allAreas = data.meals || [];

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

export const fetchRecipeDetails = async (id) => {
  try {
    const data = await corsFetch(`/lookup.php?i=${id}`);
    return data.meals ? data.meals[0] : null;
  } catch (error) {
    console.error("Error fetching recipe details:", error);
    return null;
  }
};

const removeDuplicateRecipes = (recipes) => {
  const seen = new Set();
  return recipes.filter((recipe) => {
    if (!recipe || !recipe.idMeal || seen.has(recipe.idMeal)) {
      return false;
    }
    seen.add(recipe.idMeal);
    return true;
  });
};