
import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Upload, 
  Trash2, 
  Loader2, 
  Sparkles, 
  Image as ImageIcon, 
  Receipt,
  Search,
  CheckCircle2,
  Camera,
  Crown,
  Filter,
  History
} from 'lucide-react';
import { UploadType, Recipe, DietType } from '../types';
import { detectIngredients, generateRecipes } from '../services/geminiService';
import { getSubscriptionData, incrementScanCount } from '../services/subscriptionService';
import RecipeCard from './RecipeCard';
import PaywallModal from './PaywallModal';

interface SnapChefProps {
  onBack: () => void;
}

const SnapChef: React.FC<SnapChefProps> = ({ onBack }) => {
  const [images, setImages] = useState<string[]>([]);
  const [uploadType, setUploadType] = useState<UploadType>('ingredients');
  const [diet, setDiet] = useState<DietType>('none');
  const [isProcessing, setIsProcessing] = useState(false);
  const [stage, setStage] = useState<'upload' | 'results'>('upload');
  const [showPaywall, setShowPaywall] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [scansRemaining, setScansRemaining] = useState(3);
  
  const [detectedIngredients, setDetectedIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const data = getSubscriptionData();
    setIsPremium(data.isPremium);
    setScansRemaining(data.isPremium ? 999 : 3 - data.count);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => setImages(prev => [...prev, reader.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const handleDietSelection = (selectedDiet: DietType) => {
    if (!isPremium && selectedDiet !== 'none') {
      setShowPaywall(true);
      return;
    }
    setDiet(selectedDiet);
  };

  const handleProcess = async () => {
    if (images.length === 0) return;
    
    if (!incrementScanCount()) {
      setShowPaywall(true);
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      const found = await detectIngredients(images, uploadType);
      setDetectedIngredients(found);

      if (found.length === 0) {
        throw new Error("I couldn't identify any ingredients. Try taking a brighter, clearer photo!");
      }

      const generated = await generateRecipes(found, diet);
      if (generated.length === 0) {
        throw new Error("No recipes found for these items. Try adding more ingredients!");
      }
      setRecipes(generated);
      setStage('results');
      
      const data = getSubscriptionData();
      setScansRemaining(data.isPremium ? 999 : 3 - data.count);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setImages([]);
    setDetectedIngredients([]);
    setRecipes([]);
    setStage('upload');
  };

  // Fixed: Added the missing removeImage function to handle image deletion from the upload list.
  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 animate-in fade-in duration-1000">
      <PaywallModal isOpen={showPaywall} onClose={() => setShowPaywall(false)} />
      
      <header className="flex items-center justify-between mb-8 md:mb-12">
        <button onClick={onBack} className="flex items-center gap-2 text-white/80 hover:text-white transition-colors bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
          <ArrowLeft size={18} /> <span className="font-medium">Home</span>
        </button>
        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-md">SnapChef</h2>
          <p className="text-xs md:text-sm text-white/70 font-medium uppercase tracking-widest">
            {isPremium ? 'SnapChef Pro ✨' : `${scansRemaining} Free Scans Remaining`}
          </p>
        </div>
        <div className="flex items-center gap-2">
           {!isPremium ? (
             <button onClick={() => setShowPaywall(true)} className="bg-amber-400 text-amber-950 px-4 py-2 rounded-full text-xs font-black flex items-center gap-2 shadow-lg hover:bg-white transition-all active:scale-95">
               <Crown size={14} /> UPGRADE
             </button>
           ) : (
             <button className="bg-white/10 text-white p-2 rounded-full hover:bg-white/20 transition-all">
               <History size={18} />
             </button>
           )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className={`lg:col-span-5 space-y-6 ${stage === 'results' ? 'lg:sticky lg:top-8 self-start' : ''}`}>
          <div className="bg-white/95 backdrop-blur-xl p-6 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl border border-white/20">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800"><Camera size={20} className="text-orange-500" /> 1. Capture</h3>
            
            <div className="flex gap-2 mb-4">
              {(['ingredients', 'receipt'] as UploadType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setUploadType(type)}
                  className={`flex-1 py-3 px-4 rounded-2xl text-xs md:text-sm font-bold transition-all border ${
                    uploadType === type ? 'bg-orange-500 border-orange-500 text-white shadow-lg' : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    {type === 'ingredients' ? <ImageIcon size={16} /> : <Receipt size={16} />} {type.charAt(0).toUpperCase() + type.slice(1)}
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <button onClick={() => cameraInputRef.current?.click()} className="flex flex-col items-center justify-center p-6 border-2 border-orange-200 bg-orange-50/30 rounded-3xl hover:border-orange-500 hover:bg-orange-50/50 transition-all group">
                <input type="file" accept="image/*" capture="environment" className="hidden" ref={cameraInputRef} onChange={handleFileChange} />
                <Camera size={32} className="text-orange-500 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-slate-800">Camera</span>
              </button>
              <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center p-6 border-2 border-slate-200 bg-slate-50 rounded-3xl hover:border-orange-500 hover:bg-orange-50/50 transition-all group">
                <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                <Upload size={32} className="text-slate-400 mb-2 group-hover:scale-110 transition-all" />
                <span className="text-xs font-bold text-slate-800">Gallery</span>
              </button>
            </div>

            <div className="mb-6 p-4 bg-slate-50 rounded-3xl border border-slate-200 relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-2">
                  <Filter size={12} /> Diet Preference
                </h4>
                {!isPremium && <span className="text-[8px] font-black bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full flex items-center gap-1"><Crown size={8}/> PRO</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                {(['none', 'keto', 'vegan', 'halal', 'vegetarian', 'low-carb'] as DietType[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => handleDietSelection(d)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                      diet === d ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {d.toUpperCase()}
                  </button>
                ))}
              </div>
              {!isPremium && <div className="absolute inset-0 bg-white/10 backdrop-blur-[1px] pointer-events-none" />}
            </div>

            {images.length > 0 && (
              <div className="mb-6 grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-100 shadow-sm group">
                    <img src={img} className="w-full h-full object-cover" />
                    <button onClick={() => removeImage(idx)} className="absolute inset-0 flex items-center justify-center bg-rose-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleProcess}
              disabled={images.length === 0 || isProcessing}
              className={`w-full py-5 rounded-[1.5rem] font-black text-lg flex items-center justify-center gap-2 transition-all ${
                images.length > 0 && !isProcessing
                ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xl active:scale-[0.97]'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isProcessing ? <><Loader2 className="animate-spin" /> Cooking...</> : <><Sparkles size={20} /> Find Recipes</>}
            </button>
            {error && <p className="mt-4 text-sm text-rose-500 bg-rose-50 p-4 rounded-2xl border border-rose-100 font-medium">{error}</p>}
          </div>
        </div>

        <div className="lg:col-span-7">
          {stage === 'upload' ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white/10 backdrop-blur-md rounded-[3rem] border-2 border-dashed border-white/30">
              <div className="bg-white/20 p-8 rounded-full mb-6 text-white/40">
                <Camera size={64} />
              </div>
              <h4 className="text-2xl font-black text-white">Let's see what's in the pantry</h4>
              <p className="text-white/60 max-w-xs mx-auto mt-2 font-medium">Dietary restrictions? Pro members get 100% custom meal generation.</p>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-right-10 duration-700">
              {recipes.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SnapChef;
