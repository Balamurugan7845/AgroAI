"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { Farm, WeatherData } from "@/lib/types";
import {
  CloudSun,
  Droplets,
  Wind,
  Sun,
  AlertTriangle,
  MapPin,
  Calendar,
  CloudRain,
  Navigation,
  Loader2,
  CheckCircle2,
  Search,
} from "lucide-react";

const TN_DISTRICTS = [
  "Thanjavur", "Tiruvarur", "Nagapattinam", "Mayiladuthurai", "Cuddalore",
  "Madurai", "Coimbatore", "Erode", "Salem", "Tiruchirappalli", "Tirunelveli",
  "Dindigul", "Theni", "Dharmapuri", "Krishnagiri", "Pudukkottai",
  "Ramanathapuram", "Sivaganga", "Thoothukudi", "Virudhunagar", "Karur",
  "Namakkal", "Tiruppur", "Vellore", "Tiruvannamalai", "Villupuram",
  "Kanchipuram", "Chengalpattu", "Tiruvallur", "Chennai", "Nilgiris",
  "Tenkasi", "Ranipet", "Tirupathur", "Kallakurichi", "Ariyalur",
  "Perambalur", "Kanyakumari"
];

export default function WeatherPage() {
  const { t, language } = useI18n();

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState("Thanjavur");
  const [gpsCoordinates, setGpsCoordinates] = useState<{ lat: number; lon: number } | null>(null);
  const [trackingStatus, setTrackingStatus] = useState<string>("WeatherAPI Live (Tamil Nadu)");

  useEffect(() => {
    loadWeatherData();
  }, []);

  const loadWeatherData = async () => {
    setLoading(true);
    try {
      let farmsData: Farm[] = [];
      try {
        farmsData = await api.get<Farm[]>("/farms");
        setFarms(farmsData);
      } catch {
        // Guest user - not logged in
      }

      let queryParam = "?district=Thanjavur";
      if (farmsData && farmsData.length > 0) {
        setSelectedFarm(farmsData[0]);
        if (farmsData[0].district) {
          setSelectedDistrict(farmsData[0].district);
          queryParam = `?district=${encodeURIComponent(farmsData[0].district)}`;
        } else {
          queryParam = `?farm_id=${farmsData[0].id}`;
        }
      }

      const data = await api.get<WeatherData>(`/weather/current${queryParam}`);
      setWeather(data);
      setTrackingStatus("WeatherAPI Real-Time");
    } catch (err) {
      console.error("Failed to load initial weather", err);
    } finally {
      setLoading(false);
    }
  };

  // Browser GPS Geolocation Tracking
  const trackMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsCoordinates({ lat: latitude, lon: longitude });
        setTrackingStatus(`GPS Device Location (${latitude.toFixed(3)}°, ${longitude.toFixed(3)}°)`);
        try {
          const data = await api.get<WeatherData>(`/weather/current?lat=${latitude}&lon=${longitude}`);
          setWeather(data);
        } catch (err) {
          console.error("Failed to fetch weather for GPS coordinates", err);
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        console.warn("Geolocation permission error or timeout:", error);
        setLocating(false);
        alert("Could not access device location. Please enable location permissions or select your district manually.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleDistrictChange = async (district: string) => {
    setSelectedDistrict(district);
    setGpsCoordinates(null);
    setLoading(true);
    setTrackingStatus(`District Tracked: ${district}`);
    try {
      const data = await api.get<WeatherData>(`/weather/current?district=${encodeURIComponent(district)}`);
      setWeather(data);
    } catch (err) {
      console.error("Failed to fetch weather for district", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFarm = async (farm: Farm) => {
    setSelectedFarm(farm);
    setGpsCoordinates(null);
    setLoading(true);
    setTrackingStatus(`Registered Farm: ${farm.name}`);
    try {
      const data = await api.get<WeatherData>(`/weather/current?farm_id=${farm.id}`);
      setWeather(data);
    } catch (err) {
      console.error("Failed to fetch weather for farm", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout requireAuth={false}>
      <div className="space-y-6">
        {/* Page Header & Location Tracking Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{t.weather}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1.5 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>IMD & WeatherAPI Live Agromet</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                Freshness: Real-time (6h sync)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
              Precision agrometeorological tracking via India Meteorological Department (IMD) bulletins, WeatherAPI surface telemetry, FAO-56 Penman-Monteith Evapotranspiration ($ET_0$), and district advisory alerts.
            </p>
          </div>

          {/* Action Bar: GPS Location Tracker & District Selector */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={trackMyLocation}
              disabled={locating}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-2 transition-all disabled:opacity-50"
              title="Track live weather from your browser's current GPS location"
            >
              {locating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Tracking Location...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{gpsCoordinates ? "GPS Tracked" : "Track My Location"}</span>
                </>
              )}
            </button>

            {/* District Dropdown Selector */}
            <div className="relative">
              <select
                value={selectedDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="px-3 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-xs focus:ring-2 focus:ring-emerald-500"
              >
                {TN_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist} District
                  </option>
                ))}
              </select>
            </div>

            {/* Farm Selector if User has Registered Farms */}
            {farms.length > 0 && (
              <select
                value={selectedFarm?.id || ""}
                onChange={(e) => {
                  const f = farms.find((farm) => farm.id === parseInt(e.target.value));
                  if (f) handleSelectFarm(f);
                }}
                className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-xs"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    Farm: {f.name} ({f.district})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Current Weather Card */}
        <div className="premium-card p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#0B1F17] via-[#11281E] to-[#173629] text-[#F8FAF5] border border-[#16A34A]/40 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#16A34A]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D9F99D] font-semibold mb-1.5">
                <MapPin className="w-4 h-4 text-[#D9F99D]" />
                <span className="text-sm font-bold tracking-tight">{weather?.location || `${selectedDistrict}, Tamil Nadu`}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white border border-white/15 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  {trackingStatus}
                </span>
                {weather?.coordinates && (
                  <span className="text-[10px] text-slate-300 font-mono">
                    [{weather.coordinates.latitude?.toFixed(3)}°N, {weather.coordinates.longitude?.toFixed(3)}°E]
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-4 mt-2">
                <span className="text-5xl sm:text-6xl font-black tracking-tight text-white">
                  {weather ? `${Math.round(weather.current.temperature_c)}°C` : "28°C"}
                </span>
                <div className="space-y-0.5">
                  <span className="text-sm sm:text-base text-[#D9F99D] font-bold block">
                    {(weather?.current as any)?.condition_text || "Partly Cloudy"}
                  </span>
                  <span className="text-xs text-slate-300 font-medium block">
                    {(weather?.current as any)?.weather_condition_ta || "பகுதி மேகமூட்டம்"}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-4 lg:pt-0 border-t lg:border-t-0 border-white/10">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-[10px] font-bold uppercase text-[#D9F99D]/80 block mb-0.5 flex items-center gap-1">
                  <Droplets className="w-3 h-3 text-[#D9F99D]" /> Humidity
                </span>
                <span className="text-lg font-extrabold text-white">{weather?.current.humidity_pct || 75}%</span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-[10px] font-bold uppercase text-[#D9F99D]/80 block mb-0.5 flex items-center gap-1">
                  <Wind className="w-3 h-3 text-[#D9F99D]" /> Wind Velocity
                </span>
                <span className="text-lg font-extrabold text-white">{weather?.current.wind_speed_kmh || 12} km/h</span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-[10px] font-bold uppercase text-[#0EA5E9] block mb-0.5 flex items-center gap-1">
                  <CloudRain className="w-3 h-3 text-[#38BDF8]" /> 7-Day Rain
                </span>
                <span className="text-lg font-extrabold text-[#38BDF8]">
                  {weather?.summary_7d.total_rainfall_forecast_mm || 0.0} mm
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-[10px] font-bold uppercase text-[#D9F99D] block mb-0.5 flex items-center gap-1">
                  <Sun className="w-3 h-3 text-[#D9F99D]" /> Daily $ET_0$
                </span>
                <span className="text-lg font-extrabold text-[#D9F99D]">
                  {weather?.summary_7d.average_daily_et0_mm || 4.2} mm/d
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Agricultural Weather Alerts */}
        {weather && weather.agricultural_alerts && weather.agricultural_alerts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>{t.agriculturalAlerts}</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {weather.agricultural_alerts.map((alert, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border shadow-xs ${
                    alert.severity === "high"
                      ? "bg-red-50/70 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-950 dark:text-red-200"
                      : "bg-amber-50/70 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {language === "ta" ? alert.tamil_title : alert.title}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        alert.severity === "high"
                          ? "bg-red-200 dark:bg-red-900 text-red-900 dark:text-red-100"
                          : "bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100"
                      }`}
                    >
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                    {language === "ta" ? alert.tamil_message : alert.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7-Day Forecast Cards */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>7-Day Agricultural Meteorological Forecast (WeatherAPI)</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {weather?.daily_forecast?.map((day, idx) => (
              <div
                key={idx}
                className="premium-card p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center shadow-xs flex flex-col justify-between hover:border-emerald-400 dark:hover:border-emerald-600 transition-all"
              >
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{day.date}</span>
                  <div className="my-2 flex justify-center text-emerald-600">
                    {day.precipitation_mm > 5 ? (
                      <CloudRain className="w-7 h-7 text-sky-500 animate-bounce" />
                    ) : (
                      <Sun className="w-7 h-7 text-amber-500 hover:rotate-45 transition-transform" />
                    )}
                  </div>
                  <div className="text-sm font-black text-slate-900 dark:text-slate-100">
                    {Math.round(day.temp_max)}° / {Math.round(day.temp_min)}°C
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate block mt-0.5">
                    {(day as any).condition_text || "Clear Sky"}
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Rain:</span>
                    <span className="font-semibold text-sky-700 dark:text-sky-400">{day.precipitation_mm} mm</span>
                  </div>
                  <div className="flex justify-between">
                    <span>$ET_0$:</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">{day.et0_mm} mm</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Wind:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{day.wind_speed_max_kmh} km/h</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
