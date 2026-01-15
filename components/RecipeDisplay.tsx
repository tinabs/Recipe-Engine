
import React from 'react';
import { Recipe } from '../types';
import { Clock, Users, Flame, ChevronRight, Share2, Printer, Download } from 'lucide-react';

interface RecipeDisplayProps {
  recipe: Recipe;
  onClose: () => void;
}

const RecipeDisplay: React.FC<RecipeDisplayProps> = ({ recipe, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
      <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 z-10 px-4 py-4 flex justify-between items-center">
        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 flex items-center gap-1 font-medium">
          <ChevronRight className="rotate-180" size={20} /> Back
        </button>
        <div className="flex gap-4">
          <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition"><Share2 size={20} /></button>
          <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition"><Download size={20} /></button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{recipe.name}</h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-6">{recipe.description}</p>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-gray-100">
            <div className="flex flex-col items-center gap-1">
              <Clock size={20} className="text-emerald-600" />
              <span className="text-xs text-gray-400 font-medium uppercase">Prep</span>
              <span className="font-semibold">{recipe.prepTime}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Clock size={20} className="text-emerald-600" />
              <span className="text-xs text-gray-400 font-medium uppercase">Cook</span>
              <span className="font-semibold">{recipe.cookTime}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Users size={20} className="text-emerald-600" />
              <span className="text-xs text-gray-400 font-medium uppercase">Servings</span>
              <span className="font-semibold">{recipe.servings}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Flame size={20} className="text-emerald-600" />
              <span className="text-xs text-gray-400 font-medium uppercase">Calories</span>
              <span className="font-semibold">{recipe.nutrition.calories}</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-[1fr_2fr] gap-12">
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
              Ingredients
            </h2>
            <ul className="space-y-3">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="flex flex-col pb-2 border-b border-gray-50">
                  <span className="font-medium text-gray-800">{ing.item}</span>
                  <span className="text-sm text-gray-500">{ing.amount}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
              Instructions
            </h2>
            <ol className="space-y-6">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">
                    {i + 1}
                  </span>
                  <p className="text-gray-700 leading-relaxed pt-1">{step}</p>
                </li>
              ))}
            </ol>

            <div className="mt-12 bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-gray-800 mb-4">Nutritional Info (per serving)</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-gray-900">{recipe.nutrition.protein}</div>
                  <div className="text-xs text-gray-400 uppercase font-medium">Protein</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{recipe.nutrition.carbs}</div>
                  <div className="text-xs text-gray-400 uppercase font-medium">Carbs</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{recipe.nutrition.fat}</div>
                  <div className="text-xs text-gray-400 uppercase font-medium">Fat</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default RecipeDisplay;
