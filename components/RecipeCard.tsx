
import React, { useState } from 'react';
import { 
  Globe, 
  Flame, 
  Info, 
  ListOrdered, 
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CookingPot,
  ShoppingBag,
  ChefHat
} from 'lucide-react';
import { Recipe, SpiceLevel } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'ingredients' | 'procedure'>('info');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(SpiceLevel.MEDIUM);
  const [isExpanded, setIsExpanded] = useState(false);

  const getInstructions = () => {
    switch (spiceLevel) {
      case SpiceLevel.MILD: return recipe.spiceLevelMild;
      case SpiceLevel.HOT: return recipe.spiceLevelHot;
      default: return recipe.spiceLevelMedium;
    }
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200 transition-all hover:shadow-2xl">
      <div className="p-8">
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-orange-200">
                {recipe.cuisineOrigin}
              </span>
              <span className="flex items-center gap-1 text-slate-400 text-xs font-medium">
                <Globe size={14} /> Global Flavor
              </span>
            </div>
            <h3 className="text-3xl font-black text-slate-900 leading-tight">{recipe.name}</h3>
          </div>
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400 ml-4"
          >
            {isExpanded ? <ChevronUp size={28} /> : <ChevronDown size={28} />}
          </button>
        </div>

        <div className="flex gap-6 mb-8 border-b border-slate-100">
          {[
            { id: 'info', label: 'Overview', icon: <Info size={16} /> },
            { id: 'ingredients', label: 'Ingredients', icon: <ShoppingBag size={16} /> },
            { id: 'procedure', label: 'Method', icon: <ChefHat size={16} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 text-sm font-black flex items-center gap-2 transition-all border-b-2 ${
                activeTab === tab.id 
                ? 'border-orange-500 text-orange-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="min-h-[200px]">
          {activeTab === 'info' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
              <div>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Plating & Finish</h4>
                <p className="text-slate-700 leading-relaxed text-lg font-medium italic">"{recipe.appearance}"</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Flavor Profile</h4>
                  <p className="text-sm text-slate-700 font-medium">{recipe.tasteProfile}</p>
                </div>
                <div className="p-5 bg-orange-50/30 rounded-2xl border border-orange-100/50">
                  <h4 className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">Cultural Origin</h4>
                  <p className="text-sm text-slate-700 font-medium">{recipe.cuisineDescription}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ingredients' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                <h4 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                  <ListOrdered size={20} className="text-orange-500" />
                  Pantry Checklist
                </h4>
                <ul className="space-y-3">
                  {recipe.fullIngredients.map((ing, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-700 group">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-400 group-hover:scale-150 transition-transform" />
                      <span className="font-medium">{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'procedure' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
              <div className="flex items-center justify-between p-3 bg-slate-900 rounded-2xl shadow-lg">
                <span className="text-[10px] font-black text-slate-400 px-3 uppercase tracking-widest">Adjust Heat:</span>
                <div className="flex gap-1">
                  {[SpiceLevel.MILD, SpiceLevel.MEDIUM, SpiceLevel.HOT].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setSpiceLevel(lvl)}
                      className={`px-4 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                        spiceLevel === lvl
                        ? 'bg-orange-500 text-white shadow-md'
                        : 'text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {lvl.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 p-1">
                <div className="bg-orange-500 p-4 rounded-2xl h-fit shadow-lg shadow-orange-500/20">
                  <CookingPot size={28} className="text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-slate-900 mb-4">Cooking Steps</h4>
                  <div className="text-slate-700 leading-relaxed font-medium whitespace-pre-wrap text-sm md:text-base">
                    {getInstructions()}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
          <div className="mt-8 pt-8 border-t border-slate-100">
            <div className="flex items-center gap-2 mb-4 text-rose-500">
              <AlertTriangle size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest">Items you might need to grab</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recipe.missingIngredients.map((item, idx) => (
                <span key={idx} className="px-3 py-1.5 bg-rose-50 text-rose-600 text-[11px] font-black rounded-xl border border-rose-100 shadow-sm">
                  + {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeCard;
