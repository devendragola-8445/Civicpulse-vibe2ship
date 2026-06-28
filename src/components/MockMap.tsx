import React, { useState, useMemo, useEffect } from 'react';
import { 
  MapPin, AlertTriangle, Droplet, Lightbulb, Trash2, Crosshair, Trees, Shield,
  ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, Compass, Search, Map, Globe,
  ArrowRight, Video, Eye, Film, Sparkles, MessageSquare, AlertCircle, X, Music,
  Image as ImageIcon, Sliders, Layers, Radio, RotateCw, Activity,
  Zap, Cpu, GraduationCap, Train, Landmark, Sprout
} from 'lucide-react';
import { Report } from '../types';
import LiveGoogleMap from './LiveGoogleMap';

interface MockMapProps {
  reports: Report[];
  selectedReportId: string | null;
  onSelectReport: (id: string | null) => void;
  userCoords: { latitude: number; longitude: number };
}

// Comprehensive major cities across all states of India
const INDIAN_CITIES = [
  { id: 'delhi', name: 'New Delhi', state: 'Delhi', lat: 28.6139, lon: 77.2090, sector: 'National Capital Region', landmark: 'India Gate' },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lon: 72.8777, sector: 'West Coast Hub', landmark: 'Gateway of India' },
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lon: 77.5946, sector: 'Deccan Tech Core', landmark: 'Vidhana Soudha' },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639, sector: 'East India Basin', landmark: 'Howrah Bridge' },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lon: 80.2707, sector: 'Coromandel Coast', landmark: 'Ripon Building' },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', lat: 17.3850, lon: 78.4867, sector: 'Charminar Core', landmark: 'Golconda Fort' },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lon: 75.7873, sector: 'Thar Borderland', landmark: 'Hawa Mahal' },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lon: 72.5714, sector: 'Sabarmati Region', landmark: 'Adalaj Stepwell' },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lon: 80.9462, sector: 'Awadh Province', landmark: 'Bara Imambara' },
  { id: 'patna', name: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376, sector: 'Pataliputra Sector', landmark: 'Golghar Dome' },
  { id: 'srinagar', name: 'Srinagar', state: 'Jammu & Kashmir', lat: 34.0837, lon: 74.7973, sector: 'Kashmir Valley', landmark: 'Dal Lake Floating Post' },
  { id: 'guwahati', name: 'Guwahati', state: 'Assam', lat: 26.1445, lon: 91.7362, sector: 'Brahmaputra Gate', landmark: 'Kamakhya Temple Hill' },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', lat: 9.9312, lon: 76.2673, sector: 'Malabar Port', landmark: 'Chinese Fishing Nets' },
  { id: 'pune', name: 'Pune', state: 'Maharashtra', lat: 18.5204, lon: 73.8567, sector: 'Sahyadri Range', landmark: 'Shaniwar Wada' },
  { id: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lon: 77.4126, sector: 'Central Lake District', landmark: 'Upper Lake View' },
  { id: 'bhubaneswar', name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lon: 85.8245, sector: 'Kalinga Core', landmark: 'Lingaraj Temple Spire' },
  { id: 'chandigarh', name: 'Chandigarh', state: 'Punjab & Haryana', lat: 30.7333, lon: 76.7794, sector: 'Le Corbusier Grid', landmark: 'Rock Garden' },
  { id: 'ranchi', name: 'Ranchi', state: 'Jharkhand', lat: 23.3441, lon: 85.3096, sector: 'Chota Nagpur Plateau', landmark: 'Dassam Falls Grid' },
  { id: 'raipur', name: 'Raipur', state: 'Chhattisgarh', lat: 21.2514, lon: 81.6296, sector: 'Mahanadi Sector', landmark: 'Naya Raipur Lake' },
  { id: 'dehradun', name: 'Dehradun', state: 'Uttarakhand', lat: 30.3165, lon: 78.0322, sector: 'Doon Valley Grid', landmark: 'Robber\'s Cave' },
  { id: 'shimla', name: 'Shimla', state: 'Himachal Pradesh', lat: 31.1048, lon: 77.1734, sector: 'Himalayan Ridge', landmark: 'The Ridge Mall' },
  { id: 'panaji', name: 'Panaji', state: 'Goa', lat: 15.4909, lon: 73.8278, sector: 'Konkan Golden Strip', landmark: 'Our Lady of Immaculate Church' },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lon: 83.2185, sector: 'Vizag Coast', landmark: 'Dolphin\'s Nose Hill' }
];

// Precise state boundaries represented as full SVG polygons
const STATE_BOUNDARIES = [
  {
    id: 'jk_ladakh',
    name: 'Jammu & Kashmir & Ladakh',
    points: [
      { lat: 37.0, lon: 74.5 },
      { lat: 37.0, lon: 76.0 },
      { lat: 36.0, lon: 79.0 },
      { lat: 34.0, lon: 79.5 },
      { lat: 32.5, lon: 78.0 },
      { lat: 32.2, lon: 76.5 },
      { lat: 33.5, lon: 74.0 },
      { lat: 35.0, lon: 73.5 }
    ],
    color: '#312e81'
  },
  {
    id: 'hp_uk',
    name: 'Himachal & Uttarakhand',
    points: [
      { lat: 32.2, lon: 76.5 },
      { lat: 32.5, lon: 78.0 },
      { lat: 31.0, lon: 79.0 },
      { lat: 30.0, lon: 81.0 },
      { lat: 29.0, lon: 80.0 },
      { lat: 30.0, lon: 78.0 },
      { lat: 30.7, lon: 77.3 },
      { lat: 31.2, lon: 76.8 }
    ],
    color: '#1e3a8a'
  },
  {
    id: 'punjab_haryana_delhi',
    name: 'Punjab, Haryana & Delhi',
    points: [
      { lat: 32.5, lon: 74.5 },
      { lat: 31.2, lon: 76.8 },
      { lat: 30.7, lon: 77.3 },
      { lat: 30.0, lon: 77.5 },
      { lat: 28.2, lon: 77.3 },
      { lat: 29.0, lon: 75.0 },
      { lat: 30.5, lon: 74.0 }
    ],
    color: '#1d4ed8'
  },
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    points: [
      { lat: 30.5, lon: 74.0 },
      { lat: 29.0, lon: 75.0 },
      { lat: 28.2, lon: 77.3 },
      { lat: 27.0, lon: 77.0 },
      { lat: 26.0, lon: 78.0 },
      { lat: 24.5, lon: 76.0 },
      { lat: 24.0, lon: 74.0 },
      { lat: 24.5, lon: 71.5 },
      { lat: 27.0, lon: 69.5 },
      { lat: 30.0, lon: 72.5 }
    ],
    color: '#0369a1'
  },
  {
    id: 'gujarat',
    name: 'Gujarat',
    points: [
      { lat: 24.5, lon: 71.5 },
      { lat: 24.5, lon: 73.5 },
      { lat: 23.0, lon: 74.0 },
      { lat: 22.0, lon: 74.0 },
      { lat: 21.0, lon: 73.0 },
      { lat: 21.0, lon: 72.0 },
      { lat: 20.5, lon: 72.5 },
      { lat: 22.5, lon: 70.0 },
      { lat: 23.0, lon: 68.5 },
      { lat: 24.0, lon: 68.5 }
    ],
    color: '#0e7490'
  },
  {
    id: 'up',
    name: 'Uttar Pradesh',
    points: [
      { lat: 30.0, lon: 78.0 },
      { lat: 29.0, lon: 80.0 },
      { lat: 28.5, lon: 81.5 },
      { lat: 27.5, lon: 84.0 },
      { lat: 26.5, lon: 84.5 },
      { lat: 25.0, lon: 83.0 },
      { lat: 25.0, lon: 81.5 },
      { lat: 24.0, lon: 83.0 },
      { lat: 24.5, lon: 78.0 },
      { lat: 25.5, lon: 79.5 },
      { lat: 27.0, lon: 77.5 },
      { lat: 28.2, lon: 77.3 }
    ],
    color: '#0f766e'
  },
  {
    id: 'mp',
    name: 'Madhya Pradesh',
    points: [
      { lat: 26.8, lon: 78.0 },
      { lat: 25.0, lon: 78.0 },
      { lat: 24.0, lon: 83.0 },
      { lat: 22.0, lon: 81.5 },
      { lat: 21.5, lon: 79.0 },
      { lat: 21.0, lon: 76.0 },
      { lat: 22.0, lon: 74.0 },
      { lat: 24.5, lon: 74.0 },
      { lat: 24.5, lon: 76.0 }
    ],
    color: '#15803d'
  },
  {
    id: 'maharashtra',
    name: 'Maharashtra',
    points: [
      { lat: 22.0, lon: 74.0 },
      { lat: 21.0, lon: 76.0 },
      { lat: 21.5, lon: 79.0 },
      { lat: 20.0, lon: 80.5 },
      { lat: 18.5, lon: 80.0 },
      { lat: 17.5, lon: 77.5 },
      { lat: 15.0, lon: 74.0 },
      { lat: 19.0, lon: 72.8 },
      { lat: 20.0, lon: 72.8 }
    ],
    color: '#4d7c0f'
  },
  {
    id: 'karnataka',
    name: 'Karnataka',
    points: [
      { lat: 17.5, lon: 77.5 },
      { lat: 16.5, lon: 78.0 },
      { lat: 15.0, lon: 76.5 },
      { lat: 13.5, lon: 78.5 },
      { lat: 12.5, lon: 77.0 },
      { lat: 11.5, lon: 76.5 },
      { lat: 12.5, lon: 75.0 },
      { lat: 15.0, lon: 74.0 }
    ],
    color: '#6d28d9'
  },
  {
    id: 'kerala',
    name: 'Kerala',
    points: [
      { lat: 12.5, lon: 75.0 },
      { lat: 11.5, lon: 76.5 },
      { lat: 10.0, lon: 77.0 },
      { lat: 8.2, lon: 77.2 },
      { lat: 9.0, lon: 76.5 },
      { lat: 11.0, lon: 75.5 }
    ],
    color: '#701a75'
  },
  {
    id: 'tn',
    name: 'Tamil Nadu',
    points: [
      { lat: 13.5, lon: 78.5 },
      { lat: 13.5, lon: 80.2 },
      { lat: 11.0, lon: 79.8 },
      { lat: 9.2, lon: 79.0 },
      { lat: 8.2, lon: 77.2 },
      { lat: 10.0, lon: 77.0 },
      { lat: 11.5, lon: 76.5 },
      { lat: 12.5, lon: 77.0 }
    ],
    color: '#9d174d'
  },
  {
    id: 'ap_telangana',
    name: 'Andhra Pradesh & Telangana',
    points: [
      { lat: 19.0, lon: 78.0 },
      { lat: 19.0, lon: 80.0 },
      { lat: 18.5, lon: 80.0 },
      { lat: 18.5, lon: 84.0 },
      { lat: 16.0, lon: 81.0 },
      { lat: 13.5, lon: 80.2 },
      { lat: 13.5, lon: 78.5 },
      { lat: 15.0, lon: 76.5 },
      { lat: 16.5, lon: 78.0 }
    ],
    color: '#a21caf'
  },
  {
    id: 'bihar_jharkhand',
    name: 'Bihar & Jharkhand',
    points: [
      { lat: 27.5, lon: 84.0 },
      { lat: 26.5, lon: 88.0 },
      { lat: 24.5, lon: 88.0 },
      { lat: 22.0, lon: 87.0 },
      { lat: 22.0, lon: 84.0 },
      { lat: 24.0, lon: 83.0 },
      { lat: 25.0, lon: 83.0 }
    ],
    color: '#b91c1c'
  },
  {
    id: 'chhattisgarh',
    name: 'Chhattisgarh',
    points: [
      { lat: 24.0, lon: 83.0 },
      { lat: 22.0, lon: 84.0 },
      { lat: 21.0, lon: 83.0 },
      { lat: 18.0, lon: 81.5 },
      { lat: 18.5, lon: 80.0 },
      { lat: 20.0, lon: 80.5 },
      { lat: 22.0, lon: 81.5 }
    ],
    color: '#c2410c'
  },
  {
    id: 'odisha',
    name: 'Odisha',
    points: [
      { lat: 22.5, lon: 84.0 },
      { lat: 22.5, lon: 87.0 },
      { lat: 21.5, lon: 87.0 },
      { lat: 20.0, lon: 86.0 },
      { lat: 18.5, lon: 84.0 },
      { lat: 18.0, lon: 81.5 },
      { lat: 21.0, lon: 83.0 }
    ],
    color: '#b45309'
  },
  {
    id: 'west_bengal',
    name: 'West Bengal',
    points: [
      { lat: 27.2, lon: 88.0 },
      { lat: 26.5, lon: 89.5 },
      { lat: 25.5, lon: 88.0 },
      { lat: 24.5, lon: 88.0 },
      { lat: 22.0, lon: 89.0 },
      { lat: 21.5, lon: 87.0 },
      { lat: 22.5, lon: 87.0 },
      { lat: 24.5, lon: 86.0 }
    ],
    color: '#4338ca'
  },
  {
    id: 'northeast',
    name: 'Northeast States',
    points: [
      { lat: 28.0, lon: 96.0 },
      { lat: 28.0, lon: 97.0 },
      { lat: 27.0, lon: 97.0 },
      { lat: 24.0, lon: 94.0 },
      { lat: 22.0, lon: 93.0 },
      { lat: 23.0, lon: 91.5 },
      { lat: 25.0, lon: 90.0 },
      { lat: 26.0, lon: 90.0 },
      { lat: 27.5, lon: 88.5 },
      { lat: 27.5, lon: 92.0 },
      { lat: 28.2, lon: 94.0 }
    ],
    color: '#0284c7'
  }
];

// Outer boundary path coordinates representing the proper International border of India
const INDIA_INTERNATIONAL_BORDER = [
  { lat: 37.0, lon: 74.5 },
  { lat: 37.0, lon: 76.0 },
  { lat: 36.0, lon: 79.0 },
  { lat: 34.0, lon: 79.5 },
  { lat: 32.5, lon: 78.0 },
  { lat: 31.0, lon: 79.0 },
  { lat: 30.0, lon: 81.0 },
  { lat: 29.0, lon: 80.0 },
  { lat: 28.5, lon: 81.5 },
  { lat: 27.5, lon: 84.0 },
  { lat: 27.5, lon: 88.5 },
  { lat: 28.0, lon: 92.0 },
  { lat: 28.2, lon: 94.0 },
  { lat: 28.0, lon: 96.0 },
  { lat: 28.0, lon: 97.0 },
  { lat: 27.0, lon: 97.0 },
  { lat: 24.0, lon: 94.0 },
  { lat: 22.0, lon: 93.0 },
  { lat: 23.0, lon: 91.5 },
  { lat: 24.5, lon: 88.0 },
  { lat: 22.0, lon: 89.0 },
  { lat: 21.5, lon: 87.0 },
  { lat: 20.0, lon: 86.0 },
  { lat: 18.5, lon: 84.0 },
  { lat: 16.0, lon: 81.0 },
  { lat: 13.5, lon: 80.2 },
  { lat: 11.0, lon: 79.8 },
  { lat: 9.2, lon: 79.0 },
  { lat: 8.2, lon: 77.2 },
  { lat: 9.0, lon: 76.5 },
  { lat: 11.0, lon: 75.5 },
  { lat: 12.5, lon: 75.0 },
  { lat: 15.0, lon: 74.0 },
  { lat: 19.0, lon: 72.8 },
  { lat: 20.0, lon: 72.8 },
  { lat: 21.0, lon: 72.0 },
  { lat: 22.5, lon: 70.0 },
  { lat: 23.0, lon: 68.5 },
  { lat: 24.0, lon: 68.5 },
  { lat: 24.5, lon: 71.5 },
  { lat: 27.0, lon: 69.5 },
  { lat: 30.0, lon: 72.5 },
  { lat: 30.5, lon: 74.0 },
  { lat: 32.5, lon: 74.0 },
  { lat: 33.5, lon: 74.0 },
  { lat: 35.0, lon: 73.5 }
];

const SECTOR_BADGES = [
  {
    id: 'energy',
    title: 'Renewable Energy',
    subtitle: 'Lights & Power Grid',
    category: 'Lights',
    stateId: 'rajasthan',
    lat: 27.0,
    lon: 73.0,
    badgeX: 110,
    badgeY: 100,
    anchorAlign: 'left',
    iconColor: 'text-amber-400',
    bgColor: 'from-amber-500/25 to-amber-950/10'
  },
  {
    id: 'corridor',
    title: 'Industrial Corridors',
    subtitle: 'Smart Waste Logistics',
    category: 'Waste',
    stateId: 'gujarat',
    lat: 23.0,
    lon: 71.5,
    badgeX: 110,
    badgeY: 210,
    anchorAlign: 'left',
    iconColor: 'text-rose-450',
    bgColor: 'from-rose-500/25 to-rose-950/10'
  },
  {
    id: 'infra',
    title: 'Infrastructure & Link',
    subtitle: 'Road & Transportation',
    category: 'Roads',
    stateId: 'maharashtra',
    lat: 19.5,
    lon: 74.5,
    badgeX: 110,
    badgeY: 320,
    anchorAlign: 'left',
    iconColor: 'text-indigo-400',
    bgColor: 'from-indigo-500/25 to-indigo-950/10'
  },
  {
    id: 'agriculture',
    title: 'Modern Agriculture',
    subtitle: 'Drainage & Waterways',
    category: 'Water',
    stateId: 'punjab_haryana_delhi',
    lat: 31.0,
    lon: 75.5,
    badgeX: 690,
    badgeY: 100,
    anchorAlign: 'right',
    iconColor: 'text-sky-400',
    bgColor: 'from-sky-500/25 to-sky-950/10'
  },
  {
    id: 'human',
    title: 'Human Capital',
    subtitle: 'Safety & Public Zones',
    category: 'Safety',
    stateId: 'west_bengal',
    lat: 23.5,
    lon: 87.5,
    badgeX: 690,
    badgeY: 210,
    anchorAlign: 'right',
    iconColor: 'text-emerald-450',
    bgColor: 'from-emerald-500/25 to-emerald-950/10'
  },
  {
    id: 'tech',
    title: 'Tech & Innovation',
    subtitle: 'Smart Parks & IoT',
    category: 'Parks',
    stateId: 'karnataka',
    lat: 13.5,
    lon: 76.5,
    badgeX: 690,
    badgeY: 320,
    anchorAlign: 'right',
    iconColor: 'text-purple-400',
    bgColor: 'from-purple-500/25 to-purple-950/10'
  }
];

export default function MockMap({ reports, selectedReportId, onSelectReport, userCoords }: MockMapProps) {
  const width = 800;
  const height = 480;

  // Map Engine selection
  const [mapEngine, setMapEngine] = useState<'vector' | 'google'>('google'); // Default to google! Beautiful!

  // Density Heatmap layer switch state
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  // Navigation, 3D and zoom states
  const [zoom, setZoom] = useState<number>(1);
  const [currentView, setCurrentView] = useState<'india' | 'city'>('india'); 
  const [selectedCityId, setSelectedCityId] = useState<string>('delhi');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hoveredCoords, setHoveredCoords] = useState<{ lat: number; lon: number } | null>(null);
  
  // 3D Dimension States
  const [is3dMode, setIs3dMode] = useState<boolean>(true);
  const [pitch, setPitch] = useState<number>(55); // rotateX
  const [yaw, setYaw] = useState<number>(0);     // rotateY
  const [roll, setRoll] = useState<number>(-12);  // rotateZ
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const [hoveredStateId, setHoveredStateId] = useState<string | null>(null);
  const [hoveredBadgeId, setHoveredBadgeId] = useState<string | null>(null);
  const [selectedSector, setSelectedSector] = useState<string | null>(null);

  const activeStateId = useMemo(() => {
    if (hoveredStateId) return hoveredStateId;
    if (hoveredBadgeId) {
      const badge = SECTOR_BADGES.find(b => b.id === hoveredBadgeId);
      if (badge) return badge.stateId;
    }
    return null;
  }, [hoveredStateId, hoveredBadgeId]);

  // Auto-Orbit animation effect
  useEffect(() => {
    if (!isRotating || !is3dMode) return;
    const interval = setInterval(() => {
      setRoll(r => {
        const next = r + 0.3;
        return next > 360 ? next - 360 : next;
      });
    }, 30);
    return () => clearInterval(interval);
  }, [isRotating, is3dMode]);

  // Dynamic search matching
  const filteredCities = useMemo(() => {
    if (!searchQuery) return INDIAN_CITIES;
    return INDIAN_CITIES.filter(
      c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           c.state.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Current active city info
  const activeCity = useMemo(() => {
    return INDIAN_CITIES.find(c => c.id === selectedCityId) || INDIAN_CITIES[0];
  }, [selectedCityId]);

  // Map Boundary Scales:
  const indiaMinLat = 6.0;
  const indiaMaxLat = 37.0;
  const indiaMinLon = 67.0;
  const indiaMaxLon = 98.0;

  const getCityBounds = (city: typeof INDIAN_CITIES[number]) => {
    return {
      minLat: city.lat - 0.05,
      maxLat: city.lat + 0.05,
      minLon: city.lon - 0.06,
      maxLon: city.lon + 0.06
    };
  };

  const project = (lat: number, lon: number) => {
    if (currentView === 'india') {
      let x = ((lon - indiaMinLon) / (indiaMaxLon - indiaMinLon)) * width;
      let y = (1 - (lat - indiaMinLat) / (indiaMaxLat - indiaMinLat)) * height;
      
      const midX = width / 2;
      const midY = height / 2;
      x = midX + (x - midX) * zoom;
      y = midY + (y - midY) * zoom;
      return { x, y };
    } else {
      const bounds = getCityBounds(activeCity);
      let x = ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * width;
      let y = (1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * height;

      const midX = width / 2;
      const midY = height / 2;
      x = midX + (x - midX) * zoom;
      y = midY + (y - midY) * zoom;
      return { x, y };
    }
  };

  const deproject = (x: number, y: number) => {
    const midX = width / 2;
    const midY = height / 2;
    const unzoomedX = midX + (x - midX) / zoom;
    const unzoomedY = midY + (y - midY) / zoom;

    if (currentView === 'india') {
      const lon = indiaMinLon + (unzoomedX / width) * (indiaMaxLon - indiaMinLon);
      const lat = indiaMinLat + (1 - unzoomedY / height) * (indiaMaxLat - indiaMinLat);
      return { lat, lon };
    } else {
      const bounds = getCityBounds(activeCity);
      const lon = bounds.minLon + (unzoomedX / width) * (bounds.maxLon - bounds.minLon);
      const lat = bounds.minLat + (1 - unzoomedY / height) * (bounds.maxLat - bounds.minLat);
      return { lat, lon };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;
    
    const { lat, lon } = deproject(clickX, clickY);
    setHoveredCoords({ lat, lon });
  };

  const handleMouseLeave = () => {
    setHoveredCoords(null);
  };

  const handleFocusCity = (cityId: string) => {
    setSelectedCityId(cityId);
    setCurrentView('city');
    setZoom(1); 
  };

  const selectedReport = useMemo(() => {
    return reports.find(r => r.id === selectedReportId) || null;
  }, [reports, selectedReportId]);

  // Count reports by city
  const cityReportCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    INDIAN_CITIES.forEach(c => { counts[c.id] = 0; });
    
    reports.forEach(r => {
      let closestCity = 'delhi';
      let minDist = 999999;
      
      INDIAN_CITIES.forEach(c => {
        const d = Math.pow(r.latitude - c.lat, 2) + Math.pow(r.longitude - c.lon, 2);
        if (d < minDist) {
          minDist = d;
          closestCity = c.id;
        }
      });
      
      if (minDist < 1.5) {
        counts[closestCity] = (counts[closestCity] || 0) + 1;
      }
    });
    return counts;
  }, [reports]);

  // Counts active stats overall
  const counts = reports.reduce(
    (acc, cur) => {
      acc[cur.status] = (acc[cur.status] || 0) + 1;
      return acc;
    },
    { active: 0, verified: 0, resolved: 0 } as Record<string, number>
  );

  const sectorReportCounts = useMemo(() => {
    const countsMap: Record<string, number> = {};
    SECTOR_BADGES.forEach(b => {
      countsMap[b.id] = reports.filter(r => r.category === b.category).length;
    });
    return countsMap;
  }, [reports]);

  const filteredReports = useMemo(() => {
    if (!selectedSector) return reports;
    const badge = SECTOR_BADGES.find(b => b.id === selectedSector);
    if (!badge) return reports;
    return reports.filter(r => r.category === badge.category);
  }, [reports, selectedSector]);

  const getBadgeIcon = (id: string) => {
    switch (id) {
      case 'energy': return <Zap className="w-3.5 h-3.5" />;
      case 'corridor': return <Cpu className="w-3.5 h-3.5" />;
      case 'infra': return <Train className="w-3.5 h-3.5" />;
      case 'agriculture': return <Sprout className="w-3.5 h-3.5" />;
      case 'human': return <GraduationCap className="w-3.5 h-3.5" />;
      case 'tech': return <Cpu className="w-3.5 h-3.5" />;
      default: return <Sparkles className="w-3.5 h-3.5" />;
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Roads': return <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
      case 'Water': return <Droplet className="w-3.5 h-3.5 text-indigo-400" />;
      case 'Waste': return <Trash2 className="w-3.5 h-3.5 text-rose-400" />;
      case 'Lights': return <Lightbulb className="w-3.5 h-3.5 text-yellow-300" />;
      case 'Parks': return <Trees className="w-3.5 h-3.5 text-emerald-400" />;
      case 'Safety': return <Shield className="w-3.5 h-3.5 text-sky-400" />;
      default: return <MapPin className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  // Convert array of lat/lon points to SVG polygon path string
  const getSvgPointsString = (points: Array<{ lat: number; lon: number }>) => {
    return points.map(p => {
      const proj = project(p.lat, p.lon);
      return `${proj.x},${proj.y}`;
    }).join(' ');
  };

  const currentHoveredStateName = useMemo(() => {
    if (!hoveredStateId) return null;
    return STATE_BOUNDARIES.find(s => s.id === hoveredStateId)?.name || null;
  }, [hoveredStateId]);

  return (
    <div 
      className={`relative bg-[#05080f] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 ${
        isFullscreen ? 'fixed inset-4 z-[9999] bg-[#05080f]/98 backdrop-blur-md' : 'w-full'
      }`} 
      id="mock-map-container"
    >
      
      {/* Search and Navigation Ribbon */}
      <div className="bg-slate-900/90 border-b border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3 z-30 relative">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-950 p-1.5 rounded-lg border border-indigo-900">
            <Globe className="w-4 h-4 text-indigo-400 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold text-slate-250 uppercase tracking-wider leading-none">
                CivicHelper 3D Grid
              </span>
              <span className="text-[8px] font-bold bg-indigo-500/25 border border-indigo-500/50 text-indigo-300 px-1 rounded-full animate-pulse uppercase">
                Isometric v2.1
              </span>
            </div>
            <span className="text-[9px] font-mono text-slate-500 block mt-0.5">
              Holographic telemetry, accurate boundaries & multi-layered depth
            </span>
          </div>
        </div>

        {/* Map Engine Selection Controls */}
        <div className="flex items-center space-x-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-850">
          <button
            type="button"
            onClick={() => setMapEngine('vector')}
            className={`px-3 py-1 text-[10px] font-mono font-bold rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
              mapEngine === 'vector' 
                ? 'bg-indigo-600 text-white shadow-lg' 
                : 'text-slate-400 hover:text-slate-250'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3D Vector Grid</span>
          </button>
          
          <button
            type="button"
            onClick={() => setMapEngine('google')}
            className={`px-3 py-1 text-[10px] font-mono font-bold rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
              mapEngine === 'google' 
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg' 
                : 'text-slate-400 hover:text-slate-250'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>🌐 Live Google Map</span>
          </button>
        </div>

        {/* 3D and 2D Projection Mode Controls (Only relevant for Vector engine) */}
        {mapEngine === 'vector' && (
          <div className="flex items-center space-x-2 bg-slate-950/80 p-1 rounded-xl border border-slate-850">
            <button
              type="button"
              onClick={() => { setIs3dMode(true); }}
              className={`px-3 py-1 text-[10px] font-mono font-bold rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
                is3dMode 
                  ? 'bg-indigo-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3D Perspective</span>
            </button>
            
            <button
              type="button"
              onClick={() => { setIs3dMode(false); }}
              className={`px-3 py-1 text-[10px] font-mono font-bold rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
                !is3dMode 
                  ? 'bg-slate-800 text-white' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Flat Ortho</span>
            </button>
          </div>
        )}

        {/* Density Heatmap Layer Toggle */}
        <div className="flex items-center space-x-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-850">
          <button
            type="button"
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1 text-[10px] font-mono font-bold rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
              showHeatmap 
                ? 'bg-rose-950/60 border border-rose-500/50 text-rose-300 shadow-[0_0_10px_rgba(239,68,68,0.2)]' 
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
            title="Toggle Density Heatmap Layer"
          >
            <Radio className={`w-3.5 h-3.5 ${showHeatmap ? 'animate-pulse text-rose-400' : ''}`} />
            <span>{showHeatmap ? 'Heatmap: Active' : 'Heatmap: Off'}</span>
          </button>
        </div>

        {/* Navigation Selector Button Group */}
        <div className="flex items-center space-x-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-850">
          <button
            type="button"
            onClick={() => { setCurrentView('india'); setZoom(1); }}
            className={`px-2.5 py-1 text-[10px] font-mono font-semibold rounded-lg flex items-center space-x-1 transition-all cursor-pointer ${
              currentView === 'india' 
                ? 'bg-slate-800 text-slate-100' 
                : 'text-slate-450 hover:text-slate-200'
            }`}
          >
            <span>India National</span>
          </button>
          
          <button
            type="button"
            onClick={() => { setCurrentView('city'); setZoom(1.5); }}
            className={`px-2.5 py-1 text-[10px] font-mono font-semibold rounded-lg flex items-center space-x-1 transition-all cursor-pointer ${
              currentView === 'city' 
                ? 'bg-slate-800 text-slate-100' 
                : 'text-slate-450 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-3 h-3" />
            <span>{activeCity.name} Local</span>
          </button>
        </div>

        {/* Dynamic Search Box */}
        <div className="relative min-w-[180px]">
          <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
            <Search className="w-3.5 h-3.5 text-slate-500" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search city/state..."
            className="w-full bg-slate-950 text-[11px] text-slate-200 rounded-xl pl-8 pr-3 py-1.5 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
          />
          {searchQuery && (
            <div className="absolute top-9 left-0 right-0 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-1 z-50 max-h-48 overflow-y-auto">
              {filteredCities.length > 0 ? (
                filteredCities.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => { handleFocusCity(c.id); setSearchQuery(''); }}
                    className="w-full text-left p-1.5 hover:bg-slate-900 rounded-lg text-[10px] font-mono text-slate-350 flex justify-between items-center cursor-pointer"
                  >
                    <span>{c.name} ({c.state})</span>
                    <span className="text-[8px] bg-slate-900 text-indigo-400 border border-slate-850 px-1 py-0.2 rounded font-bold">
                      {cityReportCounts[c.id]} issues
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-2 text-center text-[9px] font-mono text-slate-600">No matching cities found</div>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedSector && (
        <div className="bg-indigo-950/65 border-b border-indigo-900/40 px-4 py-2 flex items-center justify-between text-[11px] font-mono text-indigo-200 z-20 relative animate-fade-in">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
            <span className="text-slate-450 uppercase font-semibold">Spotlight Focus:</span>
            <span className="font-bold text-indigo-300 uppercase">
              {SECTOR_BADGES.find(b => b.id === selectedSector)?.title}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Department:</span>
            <span className="font-semibold text-slate-300">
              {SECTOR_BADGES.find(b => b.id === selectedSector)?.category}
            </span>
          </div>
          <button 
            type="button"
            onClick={() => setSelectedSector(null)}
            className="px-2 py-0.5 bg-indigo-900/40 hover:bg-indigo-800/85 border border-indigo-700/60 rounded text-[9px] font-bold text-indigo-300 transition-colors cursor-pointer flex items-center space-x-1"
          >
            <X className="w-2.5 h-2.5" />
            <span>Clear Focus</span>
          </button>
        </div>
      )}

      {/* Main Map Canvas and Side Info Board Row */}
      {mapEngine === 'google' ? (
        <div className="p-3 animate-fade-in">
          <LiveGoogleMap 
            reports={reports}
            selectedReportId={selectedReportId}
            onSelectReport={onSelectReport}
            userCoords={userCoords}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12">
        
        {/* Navigation Sidebar of States & Cities (3 columns) */}
        <div className="lg:col-span-3 bg-slate-950 border-r border-slate-850 p-3 space-y-3.5 max-h-[500px] overflow-y-auto font-mono text-xs">
          
          {/* 3D Perspective Controls Widget */}
          {is3dMode && (
            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-2.5 space-y-2.5">
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                <span>3D Spatial Controls</span>
              </span>
              
              <div className="space-y-2 text-[10px]">
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Pitch (X): {pitch}°</span>
                    <button onClick={() => setPitch(55)} className="text-[8px] text-slate-500 hover:text-slate-350">Reset</button>
                  </div>
                  <input 
                    type="range" min="30" max="75" value={pitch} 
                    onChange={(e) => setPitch(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Yaw (Y): {yaw}°</span>
                    <button onClick={() => setYaw(0)} className="text-[8px] text-slate-500 hover:text-slate-350">Reset</button>
                  </div>
                  <input 
                    type="range" min="-30" max="30" value={yaw} 
                    onChange={(e) => setYaw(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Roll (Z): {roll.toFixed(0)}°</span>
                    <button onClick={() => setRoll(-12)} className="text-[8px] text-slate-500 hover:text-slate-350">Reset</button>
                  </div>
                  <input 
                    type="range" min="-90" max="90" value={roll} 
                    onChange={(e) => setRoll(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>
              </div>

              {/* Rotate and sweep settings */}
              <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px]">
                <span className="text-slate-500">Auto Orbit Rotate</span>
                <button
                  onClick={() => setIsRotating(!isRotating)}
                  className={`px-2 py-0.5 rounded font-bold text-[9px] flex items-center space-x-1 border ${
                    isRotating 
                      ? 'bg-indigo-950/60 text-indigo-400 border-indigo-850 animate-pulse' 
                      : 'bg-slate-950 text-slate-500 border-slate-900 hover:text-slate-300'
                  }`}
                >
                  <RotateCw className={`w-3 h-3 ${isRotating ? 'animate-spin-slow' : ''}`} />
                  <span>{isRotating ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              <span>Sectors & Nodes</span>
            </span>
            <span className="text-[8px] text-indigo-400 font-bold">{INDIAN_CITIES.length} Live Cities</span>
          </div>

          {/* Scrolling active Indian Cities feed */}
          <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1">
            {INDIAN_CITIES.map(c => {
              const count = cityReportCounts[c.id] || 0;
              const isSelected = selectedCityId === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => handleFocusCity(c.id)}
                  className={`w-full text-left px-2 py-1.5 rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                    isSelected 
                      ? 'bg-indigo-950/40 border-indigo-500/80 text-white' 
                      : 'bg-slate-900/30 border-slate-850/50 text-slate-450 hover:text-slate-200 hover:bg-slate-900/50'
                  }`}
                >
                  <div className="space-y-0.5 truncate pr-1">
                    <span className="font-bold text-[10px] block leading-none">{c.name}</span>
                    <span className="text-[8px] text-slate-500 leading-none">{c.state}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    {count > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                    )}
                    <span className={`px-1 py-0.2 rounded text-[8px] font-mono font-bold ${
                      count > 0 ? 'bg-rose-950/60 text-rose-400 border border-rose-900' : 'bg-slate-950 text-slate-600'
                    }`}>
                      {count}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick HUD State overview */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-2.5 space-y-1.5 text-[10px] text-slate-500">
            <span className="font-bold text-slate-400 uppercase block text-[8px] tracking-wide">3D Grid Telemetry</span>
            <p className="leading-relaxed text-[9px]">
              {currentHoveredStateName ? (
                <span className="text-emerald-400 font-bold block">FOCUS: {currentHoveredStateName.toUpperCase()}</span>
              ) : (
                <span>HOVER OVER STATES TO EXTRUDE AND HIGHLIGHT DISTRICT BORDERS</span>
              )}
              International boundaries are highlighted with bold dual-layered neon tracers.
            </p>
          </div>
        </div>

        {/* SVG Interactive Canvas Box (9 columns) */}
        <div className="lg:col-span-9 relative overflow-hidden flex flex-col justify-between">
          
          {/* Telemetry coordinate display in top corner */}
          {hoveredCoords && (
            <div className="absolute top-2 left-2 z-20 flex items-center space-x-2 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[9px] font-mono text-indigo-400 border border-slate-800">
              <Compass className="w-3.5 h-3.5 text-indigo-400 animate-spin-slow" />
              <div>
                <span className="block text-[8px] text-slate-500 leading-none">GPS MATRIX</span>
                <span className="font-bold">LAT: {hoveredCoords.lat.toFixed(4)}° / LON: {hoveredCoords.lon.toFixed(4)}°</span>
              </div>
            </div>
          )}

          {/* Canvas View Controls Floating Overlay */}
          <div className="absolute top-2 right-2 z-20 flex items-center space-x-1.5 bg-slate-950/90 backdrop-blur-md p-1 rounded-xl border border-slate-850">
            <button 
              onClick={() => setZoom(z => Math.min(z + 0.25, 4))}
              className="p-1 rounded hover:bg-slate-800 text-slate-450 hover:text-white transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => setZoom(z => Math.max(z - 0.25, 0.5))}
              className="p-1 rounded hover:bg-slate-800 text-slate-450 hover:text-white transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => { setZoom(1); setPitch(55); setYaw(0); setRoll(-12); }}
              className="p-1 rounded hover:bg-slate-800 text-slate-450 hover:text-white transition-colors cursor-pointer"
              title="Reset Viewport"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-slate-800" />
            <button 
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1 rounded hover:bg-slate-800 text-slate-450 hover:text-white transition-colors cursor-pointer"
              title={isFullscreen ? "Minimize" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* SVG Map Projection Window */}
          <div 
            className={`relative overflow-hidden bg-[#03060a] ${isFullscreen ? 'h-[calc(100vh-140px)]' : 'aspect-[16/10]'}`}
            style={{ perspective: '1400px' }}
          >
            {/* Holographic background coordinate grid system */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

            {/* Sweep tracer line simulation */}
            <div className="absolute inset-y-0 w-1 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent animate-sweep pointer-events-none" />

            {/* 3D Perspectived Transforming Element wrapper */}
            <div
              className="w-full h-full transition-transform duration-700 ease-out"
              style={
                is3dMode 
                  ? {
                      transform: `rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg) translateZ(0px)`,
                      transformStyle: 'preserve-3d',
                    }
                  : undefined
              }
            >
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-full cursor-crosshair select-none overflow-visible"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                {/* SVG DEFINITIONS & GRADIENTS */}
                <defs>
                  <linearGradient id="stateExtrusionGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#020617" stopOpacity={0.95} />
                  </linearGradient>

                  <linearGradient id="activeStateGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#312e81" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.15} />
                  </linearGradient>

                  <linearGradient id="intlBorderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>

                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  
                  <filter id="lightGlow" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>

                  {/* Density Heatmap Radial Gradients */}
                  <radialGradient id="heatmapGlowLow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#eab308" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient id="heatmapGlowMedium" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f97316" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#ef4444" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient id="heatmapGlowHigh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#b91c1c" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* BACKGROUND LAT/LON RADAR CIRCLES */}
                <g opacity="0.15">
                  <circle cx={width/2} cy={height/2} r={180} fill="none" stroke="#4f46e5" strokeWidth="0.5" strokeDasharray="3 3" />
                  <circle cx={width/2} cy={height/2} r={320} fill="none" stroke="#4f46e5" strokeWidth="0.5" strokeDasharray="5 5" />
                  <line x1={0} y1={height/2} x2={width} y2={height/2} stroke="#4f46e5" strokeWidth="0.5" strokeDasharray="4 4" />
                  <line x1={width/2} y1={0} x2={width/2} y2={height} stroke="#4f46e5" strokeWidth="0.5" strokeDasharray="4 4" />
                </g>

                {currentView === 'india' ? (
                  // 1. NATIONAL INDIA DETAILED VECTOR BORDERS AND STATES
                  <g style={{ transformStyle: 'preserve-3d' }}>
                    
                    {/* A. 3D EXTRUSION DEPTH (Only rendered if in 3D perspective mode) */}
                    {is3dMode && (
                      <g opacity="0.8" transform="translate(0, 16)" style={{ transform: 'translateZ(-16px)' }}>
                        {/* Shadow base extrusion of the whole India Peninsula */}
                        <polygon
                          points={INDIA_INTERNATIONAL_BORDER.map(p => {
                            const proj = project(p.lat, p.lon);
                            return `${proj.x},${proj.y}`;
                          }).join(' ')}
                          fill="url(#stateExtrusionGrad)"
                          stroke="#1e1b4b"
                          strokeWidth="2.5"
                        />
                        
                        {/* Extruded State divisions */}
                        {STATE_BOUNDARIES.map(st => (
                          <polygon
                            key={`ext-${st.id}`}
                            points={getSvgPointsString(st.points)}
                            fill="#030712"
                            fillOpacity="0.4"
                            stroke="#111827"
                            strokeWidth="1"
                          />
                        ))}
                      </g>
                    )}

                    {/* B. DETAILED STATE DIVISION POLYGONS */}
                    <g style={{ transform: 'translateZ(0px)' }}>
                      {STATE_BOUNDARIES.map(st => {
                        const isHovered = st.id === activeStateId;
                        return (
                          <polygon
                            key={st.id}
                            points={getSvgPointsString(st.points)}
                            fill={isHovered ? 'url(#activeStateGrad)' : '#070c17'}
                            fillOpacity={isHovered ? 0.95 : 0.45}
                            stroke={isHovered ? '#818cf8' : '#1e293b'}
                            strokeWidth={isHovered ? 1.8 : 0.8}
                            strokeDasharray={isHovered ? 'none' : '3 2'}
                            className="transition-all duration-300 cursor-pointer"
                            onMouseEnter={() => setHoveredStateId(st.id)}
                            onMouseLeave={() => setHoveredStateId(null)}
                          />
                        );
                      })}
                    </g>

                    {/* C. INDEPENDENT PROPER INTERNATIONAL BORDER LINE (Neon Glow) */}
                    <g style={{ transform: 'translateZ(2px)' }}>
                      {/* Dual-layered stroke to give glowing cyberpunk neon effect */}
                      <polygon
                        points={INDIA_INTERNATIONAL_BORDER.map(p => {
                          const proj = project(p.lat, p.lon);
                          return `${proj.x},${proj.y}`;
                        }).join(' ')}
                        fill="none"
                        stroke="#4338ca"
                        strokeWidth="3.5"
                        opacity="0.3"
                        filter="url(#glow)"
                      />
                      <polygon
                        points={INDIA_INTERNATIONAL_BORDER.map(p => {
                          const proj = project(p.lat, p.lon);
                          return `${proj.x},${proj.y}`;
                        }).join(' ')}
                        fill="none"
                        stroke="url(#intlBorderGrad)"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* D. SECTOR CENTERS / RADAR SIGNAL BEACONS */}
                    {STATE_BOUNDARIES.map((st, i) => {
                      // Calculate geographic centroid
                      const latSum = st.points.reduce((acc, curr) => acc + curr.lat, 0);
                      const lonSum = st.points.reduce((acc, curr) => acc + curr.lon, 0);
                      const centroid = project(latSum / st.points.length, lonSum / st.points.length);
                      const isHovered = st.id === activeStateId;

                      if (isHovered) {
                        return (
                          <g key={`beacon-${st.id}`} transform={`translate(${centroid.x}, ${centroid.y})`} style={{ transform: 'translateZ(8px)' }} pointerEvents="none">
                            <circle cx="0" cy="0" r="16" fill="none" stroke="#6366f1" strokeWidth="0.8" opacity="0.6" className="animate-pulse" />
                            <circle cx="0" cy="0" r="28" fill="none" stroke="#818cf8" strokeWidth="0.5" opacity="0.3" className="animate-ping" />
                          </g>
                        );
                      }
                      return null;
                    })}

                    {/* D_HEATMAP. NATIONAL DENSITY HEATMAP LAYER */}
                    {showHeatmap && (
                      <g style={{ transform: 'translateZ(3px)' }} pointerEvents="none">
                        {INDIAN_CITIES.map(c => {
                          const cProj = project(c.lat, c.lon);
                          const count = cityReportCounts[c.id] || 0;
                          if (count === 0) return null;

                          let gradientId = "heatmapGlowLow";
                          let radius = 20 + count * 6;
                          if (count >= 5) {
                            gradientId = "heatmapGlowHigh";
                          } else if (count >= 2) {
                            gradientId = "heatmapGlowMedium";
                          }

                          return (
                            <g key={`heatmap-nat-${c.id}`} className="mix-blend-screen">
                              {/* Central core */}
                              <circle 
                                cx={cProj.x} 
                                cy={cProj.y} 
                                r={radius} 
                                fill={`url(#${gradientId})`} 
                                opacity="0.8" 
                              />
                              {/* Glowing outer aura */}
                              <circle 
                                cx={cProj.x} 
                                cy={cProj.y} 
                                r={radius * 1.5} 
                                fill={`url(#${gradientId})`} 
                                opacity="0.3" 
                                className="animate-pulse"
                              />
                            </g>
                          );
                        })}
                      </g>
                    )}

                    {/* E. CITIES HOLOGRAPHIC ANCHOR NODES */}
                    {INDIAN_CITIES.map(c => {
                      const cProj = project(c.lat, c.lon);
                      const isFocus = selectedCityId === c.id;
                      const count = cityReportCounts[c.id] || 0;
                      
                      return (
                        <g 
                          key={c.id} 
                          className="cursor-pointer group" 
                          onClick={() => handleFocusCity(c.id)}
                          style={{ transform: isFocus ? 'translateZ(12px)' : 'translateZ(4px)' }}
                        >
                          {/* Anchor core pulse */}
                          <circle 
                            cx={cProj.x} 
                            cy={cProj.y} 
                            r={isFocus ? 8 * zoom : 4.5 * zoom} 
                            fill={count > 0 ? '#f43f5e' : '#6366f1'} 
                            fillOpacity={isFocus ? 0.9 : 0.6} 
                            stroke={isFocus ? '#ffffff' : '#4f46e5'} 
                            strokeWidth={isFocus ? 1.5 : 0.8} 
                          />
                          <circle cx={cProj.x} cy={cProj.y} r={isFocus ? 15 * zoom : 9 * zoom} fill="none" stroke={count > 0 ? '#ef4444' : '#818cf8'} strokeWidth="0.5" opacity="0.5" className="animate-pulse" />
                          
                          {/* Interactive City Label text with background rect on focus */}
                          {isFocus && (
                            <g transform={`translate(${cProj.x - 40}, ${cProj.y - 25})`}>
                              <rect width="80" height="13" rx="3" fill="#020617" stroke="#4f46e5" strokeWidth="0.5" />
                              <text x="40" y="9" fill="#e0e7ff" fontSize="7" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                                {c.name.toUpperCase()}
                              </text>
                            </g>
                          )}
                          
                          {!isFocus && (
                            <text
                              x={cProj.x}
                              y={cProj.y - 7}
                              fill="#94a3b8"
                              fontSize={7}
                              fontFamily="monospace"
                              textAnchor="middle"
                              opacity="0.8"
                              className="group-hover:opacity-100 group-hover:fill-white transition-opacity"
                            >
                              {c.name}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* F. SECTOR GROWTH BADGES (Reference style "INDIA'S GROWTH MAP 2026") */}
                    <g style={{ transform: 'translateZ(15px)' }}>
                      {SECTOR_BADGES.map(badge => {
                        const targetProj = project(badge.lat, badge.lon);
                        const count = sectorReportCounts[badge.id] || 0;
                        const isHovered = activeStateId === badge.stateId || hoveredBadgeId === badge.id;
                        const isSelected = selectedSector === badge.id;

                        // Connection line color based on category/badge
                        const colorMap: Record<string, string> = {
                          energy: '#f59e0b',
                          corridor: '#f43f5e',
                          infra: '#6366f1',
                          agriculture: '#0ea5e9',
                          human: '#10b981',
                          tech: '#a855f7'
                        };
                        const strokeColor = colorMap[badge.id] || '#6366f1';

                        return (
                          <g key={`badge-group-${badge.id}`}>
                            {/* Animated Tracer line connecting the badge to the state centroid */}
                            <path
                              d={`M ${badge.badgeX} ${badge.badgeY} L ${targetProj.x} ${targetProj.y}`}
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth={isHovered || isSelected ? "1.8" : "0.8"}
                              strokeDasharray={isHovered || isSelected ? "none" : "3 3"}
                              opacity={isHovered || isSelected ? 0.9 : 0.3}
                              className="transition-all duration-300 pointer-events-none"
                            />
                            {isHovered && (
                              <circle 
                                cx={targetProj.x} 
                                cy={targetProj.y} 
                                r="4" 
                                fill={strokeColor} 
                                className="animate-ping" 
                              />
                            )}

                            {/* Anchor ring at the target coordinates */}
                            <circle 
                              cx={targetProj.x} 
                              cy={targetProj.y} 
                              r="3" 
                              fill="none" 
                              stroke={strokeColor} 
                              strokeWidth="1.2" 
                            />

                            {/* Badge Card Wrapper using foreignObject for rich styling */}
                            <foreignObject
                              x={badge.badgeX - 80}
                              y={badge.badgeY - 26}
                              width="160"
                              height="52"
                              className="overflow-visible"
                            >
                              <div 
                                className={`p-1.5 bg-slate-950/95 border rounded-lg flex items-center space-x-1.5 text-left cursor-pointer transition-all shadow-lg select-none ${
                                  isSelected 
                                    ? 'border-indigo-400 ring-1 ring-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.55)] scale-105' 
                                    : isHovered 
                                      ? 'border-slate-600 scale-102 shadow-[0_0_8px_rgba(255,255,255,0.15)]' 
                                      : 'border-slate-850 hover:border-slate-750'
                                }`}
                                onMouseEnter={() => setHoveredBadgeId(badge.id)}
                                onMouseLeave={() => setHoveredBadgeId(null)}
                                onClick={() => {
                                  setSelectedSector(selectedSector === badge.id ? null : badge.id);
                                }}
                              >
                                {/* Mini icon representing the infrastructure sector */}
                                <div className={`p-1 rounded bg-slate-900 border border-slate-800/80 shrink-0 ${badge.iconColor}`}>
                                  {getBadgeIcon(badge.id)}
                                </div>
                                
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-bold text-slate-100 truncate tracking-tight">{badge.title}</span>
                                    {count > 0 && (
                                      <span className="text-[6px] px-1 bg-rose-950/70 border border-rose-900/60 text-rose-400 font-mono rounded font-bold">
                                        {count} issues
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[6.5px] text-slate-450 truncate block leading-tight">{badge.subtitle}</span>
                                  {/* Subtitle location indicator */}
                                  <span className="text-[5.5px] text-indigo-400/85 font-mono font-bold block leading-none mt-0.5">
                                    GRID NODE: {STATE_BOUNDARIES.find(s => s.id === badge.stateId)?.name.split('&')[0].toUpperCase()}
                                  </span>
                                </div>
                              </div>
                            </foreignObject>
                          </g>
                        );
                      })}
                    </g>

                  </g>
                ) : (
                  // 2. CITY-LEVEL LOCAL DISTRICT STREET GRID VECTOR
                  <g style={{ transformStyle: 'preserve-3d' }}>
                    
                    {/* Concentric rings represent local district zones */}
                    {(() => {
                      const lProj = project(activeCity.lat, activeCity.lon);
                      return (
                        <g style={{ transform: 'translateZ(2px)' }}>
                          <circle cx={lProj.x} cy={lProj.y} r={40 * zoom} fill="#1e1b4b" fillOpacity="0.15" stroke="#4f46e5" strokeWidth="1" strokeDasharray="4 2" />
                          <circle cx={lProj.x} cy={lProj.y} r={80 * zoom} fill="none" stroke="#101b2e" strokeWidth={5 * zoom} opacity="0.6" />
                          <circle cx={lProj.x} cy={lProj.y} r={120 * zoom} fill="none" stroke="#101b2e" strokeWidth="2" strokeDasharray="8 4" opacity="0.4" />
                          <circle cx={lProj.x} cy={lProj.y} r={180 * zoom} fill="none" stroke="#4f46e5" strokeWidth="0.5" strokeDasharray="1 3" opacity="0.3" />
                          
                          {/* Radial road lines */}
                          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => {
                            const rad = (angle * Math.PI) / 180;
                            const x2 = lProj.x + Math.cos(rad) * 220 * zoom;
                            const y2 = lProj.y + Math.sin(rad) * 220 * zoom;
                            return (
                              <line key={index} x1={lProj.x} y1={lProj.y} x2={x2} y2={y2} stroke="#111930" strokeWidth={1.5 * zoom} opacity="0.5" />
                            );
                          })}

                          {/* Landmark Hologram banner flag */}
                          <g transform={`translate(${lProj.x - 45}, ${lProj.y - 50 * zoom})`} style={{ transform: 'translateZ(10px)' }}>
                            <rect width="90" height="16" rx="4" fill="#020617" stroke="#4f46e5" strokeWidth="1" />
                            <text x="45" y="11" fill="#c7d2fe" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                              📍 {activeCity.landmark.toUpperCase()}
                            </text>
                          </g>
                        </g>
                      );
                    })()}

                    {/* Outer high-precision targeting bounds box */}
                    <path
                      d={`M ${width * 0.05} ${height * 0.1} L ${width * 0.95} ${height * 0.1} L ${width * 0.95} ${height * 0.9} L ${width * 0.05} ${height * 0.9} Z`}
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                      strokeDasharray="12 6"
                      opacity="0.4"
                    />

                    {/* Target Lock grid lines on active selection */}
                    {selectedReport && (
                      <g className="animate-pulse" style={{ transform: 'translateZ(6px)' }}>
                        {(() => {
                          const selProj = project(selectedReport.latitude, selectedReport.longitude);
                          return (
                            <g>
                              <line x1={0} y1={selProj.y} x2={width} y2={selProj.y} stroke="#6366f1" strokeWidth="0.8" strokeDasharray="8 4" opacity="0.6" />
                              <line x1={selProj.x} y1={0} x2={selProj.x} y2={height} stroke="#6366f1" strokeWidth="0.8" strokeDasharray="8 4" opacity="0.6" />
                              <circle cx={selProj.x} cy={selProj.y} r={20 * zoom} fill="none" stroke="#f43f5e" strokeWidth="1.2" strokeDasharray="3 3" />
                              <circle cx={selProj.x} cy={selProj.y} r={36 * zoom} fill="none" stroke="#6366f1" strokeWidth="0.6" opacity="0.4" />
                            </g>
                          );
                        })()}
                      </g>
                    )}

                    {/* LOCAL CITY-LEVEL DENSITY HEATMAP LAYER */}
                    {showHeatmap && (
                      <g style={{ transform: 'translateZ(3px)' }} pointerEvents="none">
                        {filteredReports.map(report => {
                          const rProj = project(report.latitude, report.longitude);
                          let gradientId = "heatmapGlowLow";
                          if (report.severity === 'High') {
                            gradientId = "heatmapGlowHigh";
                          } else if (report.severity === 'Medium') {
                            gradientId = "heatmapGlowMedium";
                          }

                          const radius = 35 * zoom;

                          return (
                            <g key={`heatmap-city-${report.id}`} className="mix-blend-screen">
                              <circle 
                                cx={rProj.x} 
                                cy={rProj.y} 
                                r={radius} 
                                fill={`url(#${gradientId})`} 
                                opacity="0.65" 
                              />
                              <circle 
                                cx={rProj.x} 
                                cy={rProj.y} 
                                r={radius * 1.5} 
                                fill={`url(#${gradientId})`} 
                                opacity="0.2" 
                                className="animate-pulse"
                              />
                            </g>
                          );
                        })}
                      </g>
                    )}

                    {/* Local Sector Coordinates display text */}
                    <text x={20} y={40} fill="#64748b" fontSize="9" fontFamily="monospace" fontWeight="bold" style={{ transform: 'translateZ(4px)' }}>
                      GRID BOUNDS: {activeCity.sector.toUpperCase()}
                    </text>
                    <text x={20} y={52} fill="#475569" fontSize="8" fontFamily="monospace" style={{ transform: 'translateZ(4px)' }}>
                      TELEMETRY RANGE: {(activeCity.lat - 0.04).toFixed(3)}°N to {(activeCity.lat + 0.04).toFixed(3)}°N
                    </text>
                  </g>
                )}
              </svg>

              {/* RENDER DYNAMIC PINS FLOATING IN 3D PERSPECTIVE */}
              {filteredReports.map((report) => {
                const { x, y } = project(report.latitude, report.longitude);
                const isSelected = selectedReportId === report.id;

                // Check viewport bounds
                if (x < -15 || x > width + 15 || y < -15 || y > height + 15) return null;

                // For national view, if not selected, draw a subtle dot
                if (currentView === 'india' && !isSelected) {
                  return (
                    <button
                      key={report.id}
                      onClick={() => onSelectReport(report.id)}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 z-35 bg-indigo-500 w-2.5 h-2.5 rounded-full border border-slate-900 animate-pulse cursor-pointer shadow-[0_0_8px_rgba(99,102,241,0.8)]"
                      style={{ 
                        left: `${x}px`, 
                        top: `${y}px`,
                        transform: is3dMode ? 'translateZ(12px) translate(-50%, -50%)' : 'translate(-50%, -50%)'
                      }}
                      title={report.title}
                    />
                  );
                }

                // Detailed 3D standing hologram pin
                return (
                  <button
                    key={report.id}
                    onClick={() => onSelectReport(isSelected ? null : report.id)}
                    className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-300 cursor-pointer ${
                      isSelected ? 'scale-125' : 'scale-100 hover:scale-110'
                    }`}
                    style={{ 
                      left: `${x}px`, 
                      top: `${y}px`,
                      // Under 3D mode, raise the pins with a vertical offset and 3D depth translation
                      transform: is3dMode 
                        ? `translateZ(${isSelected ? '32px' : '20px'}) translate(-50%, -50%)`
                        : 'translate(-50%, -50%)'
                    }}
                    id={`map-pin-${report.id}`}
                  >
                    <div className="relative flex flex-col items-center">
                      
                      {/* Interactive standing vertical baseline spacer in 3D */}
                      {is3dMode && (
                        <div className="w-0.5 h-6 bg-gradient-to-t from-indigo-500/10 via-indigo-400/50 to-indigo-400 opacity-60 mb-0.5" />
                      )}

                      {/* Pulsing ring */}
                      <span className={`absolute inline-flex h-9 w-9 rounded-xl opacity-60 animate-ping -top-1 ${
                        report.status === 'resolved' ? 'bg-emerald-500/20' : report.status === 'verified' ? 'bg-amber-500/20' : 'bg-rose-500/20'
                      }`} />

                      {/* Pin Container Head */}
                      <div className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all shadow-lg ${
                        isSelected 
                          ? 'bg-indigo-950 border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.9)]' 
                          : `${report.status === 'resolved' ? 'bg-slate-900 border-emerald-900' : report.status === 'verified' ? 'bg-slate-900 border-amber-900' : 'bg-slate-900 border-rose-900'}`
                      }`}>
                        {getCategoryIcon(report.category)}
                      </div>

                      {/* Mini corner state dot */}
                      <span className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-950 shadow-sm ${
                        report.status === 'resolved' ? 'bg-emerald-500' : report.status === 'verified' ? 'bg-amber-500' : 'bg-rose-500'
                      }`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* FLOATING HEATMAP LEGEND HUD */}
            {showHeatmap && (
              <div className="absolute bottom-3 left-3 z-40 bg-slate-950/90 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800/80 font-mono text-[9px] text-slate-400 space-y-1 shadow-xl animate-fade-in pointer-events-none">
                <span className="font-bold text-slate-200 uppercase tracking-wider block text-[8px] mb-0.5">
                  🔥 Incident Density Key
                </span>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_6px_rgba(234,179,8,0.6)] animate-pulse" />
                    <span>Low density</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.6)] animate-pulse" />
                    <span>Medium density</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)] animate-pulse" />
                    <span>High density</span>
                  </div>
                </div>
              </div>
            )}

            {/* FLOATING MEDIA POPUP (For Active Images/Videos on Selected Report) */}
            {selectedReport && (
              <div className="absolute bottom-14 right-3 z-40 bg-slate-950/95 border border-slate-800 rounded-2xl p-4 max-w-sm w-80 shadow-2xl space-y-3 backdrop-blur animate-fade-in text-left">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-wide flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-indigo-400" />
                      <span>Department: {selectedReport.category}</span>
                    </span>
                    <h4 className="text-xs font-sans font-bold text-slate-100 line-clamp-1">{selectedReport.title}</h4>
                  </div>
                  <button 
                    onClick={() => onSelectReport(null)}
                    className="p-1 hover:bg-slate-900 rounded text-slate-500 hover:text-slate-200 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                {/* IMAGE & VIDEO SHOWCASE AREA */}
                {selectedReport.mediaUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-900 aspect-video flex items-center justify-center">
                    {selectedReport.mediaType === 'image' || !selectedReport.mediaType ? (
                      <img 
                        src={selectedReport.mediaUrl} 
                        alt="Incident screenshot" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : selectedReport.mediaType === 'video' ? (
                      <video 
                        src={selectedReport.mediaUrl} 
                        controls 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <div className="p-3 text-center space-y-1">
                        <Music className="w-5 h-5 text-indigo-400 mx-auto animate-pulse" />
                        <span className="text-[9px] font-mono text-slate-400">Audio Voice Note Uplink</span>
                        <audio src={selectedReport.mediaUrl} controls className="h-6 w-full max-w-[200px]" />
                      </div>
                    )}
                    
                    {/* Media Type Floating Indicator */}
                    <div className="absolute bottom-2 left-2 bg-slate-950/80 border border-slate-850 px-2 py-0.5 rounded text-[8px] font-mono text-slate-300 flex items-center gap-1">
                      {selectedReport.mediaType === 'video' ? <Film className="w-2.5 h-2.5 text-indigo-400" /> : <ImageIcon className="w-2.5 h-2.5 text-indigo-400" />}
                      <span>Citizen Upload</span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-850 p-4 text-center bg-slate-900/40 text-[10px] font-mono text-slate-500 space-y-1.5">
                    <AlertCircle className="w-5 h-5 text-slate-600 mx-auto" />
                    <span>No attachment uploaded by reporter.</span>
                    <span className="text-[8px] text-slate-700 block">AI classification ran on citizen's oral description.</span>
                  </div>
                )}

                {/* Stats & Description excerpt */}
                <div className="text-[10px] font-mono space-y-1 bg-slate-900/60 p-2 rounded-lg border border-slate-900">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Urgency:</span>
                    <span className={`font-bold ${selectedReport.severity === 'High' ? 'text-rose-400' : 'text-amber-400'}`}>{selectedReport.severity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Status:</span>
                    <span className="text-slate-300 uppercase font-bold">{selectedReport.status}</span>
                  </div>
                  <p className="text-[9px] text-slate-400 italic line-clamp-2 mt-1 border-t border-slate-950 pt-1">
                    "{selectedReport.description}"
                  </p>
                </div>

                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-slate-500">Telemetry: {selectedReport.latitude.toFixed(4)}°, {selectedReport.longitude.toFixed(4)}°</span>
                  <div className="flex items-center space-x-1 bg-indigo-950/40 border border-indigo-900/40 px-1.5 py-0.5 rounded text-[9px] text-indigo-300">
                    <MessageSquare className="w-3 h-3 text-indigo-400" />
                    <span>{selectedReport.comments.length} Discussion</span>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
      )}

      {/* Map Interactive Ledger Footer */}
      <div className="bg-slate-900/60 border-t border-slate-800 px-4 py-3 flex flex-wrap gap-4 items-center justify-between text-xs font-mono text-slate-400 relative z-20">
        <div className="flex gap-4 flex-wrap">
          <div className="flex items-center space-x-2 bg-slate-950/50 px-2.5 py-1 rounded-lg border border-slate-850">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="font-semibold text-slate-300 text-[11px]">Active Issues ({counts.active})</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-950/50 px-2.5 py-1 rounded-lg border border-slate-850">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="font-semibold text-slate-300 text-[11px]">Verified ({counts.verified})</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-950/50 px-2.5 py-1 rounded-lg border border-slate-850">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-slate-300 text-[11px]">Resolved ({counts.resolved})</span>
          </div>
        </div>

        {/* Selected nodes summary bar */}
        <div className="text-[10px] text-slate-500 flex items-center space-x-1.5">
          {selectedReport ? (
            <span className="text-indigo-400 font-bold uppercase tracking-wider flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-indigo-400 animate-spin-slow" />
              <span>3D HOLO INSPECTOR: {selectedReport.title}</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[9px] text-slate-450 uppercase font-bold">
              <Radio className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
              <span>Rotate & hover states to inspect local infrastructure blocks</span>
            </span>
          )}
        </div>
      </div>

    </div>
  );
}
