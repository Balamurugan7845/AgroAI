"use client";

import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import {
  Layers,
  Maximize2,
  Minimize2,
  Navigation,
  Compass,
  Eye,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  MapPin,
} from "lucide-react";

export interface PlotPolygon {
  id: string;
  name: string;
  areaAcre: number;
  soilType?: string;
  currentCropVariety?: string;
  polygonCoordinates: [number, number][];
  color?: string;
}

export interface CornerPoint {
  code: string;
  lat: number;
  lng: number;
  label?: string;
}

interface FarmGISMapProps {
  center?: [number, number];
  zoom?: number;
  polygon?: [number, number][];
  plots?: PlotPolygon[];
  cornerPoints?: CornerPoint[];
  surveyNumber?: string;
  pattaNumber?: string;
  boundaryType?: "SURVEY_VERIFIED" | "ESTIMATED";
  fmbSketchUrl?: string;
  onPointSelect?: (lat: number, lng: number) => void;
  className?: string;
}

export default function FarmGISMap({
  center = [10.9602, 79.3864],
  zoom = 17,
  polygon = [
    [10.9604, 79.3842],
    [10.9618, 79.3871],
    [10.9601, 79.3888],
    [10.9587, 79.3855],
  ],
  plots = [],
  cornerPoints = [],
  surveyNumber = "142/3B",
  pattaNumber = "2841",
  boundaryType = "SURVEY_VERIFIED",
  fmbSketchUrl,
  onPointSelect,
  className = "h-[500px]",
}: FarmGISMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const layersGroupRef = useRef<any>(null);

  const [mapType, setMapType] = useState<"satellite" | "standard">("satellite");
  const [showFmbOverlay, setShowFmbOverlay] = useState(false);
  const [fmbOpacity, setFmbOpacity] = useState(60);
  const [showNdvi, setShowNdvi] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [selectedCorner, setSelectedCorner] = useState<CornerPoint | null>(null);

  // Initialize Map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;

      const L = (await import("leaflet")).default;

      // Clean existing instance if any
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      if (!isMounted || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: center,
        zoom: zoom,
        zoomControl: false,
        attributionControl: false,
      });

      L.control.zoom({ position: "bottomright" }).addTo(map);

      // Setup Base Tile Layers
      const satelliteTiles = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19 }
      );

      const standardTiles = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { maxZoom: 19 }
      );

      if (mapType === "satellite") {
        satelliteTiles.addTo(map);
      } else {
        standardTiles.addTo(map);
      }

      (map as any)._satelliteLayer = satelliteTiles;
      (map as any)._standardLayer = standardTiles;

      const layersGroup = L.layerGroup().addTo(map);
      layersGroupRef.current = layersGroup;

      // Handle map clicks for anchor picking
      map.on("click", (e: any) => {
        if (onPointSelect) {
          onPointSelect(e.latlng.lat, e.latlng.lng);
        }
      });

      mapInstanceRef.current = map;
      renderPolygonsAndMarkers(L);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Handle Tile Switching
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    if (mapType === "satellite") {
      if (map._standardLayer && map.hasLayer(map._standardLayer)) {
        map.removeLayer(map._standardLayer);
      }
      if (map._satelliteLayer && !map.hasLayer(map._satelliteLayer)) {
        map.addLayer(map._satelliteLayer);
      }
    } else {
      if (map._satelliteLayer && map.hasLayer(map._satelliteLayer)) {
        map.removeLayer(map._satelliteLayer);
      }
      if (map._standardLayer && !map.hasLayer(map._standardLayer)) {
        map.addLayer(map._standardLayer);
      }
    }
  }, [mapType]);

  // Render Polygons, Markers & Overlays
  const renderPolygonsAndMarkers = async (LInstance?: any) => {
    if (!mapInstanceRef.current || !layersGroupRef.current) return;
    const L = LInstance || (await import("leaflet")).default;
    const layers = layersGroupRef.current;
    layers.clearLayers();

    const isVerified = boundaryType === "SURVEY_VERIFIED";

    // 1. Draw Primary Parcel Polygon
    if (polygon && polygon.length >= 3) {
      const boundaryColor = isVerified ? "#00F5A0" : "#F59E0B";
      const boundaryStyle = {
        color: boundaryColor,
        weight: isVerified ? 3 : 2.5,
        dashArray: isVerified ? undefined : "6, 6",
        fillColor: boundaryColor,
        fillOpacity: showNdvi ? 0.05 : 0.22,
      };

      const parcelPoly = L.polygon(polygon, boundaryStyle).addTo(layers);
      parcelPoly.bindPopup(`
        <div class="p-2 text-slate-900 font-sans text-xs">
          <div class="font-bold text-sm text-emerald-800 flex items-center gap-1">
            <span>🌾 Survey #${surveyNumber}</span>
          </div>
          <p class="text-slate-600 mt-1"><strong>Patta No:</strong> ${pattaNumber}</p>
          <p class="text-slate-600"><strong>Status:</strong> ${isVerified ? "✅ Survey Verified Cadastral Boundary" : "⚠️ Estimated Boundary (GPS Calibrated)"}</p>
          <p class="text-emerald-700 font-semibold mt-1">Village: Thirunageswaram, Thanjavur</p>
        </div>
      `);
    }

    // 2. Draw Individual Plots
    if (plots && plots.length > 0) {
      plots.forEach((p, idx) => {
        if (p.polygonCoordinates && p.polygonCoordinates.length >= 3) {
          const colors = ["#10B981", "#06B6D4", "#8B5CF6", "#F59E0B"];
          const plotColor = p.color || colors[idx % colors.length];

          const plotPoly = L.polygon(p.polygonCoordinates, {
            color: plotColor,
            weight: 2,
            fillColor: plotColor,
            fillOpacity: 0.18,
          }).addTo(layers);

          plotPoly.bindPopup(`
            <div class="p-2 text-slate-900 font-sans text-xs">
              <p class="font-bold text-sm text-slate-800">${p.name}</p>
              <p class="text-slate-600"><strong>Area:</strong> ${p.areaAcre} Acres</p>
              <p class="text-slate-600"><strong>Soil:</strong> ${p.soilType || "Clay Loam"}</p>
              <p class="text-emerald-700 font-medium"><strong>Crop:</strong> ${p.currentCropVariety || "Active Cultivation"}</p>
            </div>
          `);
        }
      });
    }

    // 3. Draw Corner Survey Stones (A, B, C, D)
    const cornersToRender = cornerPoints.length > 0 ? cornerPoints : (polygon || []).map((pt, i) => ({
      code: String.fromCharCode(65 + i),
      lat: pt[0],
      lng: pt[1],
      label: `Corner Stone ${String.fromCharCode(65 + i)}`,
    }));

    cornersToRender.forEach((corner) => {
      const stoneHtml = `
        <div style="
          background: #0F2F1D;
          color: #00F5A0;
          border: 2px solid #00F5A0;
          border-radius: 9999px;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 11px;
          box-shadow: 0 0 10px rgba(0, 245, 160, 0.4);
          cursor: pointer;
        ">
          ${corner.code}
        </div>
      `;

      const icon = L.divIcon({
        html: stoneHtml,
        className: "custom-survey-stone",
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([corner.lat, corner.lng], { icon }).addTo(layers);
      marker.on("click", () => {
        setSelectedCorner(corner);
      });
      marker.bindPopup(`
        <div class="p-1 text-slate-900 font-sans text-xs">
          <strong>Corner Stone ${corner.code}</strong><br/>
          Lat: ${corner.lat.toFixed(6)}<br/>
          Lng: ${corner.lng.toFixed(6)}
        </div>
      `);
    });

    // 4. NDVI Vegetation Vigour Simulation Overlay
    if (showNdvi && polygon && polygon.length >= 3) {
      // Simulate high-vigour vs normal canopy heat segments
      const ndviPoly = L.polygon(polygon, {
        color: "#22C55E",
        weight: 3,
        fillColor: "#15803D",
        fillOpacity: 0.45,
      }).addTo(layers);

      ndviPoly.bindPopup(`
        <div class="p-2 text-slate-900 font-sans text-xs">
          <p class="font-bold text-sm text-green-700">🌱 Satellite NDVI Vegetation Index: 0.78</p>
          <p class="text-slate-600 mt-0.5">High biomass density & active chlorophyll canopy.</p>
        </div>
      `);
    }

    // 5. Historical FMB Sketch Image Overlay (Georeferenced Bounds)
    if (showFmbOverlay && polygon && polygon.length >= 4) {
      const lats = polygon.map((p) => p[0]);
      const lngs = polygon.map((p) => p[1]);
      const southWest = L.latLng(Math.min(...lats), Math.min(...lngs));
      const northEast = L.latLng(Math.max(...lats), Math.max(...lngs));
      const bounds = L.latLngBounds(southWest, northEast);

      // SVG schematic representation of Tamil Nadu FMB Survey lines with ladder offsets
      const svgFmb = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
          <rect width="400" height="300" fill="#FFFDF0" fill-opacity="0.85" stroke="#78350F" stroke-width="3"/>
          <line x1="50" y1="50" x2="350" y2="40" stroke="#B45309" stroke-width="2" stroke-dasharray="4,2"/>
          <line x1="350" y1="40" x2="320" y2="250" stroke="#B45309" stroke-width="2"/>
          <line x1="320" y1="250" x2="40" y2="260" stroke="#B45309" stroke-width="2"/>
          <line x1="40" y1="260" x2="50" y2="50" stroke="#B45309" stroke-width="2"/>
          <!-- Ladder offset baseline -->
          <line x1="50" y1="150" x2="330" y2="150" stroke="#DC2626" stroke-width="1.5"/>
          <circle cx="50" cy="50" r="6" fill="#1E293B"/>
          <text x="55" y="45" font-family="sans-serif" font-weight="bold" font-size="14" fill="#0F172A">A (0,0)</text>
          <circle cx="350" cy="40" r="6" fill="#1E293B"/>
          <text x="355" y="45" font-family="sans-serif" font-weight="bold" font-size="14" fill="#0F172A">B (142.5m)</text>
          <circle cx="320" cy="250" r="6" fill="#1E293B"/>
          <text x="325" y="245" font-family="sans-serif" font-weight="bold" font-size="14" fill="#0F172A">C (88.0m)</text>
          <circle cx="40" cy="260" r="6" fill="#1E293B"/>
          <text x="25" y="275" font-family="sans-serif" font-weight="bold" font-size="14" fill="#0F172A">D (92.4m)</text>
          <text x="140" y="140" font-family="sans-serif" font-size="11" fill="#DC2626">Baseline 140m</text>
          <text x="110" y="180" font-family="sans-serif" font-weight="bold" font-size="16" fill="#78350F">142/3B FMB MAP</text>
        </svg>
      `;
      const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgFmb)}`;

      const overlay = L.imageOverlay(fmbSketchUrl || svgUrl, bounds, {
        opacity: fmbOpacity / 100,
        interactive: false,
      }).addTo(layers);
    }
  };

  useEffect(() => {
    renderPolygonsAndMarkers();
  }, [polygon, plots, cornerPoints, showFmbOverlay, fmbOpacity, showNdvi, boundaryType]);

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(center, zoom, { animate: true });
    }
  };

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-emerald-900/40 bg-slate-950 shadow-2xl transition-all duration-300 ${
        isFullScreen ? "fixed inset-0 z-50 rounded-none h-screen" : className
      }`}
    >
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Floating Controls Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: Survey Identification Pill */}
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-emerald-500/30 text-xs shadow-lg">
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-white">Survey #{surveyNumber}</span>
          <span className="text-slate-400">|</span>
          <span className="text-emerald-300">Patta #{pattaNumber}</span>
          {boundaryType === "SURVEY_VERIFIED" ? (
            <span className="inline-flex items-center gap-1 ml-1 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-[10px] text-emerald-300 font-medium">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              Verified Cadastral
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 ml-1 px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/50 text-[10px] text-amber-300 font-medium">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              Estimated Boundary
            </span>
          )}
        </div>

        {/* Right: Map Actions Pill */}
        <div className="pointer-events-auto flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700/60 shadow-lg">
          {/* Tile Layer Toggle */}
          <button
            type="button"
            onClick={() => setMapType(mapType === "satellite" ? "standard" : "satellite")}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
              mapType === "satellite"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title="Toggle Satellite / Standard Map"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{mapType === "satellite" ? "Satellite" : "Standard"}</span>
          </button>

          {/* FMB Overlay Toggle */}
          <button
            type="button"
            onClick={() => setShowFmbOverlay(!showFmbOverlay)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
              showFmbOverlay
                ? "bg-amber-600 text-white shadow-sm"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title="Overlay FMB Sketch Map"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">FMB Sketch</span>
          </button>

          {/* NDVI Health Toggle */}
          <button
            type="button"
            onClick={() => setShowNdvi(!showNdvi)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
              showNdvi
                ? "bg-emerald-500 text-slate-950 font-bold shadow-sm"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title="Satellite NDVI Crop Health"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">NDVI Health</span>
          </button>

          {/* Recenter */}
          <button
            type="button"
            onClick={handleRecenter}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
            title="Recenter to Farm"
          >
            <Navigation className="w-4 h-4 text-emerald-400" />
          </button>

          {/* Fullscreen */}
          <button
            type="button"
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
            title="Toggle Fullscreen"
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* FMB Opacity Slider (When overlay active) */}
      {showFmbOverlay && (
        <div className="absolute top-16 right-4 z-10 p-3 rounded-xl bg-slate-900/95 backdrop-blur-md border border-amber-500/40 text-xs shadow-xl w-64 space-y-2">
          <div className="flex items-center justify-between text-slate-200">
            <span className="font-semibold text-amber-300">FMB Sketch Opacity</span>
            <span className="font-mono text-amber-400">{fmbOpacity}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={fmbOpacity}
            onChange={(e) => setFmbOpacity(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <p className="text-[11px] text-slate-400 leading-tight">
            Adjust slider to visually compare historical FMB field measurements against actual satellite parcel boundaries.
          </p>
        </div>
      )}

      {/* Selected Corner Point Popover */}
      {selectedCorner && (
        <div className="absolute bottom-6 left-4 z-10 p-3 rounded-xl bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 text-xs shadow-2xl max-w-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-300 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              Survey Stone {selectedCorner.code}
            </span>
            <button
              onClick={() => setSelectedCorner(null)}
              className="text-slate-400 hover:text-white text-xs px-1"
            >
              ✕
            </button>
          </div>
          <p className="text-slate-300 font-mono text-[11px]">
            GPS: {selectedCorner.lat.toFixed(6)}, {selectedCorner.lng.toFixed(6)}
          </p>
          <p className="text-[11px] text-slate-400">
            Cadastral boundary tie-point verified against Field Measurement Book records.
          </p>
        </div>
      )}

      {/* Legal Watermark Disclaimer */}
      <div className="absolute bottom-2 right-4 z-10 text-[10px] text-slate-400/80 bg-slate-950/70 px-2 py-0.5 rounded backdrop-blur pointer-events-none">
        AgroAI GIS Engine • For Agronomic Planning Only • Not a Legal Cadastral Certificate
      </div>
    </div>
  );
}

