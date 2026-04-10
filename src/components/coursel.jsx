import { useState, useEffect } from "react";
import sunny  from '../assets/weather/sunny.jpg';
import cloudy from '../assets/weather/cloudy.jpg';
import rainy  from '../assets/weather/rainy.jpg';
import stormy from '../assets/weather/stormy.jpg';

const slides = [
  {
    image: sunny,
    label: "Sunny",
    icon: "☀️",
    description: "Clear skies and sunshine",
    accent: "from-amber-400/30 to-orange-500/20",
  },
  {
    image: cloudy,
    label: "Cloudy",
    icon: "☁️",
    description: "Overcast with cloud cover",
    accent: "from-slate-400/30 to-blue-500/20",
  },
  {
    image: rainy,
    label: "Rainy",
    icon: "🌧️",
    description: "Rainfall and wet conditions",
    accent: "from-blue-400/30 to-cyan-500/20",
  },
  {
    image: stormy,
    label: "Stormy",
    icon: "⛈️",
    description: "Thunder, lightning and heavy rain",
    accent: "from-purple-500/30 to-gray-700/30",
  },
];

export default function LandingPage({ onEnter }) {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  // Auto-play every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      goTo((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (indexOrUpdater) => {
    if (animating) return;
    setAnimating(true);
    setCurrent(indexOrUpdater);
    setTimeout(() => setAnimating(false), 600);
  };

  const prev = () => goTo((current - 1 + slides.length) % slides.length);
  const next = () => goTo((current + 1) % slides.length);

  const slide = slides[current];

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center">

      {/* Background image with blur */}
      <div
        key={current}
        style={{ backgroundImage: `url(${slide.image})` }}
        className="absolute inset-0 bg-cover bg-center scale-110 blur-sm brightness-50 transition-all duration-700"
      />

      {/* Gradient accent overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.accent} transition-all duration-700`} />

      {/* Dark vignette overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">

        {/* App title */}
        <p className="text-white/50 text-xs uppercase tracking-[0.3em] font-medium mb-10">
          Weather App
        </p>

        {/* Big weather icon */}
        <div
          className={`text-8xl mb-6 transition-all duration-500 ${
            animating ? "opacity-0 scale-75" : "opacity-100 scale-100"
          }`}
        >
          {slide.icon}
        </div>

        {/* Weather label */}
        <h1
          className={`text-white text-5xl font-light tracking-tight mb-3 transition-all duration-500 ${
            animating ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
          }`}
        >
          {slide.label}
        </h1>

        {/* Description */}
        <p
          className={`text-white/60 text-sm mb-12 transition-all duration-500 delay-75 ${
            animating ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
          }`}
        >
          {slide.description}
        </p>

        {/* Enter button */}
        <button
          onClick={onEnter}
          className="bg-white/15 border border-white/30 backdrop-blur-md text-white text-sm font-medium px-8 py-3 rounded-full hover:bg-white/25 active:scale-95 transition-all"
        >
          Check Weather →
        </button>
      </div>

      {/* Prev / Next arrows */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M9 18l6-6-6-6"/>
        </svg>
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-10 z-10 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`rounded-full transition-all duration-300 ${
              i === current
                ? "bg-white w-6 h-2"
                : "bg-white/40 w-2 h-2 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}