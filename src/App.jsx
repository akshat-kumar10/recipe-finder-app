import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const SearchBar = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="relative w-full max-w-2xl mx-auto">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Search for a recipe..."
        className={`w-full p-4 pl-6 rounded-full text-gray-800 bg-white shadow-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-orange-300 focus:shadow-xl ${isFocused ? 'scale-105' : ''}`}
      />
      <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-orange-500 text-white p-2.5 rounded-full shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-300 transform transition-transform duration-300 ease-in-out hover:scale-110">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
        </svg>
      </button>
    </form>
  );
};

const RecipeCard = ({ recipe, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer transform transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-2xl flex flex-col items-center p-4"
    >
      <img
        src={recipe.strMealThumb}
        alt={recipe.strMeal}
        className="w-full h-40 object-cover rounded-xl mb-4"
      />
      <h3 className="text-xl font-bold text-gray-800 text-center">{recipe.strMeal}</h3>
      <p className="text-sm text-gray-600 mt-1">{recipe.strArea}</p>
    </div>
  );
};

const RecipeModal = ({ recipe, onClose }) => {
  if (!recipe) return null;

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = recipe[`strIngredient${i}`];
    const measure = recipe[`strMeasure${i}`];
    if (ingredient && ingredient.trim() !== '') {
      ingredients.push(`${measure ? measure : ''} ${ingredient}`.trim());
    }
  }

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative transform transition-all duration-500 ease-in-out scale-100 animate-slideUp">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 transition-colors duration-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="text-center mb-6">
          <h2 className="text-3xl font-extrabold text-gray-900">{recipe.strMeal}</h2>
          <p className="text-lg text-gray-600 mt-2">{recipe.strArea}</p>
        </div>
        <img src={recipe.strMealThumb} alt={recipe.strMeal} className="w-full h-auto rounded-2xl mb-6 shadow-lg" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-xl p-4 shadow-inner">
            <h3 className="text-xl font-semibold mb-3 text-gray-800">Ingredients</h3>
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              {ingredients.map((ing, index) => (
                <li key={index} className="pl-2">{ing}</li>
              ))}
            </ul>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 shadow-inner">
            <h3 className="text-xl font-semibold mb-3 text-gray-800">Instructions</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{recipe.strInstructions}</p>
          </div>
        </div>
        {recipe.strYoutube && (
          <div className="mt-6 text-center">
            <a href={recipe.strYoutube} target="_blank" rel="noopener noreferrer" className="inline-block bg-red-600 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-red-700 transition-colors duration-200">
              Watch on YouTube
            </a>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

function App() {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (query) => {
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setRecipes(data.meals || []);
    } catch (error) {
      setError(error.message);
      setRecipes([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-orange-50 to-amber-200 font-sans p-6 text-gray-800">
      <div className="py-8 px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10">
          <h1 className="text-5xl md:text-6xl font-extrabold text-orange-700 mb-4 tracking-tighter">
            Recipe Finder 🍝
          </h1>
          <p className="text-xl text-orange-600 font-medium">Discover delicious recipes from around the world.</p>
        </header>
        <div className="mb-10">
          <SearchBar onSearch={handleSearch} />
        </div>
        
        {isLoading && (
          <div className="flex justify-center items-center h-40">
            <div className="loader"></div>
          </div>
        )}

        {error && (
          <div className="text-center text-red-500 font-semibold text-lg">
            <p>Error: {error}</p>
          </div>
        )}

        {!isLoading && !error && hasSearched && recipes.length === 0 && (
          <div className="flex justify-center items-center h-40 text-center">
            <p className="text-2xl text-gray-500 font-medium">No recipes found. Please try a different search term.</p>
          </div>
        )}

        {!isLoading && !error && !hasSearched && (
           <div className="flex justify-center items-center h-40 text-center">
            <p className="text-2xl text-gray-500 font-medium">Start by searching for a recipe!</p>
          </div>
        )}
        
        {recipes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.idMeal} recipe={recipe} onClick={() => setSelectedRecipe(recipe)} />
            ))}
          </div>
        )}

        <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
      </div>

      <style jsx="true">{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&display=swap');
        
        body {
          font-family: 'Inter', sans-serif;
        }

        .loader {
          border: 6px solid #f3f3f3;
          border-top: 6px solid #f97316;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
      <script src="https://cdn.tailwindcss.com"></script>
    </div>
  );
}

export default App;
