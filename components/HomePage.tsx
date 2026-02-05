
import React from 'react';
import { ChefHat, ArrowRight, Camera, Utensils } from 'lucide-react';

interface HomePageProps {
  onStart: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ onStart }) => {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 to-rose-50 px-6">
      {/* Signature Stamp */}
      <div 
        className="absolute top-6 left-6 z-50 text-[10px] md:text-[12px] text-slate-400/40 pointer-events-none select-none tracking-tighter"
        style={{ fontFamily: 'cursive' }}
      >
        JORDANBEUKES
      </div>

      {/* Decorative Background Elements */}
      <div className="absolute top-20 left-10 text-orange-200/40 -rotate-12">
        <Utensils size={120} />
      </div>
      <div className="absolute bottom-20 right-10 text-rose-200/40 rotate-12">
        <ChefHat size={160} />
      </div>

      <div className="relative z-10 text-center max-w-2xl">
        <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-6 tracking-tight drop-shadow-sm">
          Snap<span className="text-orange-500">Chef</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-12 font-medium">
          Turn your kitchen clutter into gourmet gold. Snap a photo of your ingredients or receipt, and let AI reveal your next culinary masterpiece.
        </p>

        <button
          onClick={onStart}
          className="group relative flex items-center justify-center w-24 h-24 md:w-32 md:h-32 rounded-full bg-orange-500 text-white shadow-2xl hover:bg-orange-600 transition-all active:scale-95 duration-300 mx-auto"
        >
          <div className="absolute inset-0 rounded-full bg-orange-500/20 animate-ping group-hover:animate-none"></div>
          <ChefHat size={48} className="md:size-64 group-hover:scale-110 transition-transform" />
          <div className="absolute -bottom-8 opacity-0 group-hover:opacity-100 group-hover:-bottom-12 transition-all flex items-center gap-2 text-orange-600 font-bold whitespace-nowrap">
            Start Cooking <ArrowRight size={20} />
          </div>
        </button>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <FeatureCard 
            icon={<Camera className="text-orange-500" />}
            title="Snap"
            desc="Take a picture of what's in your fridge or your latest grocery receipt."
          />
          <FeatureCard 
            icon={<Utensils className="text-orange-500" />}
            title="Detect"
            desc="Our AI identifies every ingredient instantly with computer vision."
          />
          <FeatureCard 
            icon={<ChefHat className="text-orange-500" />}
            title="Create"
            desc="Get 3-5 personalized recipes tailored to what you already have."
          />
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="p-4 rounded-2xl bg-white/50 border border-white/20 shadow-sm">
    <div className="mb-2">{icon}</div>
    <h3 className="font-bold text-slate-900">{title}</h3>
    <p className="text-sm text-slate-500">{desc}</p>
  </div>
);

export default HomePage;
