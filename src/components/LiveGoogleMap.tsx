import React, { useState, useEffect, useRef } from 'react';
import { 
  APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap, useMapsLibrary 
} from '@vis.gl/react-google-maps';
import { 
  AlertTriangle, Droplet, Lightbulb, Trash2, Shield, Trees, 
  Map as MapIcon, Layers, Compass, Sliders, Activity, Info, 
  Sparkles, Train, Navigation, Eye, Play, X, EyeOff, Check, Copy, Globe
} from 'lucide-react';
import { Report, IssueCategory, SeverityLevel } from '../types';

interface LiveGoogleMapProps {
  reports: Report[];
  selectedReportId: string | null;
  onSelectReport: (id: string | null) => void;
  userCoords?: { latitude: number; longitude: number };
}

// 1. Google Maps Platform Keys
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

// 2. Advanced Map Themes (Custom JSON Styling)
const NIGHT_THEME = [
  { elementType: "geometry", stylers: [{ color: "#020617" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#020617" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#475569" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#1e293b" }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#6366f1" }, { weight: 1.5 }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#0f172a" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#64748b" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#0f172a" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1e293b" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#64748b" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#1e1b4b" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#312e81" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#0f172a" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#030712" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#1e293b" }] }
];

const RETRO_THEME = [
  { elementType: "geometry", stylers: [{ color: "#f2efe9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f2efe9" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#5d5c56" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#fcfaf2" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#a5bfdd" }] }
];

const SILVER_THEME = [
  { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] }
];

// Helper to center the map viewport on selected report
function MapController({ selectedReport }: { selectedReport: Report | null }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !selectedReport) return;
    map.panTo({ lat: selectedReport.latitude, lng: selectedReport.longitude });
    map.setZoom(15);
  }, [map, selectedReport]);

  return null;
}

// Helper to implement traffic, transit, and bicycling overlays
function MapOverlays({ showTraffic, showTransit, showBicycling }: {
  showTraffic: boolean;
  showTransit: boolean;
  showBicycling: boolean;
}) {
  const map = useMap();
  const trafficLayerRef = useRef<google.maps.TrafficLayer | null>(null);
  const transitLayerRef = useRef<google.maps.TransitLayer | null>(null);
  const bicyclingLayerRef = useRef<google.maps.BicyclingLayer | null>(null);

  useEffect(() => {
    if (!map) return;

    if (showTraffic) {
      if (!trafficLayerRef.current) {
        trafficLayerRef.current = new google.maps.TrafficLayer();
      }
      trafficLayerRef.current.setMap(map);
    } else {
      if (trafficLayerRef.current) {
        trafficLayerRef.current.setMap(null);
      }
    }
  }, [map, showTraffic]);

  useEffect(() => {
    if (!map) return;

    if (showTransit) {
      if (!transitLayerRef.current) {
        transitLayerRef.current = new google.maps.TransitLayer();
      }
      transitLayerRef.current.setMap(map);
    } else {
      if (transitLayerRef.current) {
        transitLayerRef.current.setMap(null);
      }
    }
  }, [map, showTransit]);

  useEffect(() => {
    if (!map) return;

    if (showBicycling) {
      if (!bicyclingLayerRef.current) {
        bicyclingLayerRef.current = new google.maps.BicyclingLayer();
      }
      bicyclingLayerRef.current.setMap(map);
    } else {
      if (bicyclingLayerRef.current) {
        bicyclingLayerRef.current.setMap(null);
      }
    }
  }, [map, showBicycling]);

  return null;
}

// Helper to calculate routing driving pathways and display on map
function DirectionsRenderer({ 
  selectedReport, 
  showDirections, 
  userCoords,
  onRouteCalculated 
}: {
  selectedReport: Report | null;
  showDirections: boolean;
  userCoords?: { latitude: number; longitude: number };
  onRouteCalculated: (info: { distance: string; duration: string } | null) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!routesLib || !map || !selectedReport || !showDirections) {
      polylinesRef.current.forEach(p => p.setMap(null));
      polylinesRef.current = [];
      onRouteCalculated(null);
      return;
    }

    // Clear old polylines
    polylinesRef.current.forEach(p => p.setMap(null));
    polylinesRef.current = [];

    const origin = userCoords 
      ? { lat: userCoords.latitude, lng: userCoords.longitude } 
      : { lat: 28.6139, lng: 77.2090 }; // default Delhi
      
    const destination = { lat: selectedReport.latitude, lng: selectedReport.longitude };

    routesLib.Route.computeRoutes({
      origin,
      destination,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    }).then(({ routes }) => {
      if (routes?.[0]) {
        const newPolylines = routes[0].createPolylines();
        newPolylines.forEach(p => {
          p.setOptions({
            strokeColor: '#6366f1',
            strokeOpacity: 0.9,
            strokeWeight: 5,
            geodesic: true
          });
          p.setMap(map);
        });
        polylinesRef.current = newPolylines;

        const distKm = (routes[0].distanceMeters / 1000).toFixed(1);
        const durationMin = Math.round(routes[0].durationMillis / 60000);
        onRouteCalculated({
          distance: `${distKm} km`,
          duration: `${durationMin} mins`
        });

        if (routes[0].viewport) {
          map.fitBounds(routes[0].viewport);
        }
      }
    }).catch(err => {
      console.error("Error computing live route:", err);
      onRouteCalculated(null);
    });

    return () => {
      polylinesRef.current.forEach(p => p.setMap(null));
    };
  }, [routesLib, map, selectedReport, showDirections, userCoords, onRouteCalculated]);

  return null;
}

export default function LiveGoogleMap({ 
  reports, 
  selectedReportId, 
  onSelectReport, 
  userCoords 
}: LiveGoogleMapProps) {
  
  // State variables for configuration
  const [mapTheme, setMapTheme] = useState<'night' | 'silver' | 'retro' | 'standard'>('night');
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'satellite' | 'hybrid' | 'terrain'>('roadmap');
  
  // No-key embed vs Premium JS API SDK mode
  const [useEmbedMode, setUseEmbedMode] = useState<boolean>(!hasValidKey);
  const [showKeySetupModal, setShowKeySetupModal] = useState<boolean>(false);
  
  // Custom Layer Toggles
  const [showTraffic, setShowTraffic] = useState<boolean>(true);
  const [showTransit, setShowTransit] = useState<boolean>(false);
  const [showBicycling, setShowBicycling] = useState<boolean>(false);
  
  // Street view & directions overlay states
  const [showStreetView, setShowStreetView] = useState<boolean>(false);
  const [showDirections, setShowDirections] = useState<boolean>(false);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);

  // Draft pin coordinate for user click (Citizen Report helper)
  const [draftPin, setDraftPin] = useState<{ lat: number; lng: number } | null>(null);
  const [copiedDraft, setCopiedDraft] = useState<boolean>(false);

  // Dynamic InfoWindow tracking
  const [infoWindowOpenId, setInfoWindowOpenId] = useState<string | null>(null);

  const selectedReport = reports.find(r => r.id === selectedReportId) || null;

  // Auto focus InfoWindow when report selected externally
  useEffect(() => {
    if (selectedReportId) {
      setInfoWindowOpenId(selectedReportId);
    }
  }, [selectedReportId]);

  // Handle Map Click to place a draft pin for new issues
  const handleMapClick = (event: any) => {
    if (event.detail && event.detail.latLng) {
      const lat = event.detail.latLng.lat;
      const lng = event.detail.latLng.lng;
      setDraftPin({ lat, lng });
      setCopiedDraft(false);
    }
  };

  // Setup street view panorama on active container
  useEffect(() => {
    if (showStreetView && selectedReport) {
      const timer = setTimeout(() => {
        const panoContainer = document.getElementById('gmp-street-view-panel');
        if (panoContainer) {
          try {
            new google.maps.StreetViewPanorama(panoContainer, {
              position: { lat: selectedReport.latitude, lng: selectedReport.longitude },
              pov: { heading: 180, pitch: 0 },
              zoom: 1,
              addressControl: false,
              linksControl: true,
              panControl: true,
              enableCloseButton: false
            });
          } catch (e) {
            console.warn("Street View failed to render at this location: ", e);
          }
        }
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [showStreetView, selectedReport]);

  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'Roads': return { color: '#f59e0b', bg: 'bg-amber-500', icon: <AlertTriangle className="w-3.5 h-3.5" /> };
      case 'Lights': return { color: '#eab308', bg: 'bg-yellow-500', icon: <Lightbulb className="w-3.5 h-3.5" /> };
      case 'Water': return { color: '#0ea5e9', bg: 'bg-sky-500', icon: <Droplet className="w-3.5 h-3.5" /> };
      case 'Waste': return { color: '#ef4444', bg: 'bg-red-500', icon: <Trash2 className="w-3.5 h-3.5" /> };
      case 'Parks': return { color: '#22c55e', bg: 'bg-emerald-500', icon: <Trees className="w-3.5 h-3.5" /> };
      case 'Safety': return { color: '#a855f7', bg: 'bg-purple-500', icon: <Shield className="w-3.5 h-3.5" /> };
      default: return { color: '#6366f1', bg: 'bg-indigo-500', icon: <Sparkles className="w-3.5 h-3.5" /> };
    }
  };

  // Copy draft pin coordinates to clipboard
  const handleCopyDraftCoords = () => {
    if (draftPin) {
      navigator.clipboard.writeText(`${draftPin.lat.toFixed(5)}, ${draftPin.lng.toFixed(5)}`);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2000);
    }
  };

  // Generate dynamic, no-key Google Map Embed URL
  const getEmbedUrl = () => {
    // If route navigation is requested
    if (selectedReport && showDirections) {
      const origin = userCoords 
        ? `${userCoords.latitude},${userCoords.longitude}`
        : "28.6139,77.2090"; // default Delhi
      const destination = `${selectedReport.latitude},${selectedReport.longitude}`;
      const type = mapTypeId === 'satellite' || mapTypeId === 'hybrid' ? 'k' : 'm';
      return `https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${encodeURIComponent(destination)}&t=${type}&z=13&output=embed`;
    }

    // If report selected, center on report
    if (selectedReport) {
      const q = `${selectedReport.latitude},${selectedReport.longitude}`;
      const type = mapTypeId === 'satellite' || mapTypeId === 'hybrid' ? 'k' : 'm';
      return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=${type}&z=16&output=embed&iwloc=near`;
    }

    // If draft pin selected
    if (draftPin) {
      const q = `${draftPin.lat},${draftPin.lng}`;
      const type = mapTypeId === 'satellite' || mapTypeId === 'hybrid' ? 'k' : 'm';
      return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=${type}&z=14&output=embed&iwloc=near`;
    }

    // Default: Center of India
    const type = mapTypeId === 'satellite' || mapTypeId === 'hybrid' ? 'k' : 'm';
    return `https://maps.google.com/maps?q=India&t=${type}&z=5&output=embed`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/30 border border-slate-800 rounded-3xl overflow-hidden p-4">
      
      {/* LEFT: ADVANCED SETTINGS PANEL (3 Columns) */}
      <div className="lg:col-span-3 space-y-4 font-mono text-xs text-slate-400">
        
        {/* Header HUD info */}
        <div className="bg-slate-950/80 border border-slate-850 rounded-2xl p-3.5 space-y-2">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
            <Sliders className="w-4 h-4" />
            <span>Map Core Options</span>
          </span>
          <p className="text-[10px] text-slate-500 leading-normal">
            Configure live satellite visuals, street level panoramas, and real-time municipal agency routing parameters.
          </p>
        </div>

        {/* Google Map Engine Selector */}
        <div className="bg-slate-950/80 border border-indigo-950/40 p-3 rounded-2xl space-y-2">
          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            <span>Map Engine Mode</span>
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setUseEmbedMode(true)}
              className={`py-1.5 px-2 rounded-xl text-[9px] font-semibold border transition-all cursor-pointer ${
                useEmbedMode 
                  ? 'bg-indigo-950 border-indigo-500 text-indigo-300 font-bold shadow-sm' 
                  : 'bg-slate-900/40 border-slate-850 hover:border-slate-750 hover:bg-slate-900 text-slate-400'
              }`}
            >
              Free Embed
            </button>
            <button
              type="button"
              onClick={() => {
                if (!hasValidKey) {
                  setShowKeySetupModal(true);
                } else {
                  setUseEmbedMode(false);
                }
              }}
              className={`py-1.5 px-2 rounded-xl text-[9px] font-semibold border transition-all cursor-pointer ${
                !useEmbedMode 
                  ? 'bg-indigo-950 border-indigo-500 text-indigo-300 font-bold shadow-sm' 
                  : 'bg-slate-900/40 border-slate-850 hover:border-slate-750 hover:bg-slate-900 text-slate-400'
              }`}
            >
              Premium SDK
            </button>
          </div>
          <p className="text-[9px] text-slate-500 leading-normal font-sans">
            {useEmbedMode 
              ? "✓ Displaying standard Google Maps layout of India. No API keys needed." 
              : "✓ Displaying custom styles and live Advanced Marker vectors."}
          </p>
        </div>

        {/* Map Styles Selector */}
        <div className="bg-slate-950/50 border border-slate-850 p-3 rounded-2xl space-y-2">
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider block">Visual Aesthetics</span>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'night', label: 'Midnight Slate' },
              { id: 'silver', label: 'Silver Minimalist' },
              { id: 'retro', label: 'Retro Warm' },
              { id: 'standard', label: 'Default Atlas' }
            ].map(themeOpt => (
              <button
                key={themeOpt.id}
                onClick={() => setMapTheme(themeOpt.id as any)}
                className={`py-1.5 px-2 rounded-xl text-[9px] font-semibold border transition-all cursor-pointer ${
                  mapTheme === themeOpt.id 
                    ? 'bg-indigo-950 border-indigo-500 text-white shadow-sm' 
                    : 'bg-slate-900/40 border-slate-850 hover:border-slate-750 hover:bg-slate-900 text-slate-400'
                }`}
              >
                {themeOpt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Map Type ID */}
        <div className="bg-slate-950/50 border border-slate-850 p-3 rounded-2xl space-y-2">
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider block">Orthographic projection</span>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'roadmap', label: 'Street Map' },
              { id: 'satellite', label: 'Satellite' },
              { id: 'hybrid', label: 'Hybrid' },
              { id: 'terrain', label: 'Physical' }
            ].map(typeOpt => (
              <button
                key={typeOpt.id}
                onClick={() => setMapTypeId(typeOpt.id as any)}
                className={`py-1.5 px-2 rounded-xl text-[9px] font-semibold border transition-all cursor-pointer ${
                  mapTypeId === typeOpt.id 
                    ? 'bg-indigo-950 border-indigo-500 text-white shadow-sm' 
                    : 'bg-slate-900/40 border-slate-850 hover:border-slate-750 hover:bg-slate-900 text-slate-400'
                }`}
              >
                {typeOpt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Standard Overlay Layers Toggles */}
        <div className="bg-slate-950/50 border border-slate-850 p-3 rounded-2xl space-y-2">
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider block">Live Utility Overlays</span>
          <div className="space-y-2 text-[10px]">
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-slate-400 group-hover:text-slate-200 transition-colors">Real-time Traffic flow</span>
              <input 
                type="checkbox" 
                checked={showTraffic} 
                onChange={(e) => setShowTraffic(e.target.checked)}
                className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-900 h-3.5 w-3.5 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-slate-400 group-hover:text-slate-200 transition-colors">Transit & Metro Stations</span>
              <input 
                type="checkbox" 
                checked={showTransit} 
                onChange={(e) => setShowTransit(e.target.checked)}
                className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-900 h-3.5 w-3.5 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-slate-400 group-hover:text-slate-200 transition-colors">Bicycle / Green lanes</span>
              <input 
                type="checkbox" 
                checked={showBicycling} 
                onChange={(e) => setShowBicycling(e.target.checked)}
                className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-900 h-3.5 w-3.5 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Click to pin information helper */}
        <div className="bg-slate-950/80 border border-indigo-950/60 p-3 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 blur-xl pointer-events-none" />
          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5" />
            <span>Interactive Geolocation helper</span>
          </span>
          <p className="text-[10px] text-slate-500 leading-normal">
            Click anywhere on the Google Map to drop an orange target pin. Extract precision coordinates to auto-populate the reporting panel!
          </p>

          {draftPin ? (
            <div className="bg-slate-900 border border-slate-850 p-2 rounded-xl space-y-1.5 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-bold text-amber-500 uppercase">Selected Coordinates</span>
                <button 
                  onClick={() => setDraftPin(null)}
                  className="p-0.5 text-slate-500 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <p className="text-[10px] text-slate-300 font-mono font-bold leading-none">
                {draftPin.lat.toFixed(5)}, {draftPin.lng.toFixed(5)}
              </p>
              <button
                onClick={handleCopyDraftCoords}
                className="w-full py-1 bg-amber-600/20 hover:bg-amber-600/35 border border-amber-500/30 text-amber-300 text-[9px] font-bold rounded-lg transition-all flex items-center justify-center space-x-1"
              >
                {copiedDraft ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>Coordinates Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Geoposition URL</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="text-[9px] text-slate-600 text-center py-2 italic">
              No target coordinates selected
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: MAP CANVAS AND DYNAMIC DETAILS WRAPPER (9 Columns) */}
      <div className="lg:col-span-9 flex flex-col space-y-3 relative">
        
        {/* Map Header details */}
        <div className="flex items-center justify-between bg-slate-950/80 border border-slate-850 rounded-2xl px-4 py-2.5">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
            <span className="text-[11px] font-bold text-slate-200 font-mono uppercase tracking-wide">
              Live National Infrastructure GIS Grid
            </span>
          </div>
          <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-500">
            <span>Grid Status:</span>
            <span className="px-2 py-0.5 bg-emerald-950/50 border border-emerald-900/40 text-emerald-400 rounded-lg font-bold">
              Synced
            </span>
          </div>
        </div>

        {/* Dynamic Dispatch Route display if computed */}
        {showDirections && routeInfo && selectedReport && (
          <div className="bg-indigo-950/70 border border-indigo-900/60 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2.5 animate-fade-in">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo-600/20 border border-indigo-500/30 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
                <Navigation className="w-4 h-4 animate-bounce-slow" />
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-indigo-300 block leading-tight">MCD UTILITY AGENCY ROAD SOLVER</span>
                <p className="text-[10px] text-slate-400 leading-none">
                  Optimal route to incident: <span className="text-white font-bold">{selectedReport.title}</span>
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 shrink-0 bg-slate-950/60 px-3.5 py-1.5 rounded-xl border border-indigo-950">
              <div className="text-center">
                <span className="text-[8px] text-slate-500 uppercase block leading-none">Distance</span>
                <span className="font-bold font-mono text-white text-xs">{routeInfo.distance}</span>
              </div>
              <div className="w-px h-5 bg-indigo-950" />
              <div className="text-center">
                <span className="text-[8px] text-slate-500 uppercase block leading-none">Dispatcher ETA</span>
                <span className="font-bold font-mono text-indigo-400 text-xs">{routeInfo.duration}</span>
              </div>
            </div>
          </div>
        )}

        {/* THE CORE GOOGLE MAP CANVAS WRAPPER */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-850 bg-slate-950 min-h-[460px] flex flex-col">
          {useEmbedMode ? (
            <div className="w-full flex-1 relative h-[460px]">
              <iframe
                title="Google Maps Embed India"
                src={getEmbedUrl()}
                className="w-full h-[460px] border-0 rounded-3xl"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              {/* Overlay HUD badge indicating Embed Mode is Active */}
              <div className="absolute top-3 left-3 bg-slate-950/90 border border-slate-800 backdrop-blur px-3 py-1.5 rounded-xl text-[10px] text-slate-300 font-mono shadow-xl flex items-center gap-1.5 z-10 animate-fade-in">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Google Maps India Embed Mode (No API Key)</span>
              </div>
            </div>
          ) : (
            <APIProvider apiKey={API_KEY} version="weekly">
              <div className="w-full flex-1 relative h-full">
                <Map
                  defaultCenter={{ lat: 21.0, lng: 78.0 }} // Center of India
                  defaultZoom={5}
                  mapId="DEMO_MAP_ID"
                  mapTypeId={mapTypeId}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  gestureHandling={'greedy'}
                  disableDefaultUI={false}
                  onClick={handleMapClick}
                  styles={mapTheme === 'standard' ? undefined : (mapTheme === 'night' ? NIGHT_THEME : (mapTheme === 'silver' ? SILVER_THEME : RETRO_THEME))}
                  style={{ width: '100%', height: '460px' }}
                >
                  {/* 1. Controller for automated panning */}
                  <MapController selectedReport={selectedReport} />

                  {/* 2. Layers / Overlays */}
                  <MapOverlays 
                    showTraffic={showTraffic} 
                    showTransit={showTransit} 
                    showBicycling={showBicycling} 
                  />

                  {/* 3. Directions routing renderer */}
                  <DirectionsRenderer
                    selectedReport={selectedReport}
                    showDirections={showDirections}
                    userCoords={userCoords}
                    onRouteCalculated={setRouteInfo}
                  />

                  {/* 4. Active Incident Pin Markers */}
                  {reports.map((report) => {
                    const themeColors = getCategoryTheme(report.category);
                    const isSelected = selectedReportId === report.id;
                    const markerPosition = { lat: report.latitude, lng: report.longitude };

                    // Pulse animation classes for high severity
                    const isHigh = report.severity === 'High';

                    return (
                      <AdvancedMarker
                        key={report.id}
                        position={markerPosition}
                        title={report.title}
                        onClick={() => {
                          onSelectReport(report.id);
                          setInfoWindowOpenId(report.id);
                        }}
                      >
                        {/* Fully custom styled Advanced Marker pin */}
                        <div className="relative group cursor-pointer transition-transform hover:scale-110">
                          {/* High severity background radar wave */}
                          {isHigh && (
                            <span className="absolute -inset-2.5 rounded-full bg-rose-500/25 animate-ping pointer-events-none" />
                          )}
                          
                          <div className={`p-2 rounded-xl flex items-center justify-center text-white border shadow-lg ${
                            isSelected 
                              ? 'bg-indigo-600 border-white ring-2 ring-indigo-500/50 scale-110 shadow-indigo-500/40' 
                              : `${themeColors.bg} border-slate-900 shadow-black/45`
                          }`}>
                            {themeColors.icon}
                          </div>

                          {/* Hover tag overlay popup */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-950/95 border border-slate-800 text-[9px] font-mono font-bold text-slate-200 px-2 py-1 rounded-lg whitespace-nowrap shadow-xl z-50">
                            {report.title}
                          </div>
                        </div>
                      </AdvancedMarker>
                    );
                  })}

                  {/* 5. Clicked User Draft Pin for new reports */}
                  {draftPin && (
                    <AdvancedMarker
                      position={draftPin}
                      title="User Draft Pin location"
                    >
                      <div className="relative flex flex-col items-center">
                        <span className="absolute -inset-1 rounded-full bg-amber-500/35 animate-ping" />
                        <div className="p-2 bg-amber-500 text-slate-950 rounded-full border border-white shadow-xl">
                          <Navigation className="w-3.5 h-3.5 rotate-45" />
                        </div>
                        <div className="bg-slate-950 border border-amber-500 text-[8px] font-mono font-bold text-amber-400 px-1.5 py-0.5 rounded-md mt-1 shadow-lg whitespace-nowrap">
                          DRAFT TARGET
                        </div>
                      </div>
                    </AdvancedMarker>
                  )}

                  {/* 6. InfoWindow detail card */}
                  {infoWindowOpenId && (() => {
                    const activeReport = reports.find(r => r.id === infoWindowOpenId);
                    if (!activeReport) return null;

                    const themeColors = getCategoryTheme(activeReport.category);

                    return (
                      <InfoWindow
                        position={{ lat: activeReport.latitude, lng: activeReport.longitude }}
                        onCloseClick={() => setInfoWindowOpenId(null)}
                      >
                        <div className="text-slate-200 bg-slate-950 p-2.5 rounded-xl border border-slate-900 max-w-xs font-sans space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase text-white ${themeColors.bg}`}>
                              {activeReport.category}
                            </span>
                            <span className={`px-1.5 py-0.2 rounded text-[7px] font-mono font-bold uppercase ${
                              activeReport.severity === 'High' 
                                ? 'bg-rose-950 border border-rose-900 text-rose-400' 
                                : activeReport.severity === 'Medium'
                                  ? 'bg-amber-950 border border-amber-900 text-amber-400'
                                  : 'bg-slate-900 border border-slate-800 text-slate-400'
                            }`}>
                              {activeReport.severity} priority
                            </span>
                          </div>

                          <div>
                            <h4 className="font-bold text-xs text-white leading-tight">{activeReport.title}</h4>
                            <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                              {activeReport.locationName}
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-300 leading-snug truncate-3-lines">
                            {activeReport.description}
                          </p>

                          <div className="flex items-center justify-between border-t border-slate-900 pt-2 text-[9px] font-mono text-slate-500">
                            <span>Status:</span>
                            <span className={`font-bold capitalize ${
                              activeReport.status === 'resolved' ? 'text-emerald-400' : 'text-amber-400'
                            }`}>
                              {activeReport.status}
                            </span>
                          </div>
                        </div>
                      </InfoWindow>
                    );
                  })()}

                </Map>
              </div>
            </APIProvider>
          )}

          {/* Interactive controls Drawer panel overlay for selected report */}
          {selectedReport && (
            <div className="absolute bottom-3 left-3 right-3 bg-slate-950/95 border border-slate-850 p-3.5 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-3 animate-slide-up z-20">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold text-white uppercase ${getCategoryTheme(selectedReport.category).bg}`}>
                    {selectedReport.category}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    ID: {selectedReport.id.split('-')[0].toUpperCase()}
                  </span>
                </div>
                <h4 className="font-bold text-white text-sm">{selectedReport.title}</h4>
                <p className="text-xs text-slate-400 max-w-md truncate">
                  {selectedReport.description}
                </p>
              </div>

              {/* Action utilities bar */}
              <div className="flex items-center gap-2 shrink-0">
                {/* 1. Street View toggle */}
                <button
                  onClick={() => setShowStreetView(!showStreetView)}
                  className={`px-3 py-1.5 text-[10px] font-mono font-bold rounded-xl border flex items-center space-x-1.5 transition-all cursor-pointer ${
                    showStreetView 
                      ? 'bg-amber-950/80 border-amber-500 text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.3)]' 
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                  title="Toggle Street View virtual patrol"
                >
                  {showStreetView ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>Street View</span>
                </button>

                {/* 2. Driving route navigation solver */}
                <button
                  onClick={() => setShowDirections(!showDirections)}
                  className={`px-3 py-1.5 text-[10px] font-mono font-bold rounded-xl border flex items-center space-x-1.5 transition-all cursor-pointer ${
                    showDirections 
                      ? 'bg-indigo-950/80 border-indigo-500 text-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.3)]' 
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                  title="Route driver dispatch optimization"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Route Dispatch</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* STREET VIEW SPLIT WINDOW PANELS AREA */}
        {showStreetView && selectedReport && (
          <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl space-y-2 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-200 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-amber-500 animate-spin-slow" />
                <span>MUNICIPAL PATROL VEHICLE EYE (Interactive Street View)</span>
              </span>
              <button 
                onClick={() => setShowStreetView(false)}
                className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div 
              id="gmp-street-view-panel" 
              className="w-full h-[220px] rounded-xl border border-slate-800 bg-[#020202] overflow-hidden relative shadow-inner"
            >
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-65" />
              <div className="absolute bottom-2 left-2 z-20 flex items-center space-x-1.5 bg-slate-950/90 px-2 py-1 rounded border border-slate-800 text-[8px] font-mono text-slate-400">
                <Activity className="w-3 h-3 text-amber-500 animate-pulse" />
                <span>PATROL SCANNER: {selectedReport.locationName.toUpperCase()}</span>
              </div>
            </div>
          </div>
        )}

        {/* PREMIUM KEY SETUP MODAL OVERLAY */}
        {showKeySetupModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-xl w-full text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
              
              <button 
                onClick={() => setShowKeySetupModal(false)}
                className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white rounded-full transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-14 h-14 bg-indigo-950/80 border border-indigo-500/30 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <MapIcon className="w-7 h-7 animate-pulse" />
              </div>
              
              <h2 className="text-lg md:text-xl font-bold text-white tracking-tight font-sans">Activate Google Maps Live Platform</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-md mx-auto font-sans">
                Unlock custom styled Map themes, high-precision custom overlay vectors, street level virtual patrol, and interactive dispatch routing solvers by linking a standard Google Maps SDK key.
              </p>

              <div className="mt-6 bg-slate-950/80 border border-slate-850 rounded-2xl p-4 text-left space-y-4 font-sans">
                <div className="flex items-start space-x-3 text-xs">
                  <span className="w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200">Generate a Google Cloud Key</span>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Obtain a free-tier Maps SDK credential from the{' '}
                      <a 
                        href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-indigo-400 hover:underline font-semibold"
                      >
                        Google Cloud Console
                      </a>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs">
                  <span className="w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200">Inject Into AI Studio Secrets</span>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Click the <span className="font-bold text-slate-300">Settings</span> gear icon (top-right corner) → select <span className="font-bold text-slate-300">Secrets</span> → type name <code>GOOGLE_MAPS_PLATFORM_KEY</code> → paste key → press Enter.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs">
                  <span className="w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200">Automatic Deployment hot swap</span>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      The container immediately rebuilds itself server-side and exposes the high-fidelity custom markers map — no page refresh needed.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3 justify-end text-xs font-bold font-sans">
                <button
                  onClick={() => setShowKeySetupModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl transition-all"
                >
                  Close
                </button>
                <a 
                  href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/25 transition-all text-center flex items-center justify-center"
                >
                  Create API Key 🚀
                </a>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
