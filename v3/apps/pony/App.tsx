
import React, { useState, useMemo } from 'react';
import { CHANTS } from './constants';
import { ChantContent } from './types';
import { ChantModal } from './components/ChantModal';

// Component to generate stars
const StarsBackground: React.FC = () => {
  const stars = useMemo(() => {
    return Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 2 + 1}px`,
      duration: `${Math.random() * 3 + 2}s`,
      delay: `${Math.random() * 5}s`,
      maxOpacity: Math.random() * 0.7 + 0.3,
    }));
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {stars.map((star) => (
        <div
          key={star.id}
          className="star"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            '--duration': star.duration,
            '--delay': star.delay,
            '--max-opacity': star.maxOpacity,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [selectedChant, setSelectedChant] = useState<ChantContent | null>(null);

  return (
    <div className="v3-horse-app">
      {/* Background Ambience */}
      <div className="v3-horse-wash fixed inset-0 z-0 pointer-events-none opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-900/20 rounded-full blur-[120px]" />
      </div>

      {/* Twinkling Stars Layer */}
      <StarsBackground />

      <header className="v3-horse-header">
        <h1 >
          คาถาอัศวินพาหนะ
        </h1>
        <p>เลือกบทสวดและนับรอบไปพร้อมกัน</p>
      </header>

      <main className="v3-horse-main">
        <section className="v3-horse-note">
           "เวลาสวดไม่ต้องเสียงดัง แต่ต้อง ชัด-ช้า-นิ่ง เพราะม้าเป็นพลังเร็ว ถ้าจิตไม่นิ่ง พลังจะไม่เกาะ"
        </section>

        <div className="v3-horse-choices">
          {CHANTS.map((chant) => (
            <button
              key={chant.id}
              onClick={() => setSelectedChant(chant)}
              className="v3-horse-choice"
            >
              {/* Subtle accent glow on hover */}
              <div 
                className="v3-horse-choice-wash"
                style={{ backgroundColor: chant.themeColor }}
              />

              {/* Horse Avatar with new Image */}
              <div className="v3-horse-image">
                <div 
                  className="absolute inset-0 opacity-10 blur-xl" 
                  style={{ backgroundColor: chant.themeColor }}
                />
                <img 
                  src={chant.iconUrl} 
                  alt={chant.title}
                  className="w-full h-full object-cover rounded-xl transform transition-transform group-hover:scale-110 duration-500"
                />
              </div>

              {/* Content */}
              <div className="v3-horse-description">
                <div className="flex items-center space-x-2 mb-1">
                  <span 
                    className="w-1.5 h-1.5 rounded-full" 
                    style={{ backgroundColor: chant.themeColor }} 
                  />
                  <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                    {chant.element}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors duration-300">
                  {chant.title}
                </h3>
                <p className="text-xs text-zinc-400 font-light mt-0.5">
                  {chant.subtitle}
                </p>
                
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {chant.power.slice(0, 2).map((p, i) => (
                    <span key={i} className="text-[9px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-zinc-500">
                      {p}
                    </span>
                  ))}
                  <span className="text-[9px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-zinc-500">
                    +{chant.power.length - 2}
                  </span>
                </div>
              </div>

              <div className="v3-horse-arrow">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
            </button>
          ))}
        </div>
      </main>

      <footer className="v3-horse-footer">
        <p>© ๒๕๖๘ พลังม้าพาหนะเทวา</p>
        <a href="/v3/" className="inline-flex min-h-[44px] items-center underline underline-offset-4">กลับหน้าแรก Meemon</a>
      </footer>

      {selectedChant && (
        <ChantModal 
          chant={selectedChant} 
          onClose={() => setSelectedChant(null)} 
        />
      )}
    </div>
  );
};

export default App;
