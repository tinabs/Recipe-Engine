
import React from 'react';
import { MealType, DietaryRequirement, Preferences } from '../types';
import { Utensils, Leaf, Heart, Wind, Clock } from 'lucide-react';

interface PreferenceSelectorProps {
  preferences: Preferences;
  onChange: (prefs: Preferences) => void;
}

const PreferenceSelector: React.FC<PreferenceSelectorProps> = ({ preferences, onChange }) => {
  const mealTypes = Object.values(MealType);
  const dietaryRequirements = Object.values(DietaryRequirement);

  const getMealIcon = (type: MealType) => {
    switch(type) {
      case MealType.BREAKFAST: return <Clock size={16} />;
      case MealType.LUNCH: return <Utensils size={16} />;
      case MealType.DINNER: return <Utensils size={16} />;
      case MealType.SNACK: return <Heart size={16} />;
      default: return <Utensils size={16} />;
    }
  };

  return (
    <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Meal Type</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {mealTypes.map((type) => (
            <button
              key={type}
              onClick={() => onChange({ ...preferences, mealType: type })}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition ${
                preferences.mealType === type
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {getMealIcon(type)}
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Dietary Requirements</h3>
        <div className="flex flex-wrap gap-2">
          {dietaryRequirements.map((req) => (
            <button
              key={req}
              onClick={() => onChange({ ...preferences, dietaryRequirement: req })}
              className={`flex items-center gap-2 py-2 px-4 rounded-full text-sm font-medium transition ${
                preferences.dietaryRequirement === req
                  ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-600'
                  : 'bg-gray-50 text-gray-600 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              {req === DietaryRequirement.VEGAN || req === DietaryRequirement.VEGETARIAN ? <Leaf size={14} /> : null}
              {req}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PreferenceSelector;
