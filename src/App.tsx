import React, { useState, useEffect } from "react";
import { ShagaiSide, LifeCategory, FortuneResponse } from "./types";
import { ShagaiVisual } from "./components/ShagaiVisual";
import { Sparkles, HelpCircle, RefreshCw, Compass, Heart, Briefcase, Plane, Activity, Info, Landmark } from "lucide-react";

const SHAGAI_SIDES: ShagaiSide[] = ["mori", "khoni", "temee", "yamaa"];

export default function App() {
  const [shagais, setShagais] = useState<{ id: number; side: ShagaiSide; isRolling: boolean }[]>([
    { id: 1, side: "mori", isRolling: false },
    { id: 2, side: "khoni", isRolling: false },
    { id: 3, side: "temee", isRolling: false },
    { id: 4, side: "yamaa", isRolling: false },
  ]);
  const [selectedCategory, setSelectedCategory] = useState<LifeCategory>("general");
  const [question, setQuestion] = useState("");
  const [isCasting, setIsCasting] = useState(false);
  const [fortuneResult, setFortuneResult] = useState<FortuneResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<(FortuneResponse & { timestamp: string; questionUsed?: string })[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize from local storage if available
  useEffect(() => {
    const saved = localStorage.getItem("shagai_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const saveToHistory = (newResult: FortuneResponse, questionUsed?: string) => {
    const item = {
      ...newResult,
      timestamp: new Date().toLocaleTimeString("mn-MN", { hour: '2-digit', minute: '2-digit' }),
      questionUsed
    };
    const updated = [item, ...history].slice(0, 5);
    setHistory(updated);
    localStorage.setItem("shagai_history", JSON.stringify(updated));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Flip a single shagai manually (interactive touch/click)
  const handleShagaiClick = (index: number) => {
    if (isCasting || isLoading) return;
    
    setShagais(prev => {
      const copy = [...prev];
      const currentIndex = SHAGAI_SIDES.indexOf(copy[index].side);
      const nextIndex = (currentIndex + 1) % SHAGAI_SIDES.length;
      copy[index] = { ...copy[index], side: SHAGAI_SIDES[nextIndex] };
      return copy;
    });
    
    // Clear old result if they tweak the shagai manually to keep UI consistent
    setFortuneResult(null);
  };

  const castShagai = async () => {
    if (isCasting || isLoading) return;

    setIsCasting(true);
    setFortuneResult(null);

    // Dynamic roll interval animation
    let rollCount = 0;
    const maxRolls = 15;
    
    const interval = setInterval(() => {
      setShagais(prev =>
        prev.map(item => ({
          ...item,
          side: SHAGAI_SIDES[Math.floor(Math.random() * SHAGAI_SIDES.length)],
          isRolling: true,
        }))
      );
      rollCount++;

      if (rollCount >= maxRolls) {
        clearInterval(interval);
        
        // Finalize roll and call the API
        const finalRolls = shagais.map(() => SHAGAI_SIDES[Math.floor(Math.random() * SHAGAI_SIDES.length)]);
        
        setShagais(prev =>
          prev.map((item, idx) => ({
            ...item,
            side: finalRolls[idx],
            isRolling: false,
          }))
        );

        setIsCasting(false);
        fetchFortune(finalRolls);
      }
    }, 80);
  };

  const fetchFortune = async (rolls: ShagaiSide[]) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/fortune", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roll: rolls,
          category: selectedCategory,
          question: question.trim() ? question : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("API call failed");
      }

      const data: FortuneResponse = await response.json();
      setFortuneResult(data);
      saveToHistory(data, question.trim() ? question : undefined);
    } catch (error) {
      console.error(error);
      showToast("Тэнгэрийн холбоо тасалдлаа. Уламжлалт буултыг үзүүлэв.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetAll = () => {
    setShagais([
      { id: 1, side: "mori", isRolling: false },
      { id: 2, side: "khoni", isRolling: false },
      { id: 3, side: "temee", isRolling: false },
      { id: 4, side: "yamaa", isRolling: false },
    ]);
    setQuestion("");
    setFortuneResult(null);
  };

  // Helper to count sides for visual badges
  const getCounts = (rolls: ShagaiSide[]) => {
    return rolls.reduce((acc, side) => {
      acc[side] = (acc[side] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#fcfcfc] text-[#1a1a1a] font-sans antialiased">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#1a1a1a] text-[#fcfcfc] px-6 py-3 text-xs uppercase tracking-widest font-bold shadow-xl border border-[#333333] animate-fade-in">
          {toastMessage}
        </div>
      )}

      {/* Header / Navigation */}
      <nav className="flex justify-between items-center px-12 py-8 border-b border-[#eeeeee]">
        <div className="flex items-center gap-3">
          <Landmark className="w-5 h-5 text-[#1a1a1a]" />
          <div className="text-xl font-bold tracking-tighter">SHAGAI ORACLE</div>
        </div>
        <div className="flex items-center gap-10 text-xs font-semibold tracking-widest uppercase">
          <span className="text-[#999999]">УЛАМЖЛАЛТ МЭРГЭ</span>
          <button 
            onClick={() => setShowHistory(!showHistory)} 
            className="hover:opacity-50 transition-opacity flex items-center gap-2"
          >
            Түүх / History ({history.length})
          </button>
        </div>
      </nav>

      {/* Hero section with background art placeholder / styling */}
      <div className="relative w-full border-b border-[#eeeeee] bg-[#f9f9f9] overflow-hidden py-10 px-12">
        <div className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay pointer-events-none" style={{ backgroundImage: "url('/src/assets/images/mongolian_steppe_sunset_1782403558739.jpg')" }}></div>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999999] block mb-2">Нүүдэлчин ухаан ба Тэнгэр шүтлэг</span>
            <h1 className="text-4xl font-light tracking-tight leading-none mb-4">
              Таван хошуу малын <span className="italic font-serif">бэлгэдэл</span> ба шагайн мэргэ
            </h1>
            <p className="text-sm text-[#666666] leading-relaxed">
              Шагайн мэргэ бол монгол түмний эрт дээр үеэс уламжлагдаж ирсэн хувь заяагаа зөгнөх, тэнгэр дэлхийн дохиог сонсох гүн ухааны зан үйл юм. Шагай бүрийн буулт (Морь, Хонь, Тэмээ, Ямаа) өөрийн гэсэн гүн бэлгэдэл агуулдаг.
            </p>
          </div>
          <div className="flex gap-3">
            <a 
              href="#about-section" 
              className="px-6 py-3 border border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors"
            >
              Бэлгэдлийн тухай суралцах
            </a>
          </div>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-12 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Side: Controller and Shagai Interactive area (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          {/* Question & Category Input */}
          <div className="border border-[#eeeeee] bg-white p-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#999999] mb-6 flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#1a1a1a]" /> 1. Асуух чиглэл, зорилгоо сонгоно уу
            </h2>
            
            {/* Categories pills */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
              {(["general", "career", "love", "travel", "health"] as LifeCategory[]).map((cat) => {
                const labelMn = {
                  general: "Ерөнхий",
                  career: "Ажил үйлс",
                  love: "Хайр сэтгэл",
                  travel: "Аян зам",
                  health: "Эрүүл мэнд"
                }[cat];

                const labelEn = {
                  general: "General",
                  career: "Career",
                  love: "Love & Family",
                  travel: "Travel",
                  health: "Health"
                }[cat];

                const icon = {
                  general: <Compass className="w-3.5 h-3.5" />,
                  career: <Briefcase className="w-3.5 h-3.5" />,
                  love: <Heart className="w-3.5 h-3.5" />,
                  travel: <Plane className="w-3.5 h-3.5" />,
                  health: <Activity className="w-3.5 h-3.5" />
                }[cat];

                const isSelected = selectedCategory === cat;

                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex flex-col items-center justify-center py-3 px-2 border transition-all text-center ${
                      isSelected
                        ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                        : "border-[#eeeeee] bg-[#fdfdfd] hover:border-[#1a1a1a] text-[#555555]"
                    }`}
                  >
                    <div className="mb-1">{icon}</div>
                    <span className="text-[10px] font-bold uppercase tracking-wider block">{labelMn}</span>
                    <span className="text-[8px] opacity-60 font-medium tracking-wide block">{labelEn}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Question Text Area */}
            <div className="relative">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#777777] mb-2">
                Тодорхой асуулт асуух (Сонголттой) / Ask a Specific Question
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Мэргэн бууралд хандаж асуултаа энд бичнэ үү... (Жишээ нь: Миний эхлүүлж буй төсөл амжилттай болох уу?)"
                className="w-full min-h-[80px] p-4 border border-[#eeeeee] bg-[#fafafa] text-sm focus:outline-none focus:border-[#1a1a1a] transition-all resize-none text-[#1a1a1a]"
                maxLength={200}
              />
              <span className="absolute bottom-2 right-3 text-[9px] text-[#999999] font-mono">
                {question.length}/200
              </span>
            </div>
          </div>

          {/* Shagai Casting Interactive Board */}
          <div className="border border-[#eeeeee] bg-white p-8 flex flex-col items-center justify-center">
            <h2 className="w-full text-xs font-bold uppercase tracking-[0.2em] text-[#999999] mb-8 text-left flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#1a1a1a]" /> 2. Шагай орхих самбар
            </h2>

            {/* Simulated Table surface */}
            <div 
              className="relative w-full max-w-xl aspect-[2/1] rounded-lg border border-dashed border-[#dddddd] bg-[#faf8f5] flex items-center justify-around px-6 overflow-hidden mb-8 shadow-inner"
            >
              {/* Subtle visual lines */}
              <div className="absolute inset-0 bg-[radial-gradient(#e1d6c8_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none"></div>
              
              {shagais.map((shagai, index) => (
                <div
                  key={shagai.id}
                  onClick={() => handleShagaiClick(index)}
                  className={`cursor-pointer transform hover:scale-105 transition-all duration-150 ${
                    shagai.isRolling ? "animate-bounce" : ""
                  }`}
                  style={{
                    animationDuration: shagai.isRolling ? `${0.2 + index * 0.05}s` : "0s"
                  }}
                  title="Дарах буюу солих боломжтой"
                >
                  <ShagaiVisual
                    side={shagai.side}
                    size={90}
                    glow={!isCasting && fortuneResult !== null}
                    className="shadow-md transition-shadow"
                  />
                  <div className="text-center mt-2">
                    <span className="text-[9px] text-[#999999] font-mono uppercase tracking-wider block">
                      Ширээ {shagai.id}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 w-full">
              <button
                onClick={castShagai}
                disabled={isCasting || isLoading}
                className="flex-1 px-8 py-4 bg-[#1a1a1a] hover:bg-[#333333] text-white text-xs font-bold uppercase tracking-[0.2em] disabled:opacity-50 transition-all flex items-center justify-center gap-3 shadow-lg"
              >
                {isCasting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    ШАГАЙ БУУЖ БАЙНА...
                  </>
                ) : isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    МЭРГЭН СУРГААЛИЙГ БУУЛГАЖ БАЙНА...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    МЭРГЭЛЭХ / CAST SHAGAI
                  </>
                )}
              </button>
              
              <button
                onClick={resetAll}
                disabled={isCasting || isLoading}
                className="px-6 py-4 border border-[#dddddd] hover:border-[#1a1a1a] hover:bg-[#fafafa] text-[#555555] text-xs font-bold uppercase tracking-widest transition-all"
                title="Шинэчлэх"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-[10px] text-[#999999] mt-3 tracking-wide text-center">
              * Та шагайн дээр дарж гараар эргүүлэн хүссэн хувилбараа бэлдэж мэргэлүүлэх бас боломжтой.
            </p>
          </div>

          {/* History Sidebar/Card when toggled */}
          {showHistory && (
            <div className="border border-[#eeeeee] bg-white p-8 animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1a1a1a] flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" /> Сүүлийн буултууд / Cast History
                </h3>
                <button 
                  onClick={() => {
                    setHistory([]);
                    localStorage.removeItem("shagai_history");
                    showToast("Түүх устгагдлаа.");
                  }}
                  className="text-[9px] font-bold text-[#cc3333] uppercase tracking-widest hover:underline"
                >
                  Түүх устгах
                </button>
              </div>

              {history.length === 0 ? (
                <p className="text-xs text-[#999999] italic">Одоогоор түүх байхгүй байна.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {history.map((item, idx) => {
                    const counts = item.rollSummary;
                    return (
                      <div key={idx} className="border-b border-[#f0f0f0] pb-4 last:border-0 last:pb-0">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-bold text-[#1a1a1a]">
                            {item.titleMn}
                          </span>
                          <span className="text-[9px] font-mono text-[#999999]">
                            {item.timestamp}
                          </span>
                        </div>
                        {item.questionUsed && (
                          <p className="text-[11px] text-[#666666] italic mb-2">
                            Асуулт: "{item.questionUsed}"
                          </p>
                        )}
                        <div className="flex gap-2 text-[9px] font-mono bg-[#fafafa] p-2 inline-block">
                          <span>Морь: {counts.mori}</span>
                          <span>Хонь: {counts.khoni}</span>
                          <span>Тэмээ: {counts.temee}</span>
                          <span>Ямаа: {counts.yamaa}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Side: Oracle Result Board (5 cols) */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="border border-[#eeeeee] bg-white p-8 h-full flex flex-col justify-between min-h-[450px]">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#999999] mb-6 flex items-center gap-2">
                <Info className="w-4 h-4 text-[#1a1a1a]" /> 3. Буусан Мэргэний тайлал
              </h2>

              {!fortuneResult && !isLoading && !isCasting && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 rounded-full border border-dashed border-[#cccccc] flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-[#bbbbbb]" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#555555] mb-2">Шагайгаа орхиж мэргээ уншуулна уу</h3>
                  <p className="text-xs text-[#999999] max-w-xs leading-relaxed">
                    Дээрх асуух чиглэлээ сонгон "Мэргэлэх" товчийг дарж хувь заяагаа сонсоорой. Одоогоор тайлал хоосон байна.
                  </p>
                </div>
              )}

              {(isCasting || isLoading) && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-12 h-12 border-2 border-t-[#1a1a1a] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mb-4"></div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#1a1a1a] animate-pulse">
                    {isCasting ? "Ширээн дээр шагай эргэлдэж байна..." : "Ухаант мэргэн буурал өвгөн уншиж байна..."}
                  </h3>
                  <p className="text-[11px] text-[#999999] mt-2 max-w-xs leading-relaxed italic">
                    "Тэнгэр газар нэгдэж, таван хошуу малын хийморь багтах болтугай..."
                  </p>
                </div>
              )}

              {fortuneResult && !isLoading && !isCasting && (
                <div className="animate-fade-in">
                  {/* Result Title */}
                  <div className="mb-6 pb-6 border-b border-[#eeeeee]">
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-amber-600 block mb-1">
                      {fortuneResult.usingFallback ? "УЛАМЖЛАЛТ БЭЛГЭДЭЛТ БУУЛТ" : "ГҮН АГУУЛГАТ ХУВЬ ЗАЯА"}
                    </span>
                    <h3 className="text-lg font-bold tracking-tight text-[#1a1a1a] leading-snug">
                      {fortuneResult.titleMn}
                    </h3>
                    <h4 className="text-xs text-[#666666] font-medium tracking-wide mt-1 italic">
                      {fortuneResult.titleEn}
                    </h4>
                  </div>

                  {/* Combination summary badges */}
                  <div className="grid grid-cols-4 gap-2 mb-6">
                    <div className="bg-[#fafafa] p-2 text-center border border-[#eeeeee]">
                      <span className="text-[8px] font-bold text-[#999999] block">МОРЬ</span>
                      <span className="text-sm font-bold font-mono">{fortuneResult.rollSummary.mori}</span>
                    </div>
                    <div className="bg-[#fafafa] p-2 text-center border border-[#eeeeee]">
                      <span className="text-[8px] font-bold text-[#999999] block">ХОНЬ</span>
                      <span className="text-sm font-bold font-mono">{fortuneResult.rollSummary.khoni}</span>
                    </div>
                    <div className="bg-[#fafafa] p-2 text-center border border-[#eeeeee]">
                      <span className="text-[8px] font-bold text-[#999999] block">ТЭМЭЭ</span>
                      <span className="text-sm font-bold font-mono">{fortuneResult.rollSummary.temee}</span>
                    </div>
                    <div className="bg-[#fafafa] p-2 text-center border border-[#eeeeee]">
                      <span className="text-[8px] font-bold text-[#999999] block">ЯМАА</span>
                      <span className="text-sm font-bold font-mono">{fortuneResult.rollSummary.yamaa}</span>
                    </div>
                  </div>

                  {/* Render interpretation text elegantly with custom markdown-like rendering */}
                  <div className="text-xs text-[#444444] leading-relaxed space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {fortuneResult.interpretation.split("\n\n").map((para, pIdx) => {
                      if (para.startsWith("###")) {
                        return (
                          <h4 key={pIdx} className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1a1a1a] border-l-2 border-[#1a1a1a] pl-2 mt-4 mb-2">
                            {para.replace("###", "").trim()}
                          </h4>
                        );
                      }
                      if (para.startsWith(">")) {
                        return (
                          <blockquote key={pIdx} className="border-l-4 border-amber-500 pl-4 py-1 my-3 italic font-serif text-sm bg-amber-50/30 text-[#1a1a1a]">
                            {para.replace(">", "").trim()}
                          </blockquote>
                        );
                      }
                      if (para.startsWith("*") || para.startsWith("-")) {
                        return (
                          <div key={pIdx} className="pl-4 italic text-[#666666]">
                            {para}
                          </div>
                        );
                      }
                      return <p key={pIdx}>{para}</p>;
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom stamp */}
            {fortuneResult && (
              <div className="mt-8 pt-4 border-t border-[#eeeeee] flex justify-between items-center text-[9px] font-mono text-[#bbbbbb] uppercase">
                <span>Мэргэ тайлагдсан огноо</span>
                <span>{new Date().toLocaleDateString("mn-MN")}</span>
              </div>
            )}
          </div>
        </div>

      </main>

      {/* Educational Information Section on the Four Sides (Nomadic Wisdom Layout) */}
      <section id="about-section" className="grid grid-cols-1 md:grid-cols-4 border-t border-[#eeeeee] bg-white">
        
        <div className="p-10 border-r border-[#eeeeee] border-b md:border-b-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600 block mb-3">01 — МОРЬ / HORSE</span>
          <h3 className="text-lg font-semibold mb-2">Хийморь сүлд, Эрч хүч</h3>
          <p className="text-xs text-[#666666] leading-relaxed">
            Монгол хүний эрхэм унаа улаа, уралдах хурд, эртний хийморьлог ухаан. Морины буулт нь ялалт, өөдлөн дэвжих замнал, ажил үйлсийн амжилтыг зөгнөнө.
          </p>
          <span className="text-[9px] font-serif italic text-[#999999] block mt-2">The ultimate vital energy (Hiimori).</span>
        </div>

        <div className="p-10 border-r border-[#eeeeee] border-b md:border-b-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600 block mb-3">02 — ХОНЬ / SHEEP</span>
          <h3 className="text-lg font-semibold mb-2">Амгалан зан, Хишиг буян</h3>
          <p className="text-xs text-[#666666] leading-relaxed">
            Буянт сүргийн тэргүүн, элбэг хангалуун байдал, айл гэрийн амгалан дөлгөөн уур амьсгал. Хонины буулт нь эд баялаг ундрах, амар тайван байхын бэлгэдэл.
          </p>
          <span className="text-[9px] font-serif italic text-[#999999] block mt-2">Prosperity and domestic peace.</span>
        </div>

        <div className="p-10 border-r border-[#eeeeee] border-b md:border-b-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600 block mb-3">03 — ТЭМЭЭ / CAMEL</span>
          <h3 className="text-lg font-semibold mb-2">Хүлээц тэвчээр, Холын аян</h3>
          <p className="text-xs text-[#666666] leading-relaxed">
            Нүүдэлчдийн гол ачаа тээвэр, тэвчээрийн дээд, алсын зорилго. Тэмээний буулт нь тогтвортой өсөлт, урт хугацааны хөрөнгө оруулалт болон аян замыг заана.
          </p>
          <span className="text-[9px] font-serif italic text-[#999999] block mt-2">Patience, endurance, and safe travel.</span>
        </div>

        <div className="p-10">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600 block mb-3">04 — ЯМАА / GOAT</span>
          <h3 className="text-lg font-semibold mb-2">Сэргэлэн зан, Түргэн зан</h3>
          <p className="text-xs text-[#666666] leading-relaxed">
            Хурдан шаламгай сэргэлэн чанар, оргил өөд тэмүүлэх амбиц. Ямааны буулт нь түргэн өөрчлөлт, жижиг асуудалд сэрэмжтэй хандахыг анхааруулна.
          </p>
          <span className="text-[9px] font-serif italic text-[#999999] block mt-2">Wit, alertness, and quick moves.</span>
        </div>

      </section>

      {/* Footer */}
      <footer className="px-12 py-8 border-t border-[#eeeeee] flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-[#bbbbbb] bg-[#fafafa]">
        <div>© 2026 Shagai Oracle Simulator</div>
        <div className="flex gap-8">
          <span className="text-[#999999]">Монгол орны өв соёл уламжлал</span>
        </div>
        <div>Ulaanbaatar Time: {new Date().toLocaleTimeString("mn-MN", { hour: '2-digit', minute: '2-digit' })} ULN</div>
      </footer>
    </div>
  );
}
