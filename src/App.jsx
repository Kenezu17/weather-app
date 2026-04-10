import { useState, useEffect } from "react";
import API_KEY from './api/api';
import themes from './components/themes';
import weather_type from "./components/weather_types";

const getTheme = (main) => themes[main] || themes.default;

const formatTime = (unix, offset) => {
  const d = new Date((unix + offset) * 1000);
  return d.toUTCString().slice(17, 22);
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-white/10 border border-white/15 rounded-2xl p-3 flex flex-col gap-1">
    <span className="text-white/50 text-xs uppercase tracking-widest font-medium flex items-center gap-1">
      {icon} {label}
    </span>
    <span className="text-white text-xl font-semibold">{value}</span>
  </div>
);

const carouselSlides = [
  { image: weather_type.Clear.image,        label: "Sunny",  icon: "☀️" },
  { image: weather_type.Clouds.image,       label: "Cloudy", icon: "☁️" },
  { image: weather_type.Rain.image,         label: "Rainy",  icon: "🌧️" },
  { image: weather_type.Thunderstorm.image, label: "Stormy", icon: "⛈️" },
];

export default function App() {
  const [city, setCity]             = useState("");
  const [weather, setWeather]       = useState(null);
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [theme, setTheme]           = useState(themes.default);
  const [background, setBackground] = useState(null);
  const [visible, setVisible]       = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  // Auto-cycle carousel only when no weather loaded
  useEffect(() => {
    if (background) return;
    const timer = setInterval(() => {
      setSlideIndex((i) => (i + 1) % carouselSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [background]);

  useEffect(() => {
    const main = weather?.weather?.[0]?.main;
    if (main) {
      setBackground(weather_type[main] || null);
    }
  }, [weather]);

  const fetchByCoords = async (lat, lon) => {
    setLoading(true);
    setError("");
    setVisible(false);
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!res.ok) throw new Error("Location not found.");
      const data = await res.json();
      setCity(data.name);
      setWeather(data);
      setTheme(getTheme(data.weather[0].main));
      setTimeout(() => setVisible(true), 50);
    } catch (err) {
      setWeather(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => fetchByCoords(coords.latitude, coords.longitude),
      () => setError("Unable to retrieve your location.")
    );
  };

  const getWeather = async () => {
    if (!city.trim()) return;
    setLoading(true);
    setError("");
    setVisible(false);
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      );
      if (!res.ok) throw new Error("City not found. Please try again.");
      const data = await res.json();
      setWeather(data);
      setTheme(getTheme(data.weather[0].main));
      setTimeout(() => setVisible(true), 50);
    } catch (err) {
      setWeather(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const bgImage = background?.image || carouselSlides[slideIndex].image;

  return (
    <div className="relative min-h-screen bg-gray-900 flex flex-col items-center justify-center px-4 py-12 overflow-hidden">

      {/* Blurred background — carousel or weather */}
      <div className="absolute inset-0 overflow-hidden">
  {carouselSlides.map((s, i) => (
    <div
      key={i}
      style={{ backgroundImage: `url(${s.image})` }}
      className={`absolute inset-0 bg-cover bg-center scale-110  brightness-40 transition-all duration-1000 ease-in-out ${
        i === slideIndex
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-4"
      }`}
    />
  ))}
  {background?.image && (
    <div
      style={{ backgroundImage: `url(${background.image})` }}
      className="absolute inset-0 bg-cover bg-center scale-110 blur-sm brightness-50 transition-all duration-1000"
    />
  )}
</div>

      {/* Carousel label pill — hidden after search */}
      {!weather && (
        <div className="absolute top-8 z-50 flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-xs rounded-full px-4 py-1.5">
          <span className="text-lg">{carouselSlides[slideIndex].icon}</span>
          <span className="text-white/80 text-xs font-medium uppercase tracking-widest">
            {carouselSlides[slideIndex].label}
          </span>
        </div>
      )}



      {/* Main content */}
      <div className="relative z-10 w-full flex flex-col items-center">

        <p className="text-white/60 text-xs font-medium uppercase tracking-[0.2em] mb-4">
          Weather
        </p>

        {/* Search bar */}
        <div className="flex items-center w-full max-w-sm bg-white/15 border border-white/25 rounded-full px-5 py-2 gap-3 backdrop-blur-md focus-within:border-white/50 focus-within:ring-2 focus-within:ring-white/10 transition-all">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && getWeather()}
            placeholder="Search city..."
            className="flex-1 bg-transparent outline-none text-white placeholder-white/40 text-sm font-medium"
          />
          <button
            onClick={getWeather}
            disabled={loading}
            className="bg-white/20 border border-white/25 rounded-full w-9 h-9 flex items-center justify-center text-white hover:bg-white/30 active:scale-90 transition-all disabled:opacity-40"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>
        </div>

        {/* Location button */}
        <button
          onClick={useMyLocation}
          disabled={loading}
          className="mt-3 flex items-center gap-2 text-white/60 text-xs hover:text-white/90 transition-colors disabled:opacity-40"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
          </svg>
          Use my current location
        </button>

        {error && (
          <p className="mt-4 text-red-200 text-xs bg-red-500/20 border border-red-400/20 rounded-full px-4 py-2">
            {error}
          </p>
        )}

        {loading && (
          <div className="flex gap-1.5 mt-8">
            {[0, 150, 300].map((delay) => (
              <div
                key={delay}
                className="w-2 h-2 rounded-full bg-white/60 animate-bounce"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        )}

        {weather && !loading && (
          <div
            className={`mt-8 w-full max-w-sm bg-white/10 border border-white/20 rounded-3xl p-6 backdrop-blur-xl transition-all duration-500 ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
            }`}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-white text-2xl font-semibold leading-tight">{weather.name}</h2>
                <p className="text-white/55 text-sm mt-0.5 capitalize">
                  {weather.weather[0].description}
                </p>
              </div>
              <span className="text-white/70 text-xs font-medium bg-white/15 border border-white/15 rounded-full px-3 py-1 mt-1">
                {weather.sys.country}
              </span>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-6xl leading-none">{theme.icon}</span>
              <span className="text-7xl font-light text-white leading-none">
                {Math.round(weather.main.temp)}
                <sup className="text-3xl align-super">°C</sup>
              </span>
            </div>

            <div className="h-px bg-white/15 mb-5" />

            <div className="grid grid-cols-2 gap-3">
              <StatCard icon="🌡️" label="Feels like" value={`${Math.round(weather.main.feels_like)}°C`} />
              <StatCard icon="💧" label="Humidity"   value={`${weather.main.humidity}%`} />
              <StatCard icon="💨" label="Wind"       value={`${weather.wind.speed} m/s`} />
              <StatCard icon="👁️" label="Visibility" value={weather.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : "N/A"} />
            </div>

            <div className="mt-3 flex justify-around bg-white/10 border border-white/15 rounded-2xl py-3">
              <div className="flex flex-col items-center gap-1">
                <span className="text-white/50 text-xs uppercase tracking-widest font-medium">🌅 Sunrise</span>
                <span className="text-white font-semibold">{formatTime(weather.sys.sunrise, weather.timezone)}</span>
              </div>
              <div className="w-px bg-white/15" />
              <div className="flex flex-col items-center gap-1">
                <span className="text-white/50 text-xs uppercase tracking-widest font-medium">🌇 Sunset</span>
                <span className="text-white font-semibold">{formatTime(weather.sys.sunset, weather.timezone)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}