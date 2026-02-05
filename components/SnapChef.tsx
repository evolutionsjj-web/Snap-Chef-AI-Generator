
import React, { useState, useRef } from 'react';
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
  Camera
} from 'lucide-react';
import { UploadType, Recipe } from '../types';
import { detectIngredients, generateRecipes } from '../services/geminiService';
import RecipeCard from './RecipeCard';

interface SnapChefProps {
  onBack: () => void;
}

const SnapChef: React.FC<SnapChefProps> = ({ onBack }) => {
  const [images, setImages] = useState<string[]>([]);
  const [uploadType, setUploadType] = useState<UploadType>('ingredients');
  const [isProcessing, setIsProcessing] = useState(false);
  const [stage, setStage] = useState<'upload' | 'results'>('upload');
  
  const [detectedIngredients, setDetectedIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleProcess = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);
    setError(null);
    
    try {
      // Step 1: Detect Ingredients via Gemini (State-of-the-art Vision OCR/Object Detection)
      const found = await detectIngredients(images, uploadType);
      setDetectedIngredients(found);

      if (found.length === 0) {
        throw new Error("I couldn't identify any ingredients. Try taking a brighter, clearer photo!");
      }

      // Step 2: Generate Recipes
      const generated = await generateRecipes(found);
      if (generated.length === 0) {
        throw new Error("No recipes found for these items. Try adding more ingredients!");
      }
      setRecipes(generated);
      
      setStage('results');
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 animate-in fade-in duration-1000">
      <header className="flex items-center justify-between mb-8 md:mb-12">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-white/80 hover:text-white transition-colors bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm"
        >
          <ArrowLeft size={18} />
          <span className="font-medium">Home</span>
        </button>
        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-md">SnapChef</h2>
          <p className="text-xs md:text-sm text-white/70 font-medium">
            {stage === 'upload' ? 'Scan your pantry or receipt' : 'Your Masterpieces'}
          </p>
        </div>
        <div className="w-16 md:w-24"></div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Panel */}
        <div className={`lg:col-span-5 space-y-6 ${stage === 'results' ? 'lg:sticky lg:top-8 self-start' : ''}`}>
          <div className="bg-white/95 backdrop-blur-xl p-6 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl border border-white/20">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
              <Camera size={20} className="text-orange-500" />
              1. Capture or Upload
            </h3>
            
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setUploadType('ingredients')}
                className={`flex-1 py-3 px-4 rounded-2xl text-xs md:text-sm font-bold transition-all border ${
                  uploadType === 'ingredients' 
                  ? 'bg-orange-500 border-orange-500 text-white shadow-lg' 
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <ImageIcon size={16} /> Ingredients
                </div>
              </button>
              <button
                onClick={() => setUploadType('receipt')}
                className={`flex-1 py-3 px-4 rounded-2xl text-xs md:text-sm font-bold transition-all border ${
                  uploadType === 'receipt' 
                  ? 'bg-orange-500 border-orange-500 text-white shadow-lg' 
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Receipt size={16} /> Receipt
                </div>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <button 
                onClick={() => cameraInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-6 border-2 border-orange-200 bg-orange-50/30 rounded-3xl hover:border-orange-500 hover:bg-orange-50/50 transition-all group"
              >
                <input 
                  type="file" 
                  accept="image/*" 
                  capture="environment" 
                  className="hidden" 
                  ref={cameraInputRef}
                  onChange={handleFileChange}
                />
                <Camera size={32} className="text-orange-500 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-slate-800">Camera</span>
              </button>
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-6 border-2 border-slate-200 bg-slate-50 rounded-3xl hover:border-orange-500 hover:bg-orange-50/50 transition-all group"
              >
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />
                <Upload size={32} className="text-slate-400 mb-2 group-hover:scale-110 group-hover:text-orange-500 transition-all" />
                <span className="text-xs font-bold text-slate-800">Gallery</span>
              </button>
            </div>

            {images.length > 0 && (
              <div className="mb-6">
                <p className="text-[10px] font-black uppercase text-slate-400 mb-2 px-1">Selected Photos ({images.length})</p>
                <div className="grid grid-cols-4 gap-2">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-slate-100 shadow-sm">
                      <img src={img} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => removeImage(idx)}
                        className="absolute inset-0 flex items-center justify-center bg-rose-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleProcess}
              disabled={images.length === 0 || isProcessing}
              className={`w-full py-5 rounded-[1.5rem] font-black text-lg flex items-center justify-center gap-2 transition-all ${
                images.length > 0 && !isProcessing
                ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xl hover:shadow-orange-500/25 active:scale-[0.97]'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="animate-spin" />
                  Analyzing Items...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Find Recipes
                </>
              )}
            </button>
            
            {error && (
              <p className="mt-4 text-sm text-rose-500 bg-rose-50 p-4 rounded-2xl border border-rose-100 font-medium">
                {error}
              </p>
            )}
          </div>

          {stage === 'results' && (
            <div className="bg-white/95 backdrop-blur-xl p-6 rounded-[2.5rem] shadow-2xl border border-white/20 animate-in slide-in-from-left-4 duration-500">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                <Search size={20} className="text-orange-500" />
                Ingredients Detected
              </h3>
              <div className="flex flex-wrap gap-2">
                {detectedIngredients.map((item, idx) => (
                  <span key={idx} className="flex items-center gap-1.5 px-4 py-2 bg-orange-50 text-orange-700 text-sm font-bold rounded-full border border-orange-100">
                    <CheckCircle2 size={14} className="text-orange-500" />
                    {item}
                  </span>
                ))}
              </div>
              <button 
                onClick={handleReset}
                className="mt-8 w-full py-2 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
              >
                Start New Scan
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Results Panel */}
        <div className="lg:col-span-7 space-y-8">
          {stage === 'upload' ? (
            <div className="h-full min-h-[400px] md:min-h-[500px] flex flex-col items-center justify-center text-center p-8 bg-white/10 backdrop-blur-md rounded-[2.5rem] md:rounded-[3rem] border-2 border-dashed border-white/30">
              <div className="bg-white/20 p-8 rounded-full mb-6">
                <UtensilsIcon size={64} className="text-white/40" />
              </div>
              <h4 className="text-2xl font-black text-white">Your virtual chef is ready</h4>
              <p className="text-white/60 max-w-xs mx-auto mt-2 font-medium">
                Take a photo of your fridge or your latest grocery receipt to unlock personalized recipes.
              </p>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-right-10 duration-700">
              {recipes.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const UtensilsIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
    <path d="M7 2v20" />
    <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
  </svg>
);

export default SnapChef;
