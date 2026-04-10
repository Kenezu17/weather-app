import { useState } from "react";

const API_KEY = "3636b9fdc803eb17ac1ce0d576fd2a73";

const themes = {
  Clear:       { from: "from-blue-500",  via: "via-sky-400",  to: "to-cyan-300",  icon: "☀️" },
  Clouds:      { from: "from-slate-600", via: "via-slate-500", to: "to-slate-400", icon: "☁️" },
  Rain:        { from: "from-slate-800", via: "via-slate-700", to: "to-blue-900",  icon: "🌧️" },
  Drizzle:     { from: "from-slate-700", via: "via-slate-600", to: "to-sky-800",   icon: "🌦️" },
  Thunderstorm:{ from: "from-gray-900",  via: "via-slate-800", to: "to-indigo-900",icon: "⛈️" },
  Snow:        { from: "from-sky-200",   via: "via-blue-100",  to: "to-white",     icon: "❄️" },
  Mist:        { from: "from-gray-500",  via: "via-gray-400",  to: "to-gray-300",  icon: "🌫️" },
  default:     { from: "from-blue-800",  via: "via-blue-600",  to: "to-sky-500",   icon: "🌡️" },
};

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

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(themes.default);
  const [visible, setVisible] = useState(false);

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

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.from} ${theme.via} ${theme.to} transition-all duration-1000 flex flex-col items-center justify-center px-4 py-12`}>

      <p className="text-white/60 text-xs font-medium uppercase tracking-[0.2em] mb-8">
        Weather
      </p>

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
  );
}