
import React, { useState, useEffect, useCallback } from 'react';
import { 
  UtensilsCrossed, 
  Trash2, 
  Plus, 
  ChefHat, 
  Sparkles, 
  Refrigerator, 
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Ingredient, MealType, DietaryRequirement, Preferences, Recipe } from './types';
import { subscribeToPantry, addIngredient, deleteIngredient } from './firebase';
import { detectIngredientsFromImage, generateRecipe } from './geminiService';
import CameraCapture from './components/CameraCapture';
import PreferenceSelector from './components/PreferenceSelector';
import RecipeDisplay from './components/RecipeDisplay';

const App: React.FC = () => {
  const [pantry, setPantry] = useState<Ingredient[]>([]);
  // Use explicit generic type for Set to avoid inference issues
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set<string>());
  const [preferences, setPreferences] = useState<Preferences>({
    mealType: MealType.DINNER,
    dietaryRequirement: DietaryRequirement.NONE
  });
  const [manualInput, setManualInput] = useState('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Subscribe to Firestore updates
  useEffect(() => {
    const unsubscribe = subscribeToPantry((ingredients) => {
      setPantry(ingredients);
    });
    return () => unsubscribe();
  }, []);

  const handleManualAdd = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!manualInput.trim()) return;
    await addIngredient(manualInput.trim());
    setManualInput('');
  };

  const handleImageCaptured = async (base64: string) => {
    setIsProcessingImage(true);
    setError(null);
    try {
      const detected = await detectIngredientsFromImage(base64);
      if (detected && detected.length > 0) {
        for (const name of detected) {
          await addIngredient(name);
        }
      } else {
        setError("Could not detect any ingredients. Try taking a clearer photo.");
      }
    } catch (err) {
      // Handle the 'unknown' error type from catch block
      const errorMessage = err instanceof Error ? err.message : "Failed to process image. Please try again.";
      setError(errorMessage);
    } finally {
      setIsProcessingImage(false);
    }
  };

  const toggleSelection = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleGenerateRecipe = async () => {
    if (selectedIds.size === 0) {
      setError("Please select at least one ingredient to start cooking!");
      return;
    }
    setIsGeneratingRecipe(true);
    setError(null);
    try {
      const selectedNames = pantry
        .filter(i => selectedIds.has(i.id))
        .map(i => i.name);
      
      const recipe = await generateRecipe(selectedNames, preferences);
      if (recipe) {
        setActiveRecipe(recipe);
      } else {
        setError("Could not generate a recipe. Try selecting different ingredients.");
      }
    } catch (err) {
      // Handle the 'unknown' error type from catch block
      const errorMessage = err instanceof Error ? err.message : "AI generation failed. Please try again.";
      setError(errorMessage);
    } finally {
      setIsGeneratingRecipe(false);
    }
  };

  const deleteSelected = async () => {
    // Convert Set to Array and explicitly type it to ensure 'id' is inferred as string
    const ids: string[] = Array.from(selectedIds);
    for (const id of ids) {
      await deleteIngredient(id);
    }
    // Explicitly initialize new Set with type string
    setSelectedIds(new Set<string>());
  };

  return (
    <div className="min-h-screen pb-24 bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-2 rounded-lg">
              <ChefHat className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">FlavorGenie</h1>
          </div>
          <button 
            className="p-2 text-gray-400 hover:text-gray-600 transition"
            title="Your Fridge"
          >
            <Refrigerator size={24} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Error Messaging */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">
              <Trash2 size={16} />
            </button>
          </div>
        )}

        {/* Step 1: Input Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Search className="text-emerald-600" size={20} />
              1. Add Your Ingredients
            </h2>
            {pantry.length > 0 && (
              <p className="text-xs text-gray-400 font-medium">{pantry.length} items in pantry</p>
            )}
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
            <CameraCapture onCapture={handleImageCaptured} isProcessing={isProcessingImage} />
            
            <div className="relative flex items-center">
              <div className="flex-grow border-t border-gray-100"></div>
              <span className="flex-shrink mx-4 text-gray-300 text-xs font-bold uppercase">or add manually</span>
              <div className="flex-grow border-t border-gray-100"></div>
            </div>

            <form onSubmit={handleManualAdd} className="flex gap-2">
              <input 
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="e.g. Avocado, Spinach, Eggs..."
                className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500 transition outline-none"
              />
              <button 
                type="submit"
                className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition shadow-sm"
              >
                <Plus size={24} />
              </button>
            </form>
          </div>
        </section>

        {/* Step 2: Selection Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <CheckCircle2 className="text-emerald-600" size={20} />
              2. Select from Pantry
            </h2>
            {selectedIds.size > 0 && (
              <button 
                onClick={deleteSelected}
                className="text-red-500 hover:text-red-600 text-xs font-bold uppercase flex items-center gap-1"
              >
                <Trash2 size={14} /> Clear Selected
              </button>
            )}
          </div>

          {pantry.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center">
              <UtensilsCrossed size={48} className="mx-auto text-gray-200 mb-4" />
              <p className="text-gray-400 font-medium">Your pantry is empty.<br/>Add items to see them here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {pantry.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleSelection(item.id)}
                  className={`relative p-4 rounded-xl text-left transition border-2 group ${
                    selectedIds.has(item.id)
                      ? 'bg-emerald-50 border-emerald-600 shadow-sm'
                      : 'bg-white border-transparent hover:border-emerald-200 shadow-sm'
                  }`}
                >
                  <span className={`block text-sm font-semibold truncate ${
                    selectedIds.has(item.id) ? 'text-emerald-900' : 'text-gray-700'
                  }`}>
                    {item.name}
                  </span>
                  <div className={`absolute top-2 right-2 w-4 h-4 rounded-full border-2 flex items-center justify-center transition ${
                    selectedIds.has(item.id) 
                      ? 'bg-emerald-600 border-emerald-600' 
                      : 'bg-white border-gray-200 group-hover:border-emerald-300'
                  }`}>
                    {selectedIds.has(item.id) && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Step 3: Preferences */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Sparkles className="text-emerald-600" size={20} />
            3. Cooking Preferences
          </h2>
          <PreferenceSelector 
            preferences={preferences} 
            onChange={setPreferences} 
          />
        </section>
      </main>

      {/* Floating CTA */}
      <div className="fixed bottom-0 inset-x-0 p-6 bg-gradient-to-t from-gray-50 via-gray-50/80 to-transparent z-20">
        <div className="max-w-md mx-auto">
          <button
            disabled={isGeneratingRecipe || selectedIds.size === 0}
            onClick={handleGenerateRecipe}
            className="w-full flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold py-4 px-8 rounded-2xl shadow-xl transition-all active:scale-95 disabled:shadow-none"
          >
            {isGeneratingRecipe ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Whipping up ideas...</span>
              </>
            ) : (
              <>
                <ChefHat size={24} />
                <span>Get AI Recipe {selectedIds.size > 0 && `(${selectedIds.size} items)`}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Recipe Modal */}
      {activeRecipe && (
        <RecipeDisplay 
          recipe={activeRecipe} 
          onClose={() => setActiveRecipe(null)} 
        />
      )}
    </div>
  );
};

export default App;
