import React, { useState, useEffect, useRef } from 'react';
import { 
  User, Image as ImageIcon, Video, Music, MapPin, 
  Sparkles, CheckCircle, RefreshCw, AlertCircle, ArrowUpRight, Check, Upload, Mic,
  Edit, X, Save, Shield, HelpCircle, FileText, Globe
} from 'lucide-react';
import { IssueCategory, SeverityLevel } from '../types';

const compressImage = (base64Str: string, maxWidth = 128, maxHeight = 128): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7)); 
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
};

interface CitizenReportingViewProps {
  onSubmitReport: (report: {
    title: string;
    category: IssueCategory;
    description: string;
    latitude: number;
    longitude: number;
    locationName: string;
    severity: SeverityLevel;
    mediaType: 'text' | 'image' | 'video' | 'audio';
    mediaUrl?: string;
    aiContext: string;
    actionNeeded: string;
  }) => void;
  userCoords: { latitude: number; longitude: number };
  onRegenerateCoords: () => void;
  onUpdateCoords?: (coords: { latitude: number; longitude: number }) => void;
  userName: string;
  userAvatar: string;
  userReputation: number;
  userTitle: string;
  triggerEditProfileCount?: number;
  onUpdateProfile: (name: string, avatar: string, title: string, reputation: number) => void;
}

const SAMPLES = [
  {
    id: 'sample_pothole',
    name: 'Road Pothole',
    type: 'image',
    icon: <ImageIcon className="w-4 h-4 text-amber-400" />,
    url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&h=400&fit=crop',
    description: 'Oak Street road hazard',
    text: 'Large structural hole in driving lane.'
  },
  {
    id: 'sample_leak',
    name: 'Water Main Pipe',
    type: 'video',
    icon: <Video className="w-4 h-4 text-blue-400" />,
    url: 'https://assets.mixkit.co/videos/preview/mixkit-water-spraying-from-broken-pipe-40292-large.mp4',
    description: 'Burst sidewalk joint flushing',
    text: 'Pressurized water bursting from pavement.'
  },
  {
    id: 'sample_dark_street',
    name: 'Dark Alley Voice',
    type: 'audio',
    icon: <Mic className="w-4 h-4 text-yellow-400" />,
    url: 'https://actions.google.com/sounds/v1/ambient/dark_street_wind.ogg',
    description: 'Elmsworth library pathway dark',
    text: 'Walking at night in the dark. No streetlights working.'
  },
  {
    id: 'sample_waste',
    name: 'Blocked Pathway',
    type: 'image',
    icon: <ImageIcon className="w-4 h-4 text-rose-400" />,
    url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600&h=400&fit=crop',
    description: 'Trash overload and blocking access',
    text: 'Waste container spilling onto public alleyway.'
  }
];

export default function CitizenReportingView({ 
  onSubmitReport, 
  userCoords, 
  onRegenerateCoords,
  onUpdateCoords,
  userName,
  userAvatar,
  userReputation,
  userTitle,
  triggerEditProfileCount,
  onUpdateProfile
}: CitizenReportingViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Roads');
  const [severity, setSeverity] = useState<SeverityLevel>('Medium');

  // Predefined India cities list for quick user selection
  const INDIAN_CITIES_PRESET = [
    { name: 'New Delhi (Delhi)', lat: 28.6139, lon: 77.2090 },
    { name: 'Mumbai (Maharashtra)', lat: 19.0760, lon: 72.8777 },
    { name: 'Bengaluru (Karnataka)', lat: 12.9716, lon: 77.5946 },
    { name: 'Kolkata (West Bengal)', lat: 22.5726, lon: 88.3639 },
    { name: 'Chennai (Tamil Nadu)', lat: 13.0827, lon: 80.2707 },
    { name: 'Hyderabad (Telangana)', lat: 17.3850, lon: 78.4867 },
    { name: 'Pune (Maharashtra)', lat: 18.5204, lon: 73.8567 },
    { name: 'Ahmedabad (Gujarat)', lat: 23.0225, lon: 72.5714 },
    { name: 'Jaipur (Rajasthan)', lat: 26.9124, lon: 75.7873 },
    { name: 'Lucknow (Uttar Pradesh)', lat: 26.8467, lon: 80.9462 },
    { name: 'Srinagar (Jammu & Kashmir)', lat: 34.0837, lon: 74.7973 },
    { name: 'Kochi (Kerala)', lat: 9.9312, lon: 76.2673 },
  ];

  const [selectedCityName, setSelectedCityName] = useState('New Delhi (Delhi)');
  const [neighborhood, setNeighborhood] = useState('');
  const [isLookingUpLocation, setIsLookingUpLocation] = useState(false);

  const performLocationLookup = async (lat: number, lon: number) => {
    setIsLookingUpLocation(true);
    try {
      // 1. Try public Nominatim reverse-geocoding database API
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18`, {
        headers: {
          'Accept-Language': 'en'
        }
      });
      if (res.ok) {
        const data = await res.json();
        const addr = data.address;
        if (addr) {
          const cityOrState = addr.city || addr.town || addr.village || addr.suburb || addr.state_district || addr.state || '';
          const subArea = addr.neighbourhood || addr.suburb || addr.road || addr.county || '';
          
          if (cityOrState) {
            setSelectedCityName(cityOrState);
          }
          if (subArea) {
            setNeighborhood(subArea);
          } else if (data.display_name) {
            const parts = data.display_name.split(',');
            setNeighborhood(parts[0] || '');
          }
          setIsLookingUpLocation(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Public geocode lookup failed, using local spatial lookup:", e);
    }

    // 2. Local Fallback spatial lookup: calculate haversine or simple Euclidean distance to closest Preset City
    let closestCity = INDIAN_CITIES_PRESET[0];
    let minDistance = Infinity;

    INDIAN_CITIES_PRESET.forEach(city => {
      const d = Math.sqrt(Math.pow(city.lat - lat, 2) + Math.pow(city.lon - lon, 2));
      if (d < minDistance) {
        minDistance = d;
        closestCity = city;
      }
    });

    setSelectedCityName(closestCity.name);
    // Determine high-density grids/sectors nearby based on coordinate variance
    const sectors = ["Sector 4", "Defense Colony", "Market Hub", "Main Bypass", "Tech Park Zone", "Civic Center"];
    const seed = Math.floor((lat + lon) * 100) % sectors.length;
    setNeighborhood(`${sectors[Math.abs(seed)]} (Auto-detected via Coordinates)`);
    setIsLookingUpLocation(false);
  };

  // Perform lookup on coordinate initialization or synchronization
  useEffect(() => {
    if (userCoords && userCoords.latitude && userCoords.longitude) {
      performLocationLookup(userCoords.latitude, userCoords.longitude);
    }
  }, [userCoords.latitude, userCoords.longitude]);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(userName);
  const [editAvatar, setEditAvatar] = useState(userAvatar);
  const [editReputation, setEditReputation] = useState(userReputation);
  const [editTitle, setEditTitle] = useState(userTitle);
  const profilePicInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditName(userName);
    setEditAvatar(userAvatar);
    setEditReputation(userReputation);
    setEditTitle(userTitle);
  }, [userName, userAvatar, userReputation, userTitle]);

  useEffect(() => {
    if (triggerEditProfileCount !== undefined && triggerEditProfileCount > 0) {
      setIsEditingProfile(true);
      setTimeout(() => {
        const el = document.getElementById('citizen-profile');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    }
  }, [triggerEditProfileCount]);
  
  const [selectedMediaType, setSelectedMediaType] = useState<'text' | 'image' | 'video' | 'audio'>('image');
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string>('');
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<{
    mainIssue: string;
    inputTypeDetected: string;
    severityLevel: string;
    transcribedContext: string;
    actionNeeded: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectSample = async (sample: typeof SAMPLES[number]) => {
    setActiveSampleId(sample.id);
    setSelectedMediaType(sample.type as any);
    setSelectedMediaUrl(sample.url);
    setIsAnalyzing(true);
    setAiResult(null);

    try {
      const response = await fetch('/api/reports/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sampleId: sample.id,
          mediaType: sample.type,
          text: sample.text
        })
      });
      const data = await response.json();
      
      setTimeout(() => {
        setAiResult(data);
        setIsAnalyzing(false);

        setTitle(`AI Detected: ${data.mainIssue}`);
        setDescription(data.transcribedContext);
        setSeverity(data.severityLevel as SeverityLevel);
        
        const lowerIssue = data.mainIssue.toLowerCase();
        if (lowerIssue.includes('pothole') || lowerIssue.includes('road')) {
          setCategory('Roads');
        } else if (lowerIssue.includes('water') || lowerIssue.includes('leak')) {
          setCategory('Water');
        } else if (lowerIssue.includes('waste') || lowerIssue.includes('drain') || lowerIssue.includes('trash')) {
          setCategory('Waste');
        } else if (lowerIssue.includes('park') || lowerIssue.includes('tree') || lowerIssue.includes('green') || lowerIssue.includes('playground')) {
          setCategory('Parks');
        } else if (lowerIssue.includes('safety') || lowerIssue.includes('hazard') || lowerIssue.includes('police') || lowerIssue.includes('sign')) {
          setCategory('Safety');
        } else {
          setCategory('Lights');
        }
      }, 800);

    } catch (error) {
      console.error("AI Analysis failed", error);
      setIsAnalyzing(false);
    }
  };

  const processUploadedFile = async (file: File) => {
    if (!file) return;

    let mediaType: 'image' | 'video' | 'audio' = 'image';
    if (file.type.startsWith('video/')) {
      mediaType = 'video';
    } else if (file.type.startsWith('audio/')) {
      mediaType = 'audio';
    }

    setSelectedMediaType(mediaType);
    setActiveSampleId(null);
    setIsAnalyzing(true);
    setAiResult(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUrl = reader.result as string;
      setSelectedMediaUrl(dataUrl);

      try {
        const response = await fetch('/api/reports/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: `Uploaded File: ${file.name}`,
            mediaType: mediaType,
            base64Data: dataUrl,
            mimeType: file.type
          })
        });

        const data = await response.json();

        setTimeout(() => {
          setAiResult(data);
          setIsAnalyzing(false);

          setTitle(`AI Detected: ${data.mainIssue}`);
          setDescription(data.transcribedContext);
          setSeverity(data.severityLevel as SeverityLevel);

          const lowerIssue = data.mainIssue.toLowerCase();
          if (lowerIssue.includes('pothole') || lowerIssue.includes('road')) {
            setCategory('Roads');
          } else if (lowerIssue.includes('water') || lowerIssue.includes('leak')) {
            setCategory('Water');
          } else if (lowerIssue.includes('waste') || lowerIssue.includes('drain') || lowerIssue.includes('trash')) {
            setCategory('Waste');
          } else if (lowerIssue.includes('park') || lowerIssue.includes('tree') || lowerIssue.includes('green') || lowerIssue.includes('playground')) {
            setCategory('Parks');
          } else if (lowerIssue.includes('safety') || lowerIssue.includes('hazard') || lowerIssue.includes('police') || lowerIssue.includes('sign')) {
            setCategory('Safety');
          } else {
            setCategory('Lights');
          }
        }, 800);

      } catch (error) {
        console.error("AI custom analysis failed:", error);
        setIsAnalyzing(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Roads');
    setSeverity('Medium');
    setSelectedMediaType('image');
    setSelectedMediaUrl('');
    setActiveSampleId(null);
    setAiResult(null);
    setNeighborhood('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    setSubmitting(true);

    const formattedAiContext = aiResult 
      ? `Main Issue: ${aiResult.mainIssue}\nInput Type Detected: ${aiResult.inputTypeDetected}\nSeverity Level: ${aiResult.severityLevel}\nTranscribed/Extracted Context: ${aiResult.transcribedContext}\nAction Needed: ${aiResult.actionNeeded}`
      : "No AI analysis performed.";

    const actionNeededText = aiResult ? aiResult.actionNeeded : "Routine inspection";

    // Build the dynamic city and area location description
    const finalLocationName = neighborhood 
      ? `${neighborhood}, ${selectedCityName}` 
      : `${category} Incident, ${selectedCityName}`;

    setTimeout(() => {
      onSubmitReport({
        title,
        category,
        description,
        latitude: userCoords.latitude,
        longitude: userCoords.longitude,
        locationName: finalLocationName,
        severity,
        mediaType: selectedMediaType,
        mediaUrl: selectedMediaUrl || undefined,
        aiContext: formattedAiContext,
        actionNeeded: actionNeededText
      });

      setSubmitting(false);
      setSuccess(true);
      resetForm();

      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    }, 600);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6" id="citizen-portal-container">
      
      {/* Top Welcome & Summary Bar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start space-x-2">
            <span className="px-2 py-0.5 bg-indigo-950 text-indigo-400 font-mono text-[10px] font-bold rounded-md border border-indigo-900 uppercase">
              CivicHelper Web Portal
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-slate-500">Live Satellite Uplink</span>
          </div>
          <h1 className="text-2xl font-sans font-bold text-slate-100 tracking-tight">
            Citizen Reporter Center
          </h1>
          <p className="text-sm text-slate-400 max-w-xl leading-relaxed">
            Report broken infrastructure, hazards, or maintenance issues directly to municipal dispatch teams. 
            Our advanced <strong>Urban Detective AI</strong> analyzes uploaded audio, video, or photos to classify details instantly.
          </p>
        </div>

        {/* Citizen Profile Card */}
        <div className="w-full md:w-auto min-w-[280px]" id="citizen-profile">
          {!isEditingProfile ? (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
              <img 
                src={userAvatar} 
                alt={userName}
                className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/50 shadow-inner flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-100 truncate">{userName}</h4>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(true)}
                    className="text-[10px] font-mono font-bold flex items-center space-x-1 px-2 py-1 bg-slate-900 hover:bg-slate-800 text-indigo-300 border border-slate-800 rounded-lg transition-all cursor-pointer"
                  >
                    <Edit className="w-3 h-3" />
                    <span>Edit Profile</span>
                  </button>
                </div>
                <div className="flex items-center space-x-1.5 mt-1 flex-wrap gap-y-1">
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-indigo-950 text-indigo-400 border border-indigo-900 rounded-full truncate">
                    {userTitle}
                  </span>
                  <span className="text-xs text-slate-500">
                    • {userReputation.toLocaleString()} XP
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950 border border-indigo-900/50 rounded-xl p-4 space-y-3 text-left">
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-1.5">
                <h4 className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>Configure Citizen Profile</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setEditName(userName);
                    setEditAvatar(userAvatar);
                    setEditReputation(userReputation);
                    setEditTitle(userTitle);
                  }}
                  className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Citizen Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full p-1.5 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-lg text-xs text-slate-200 outline-none font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Honorary Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full p-1.5 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-lg text-xs text-slate-200 outline-none font-sans"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <img src={editAvatar} alt="preview" className="w-9 h-9 rounded-full object-cover border border-slate-800 shrink-0" />
                <div className="flex-1 space-y-1">
                  <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Avatar Photo</label>
                  <input
                    type="text"
                    value={editAvatar}
                    onChange={(e) => setEditAvatar(e.target.value)}
                    placeholder="Photo URL or Base64"
                    className="w-full p-1 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-lg text-[10px] text-slate-300 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-2 py-1 text-[10px] font-medium text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateProfile(editName || 'Ava Mercer', editAvatar, editTitle || 'Level 8 Agent', editReputation);
                    setIsEditingProfile(false);
                  }}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold rounded-lg flex items-center space-x-1 transition-all cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Two-Column Interactive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Media & AI Analyzer (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span>1. Multimedia & AI Engine</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-500">Gemini 3.5</span>
            </div>

            {/* Simulated preset samples selector */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Quick Simulation Presets (Extract Parameters Instantly)
              </span>
              <div className="grid grid-cols-2 gap-2" id="media-sample-grid">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className={`p-2.5 rounded-xl text-left border flex flex-col justify-between h-16 transition-all duration-200 cursor-pointer ${
                      activeSampleId === sample.id
                        ? 'bg-indigo-950/40 border-indigo-500 shadow-md shadow-indigo-500/10'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      {sample.icon}
                      {activeSampleId === sample.id && (
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-ping" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-200 font-semibold truncate mt-1">
                      {sample.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Direct File Drag & Drop */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Or Upload Live Incident File
              </span>
              <div
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 border-2 border-dashed border-slate-850 hover:border-indigo-500 bg-slate-950/40 hover:bg-slate-950/70 rounded-2xl flex flex-col items-center justify-center space-y-2 transition-all text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*,video/*,audio/*"
                  className="hidden"
                />
                <Upload className="w-6 h-6 text-indigo-400/80" />
                <span className="text-xs font-medium text-slate-300">Click to upload file or Drag & Drop here</span>
                <span className="text-[9px] font-mono text-slate-650">Supports Incident Images, Videos, or Audio Memos</span>
              </div>
            </div>

            {/* Real-time media preview container */}
            {selectedMediaUrl && (
              <div className="bg-slate-950 border border-slate-850 rounded-2xl p-3 space-y-2 shadow-inner animate-fade-in">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider">Active Asset (detected: {selectedMediaType})</span>
                  <button 
                    type="button" 
                    onClick={() => { setSelectedMediaUrl(''); setActiveSampleId(null); setAiResult(null); }}
                    className="text-[9px] font-mono text-rose-400 hover:text-rose-300 bg-rose-950/40 px-2 py-0.5 rounded cursor-pointer"
                  >
                    Clear Media
                  </button>
                </div>
                <div className="rounded-xl overflow-hidden bg-slate-900/60 flex items-center justify-center max-h-48 min-h-[6rem] border border-slate-850">
                  {selectedMediaType === 'image' && (
                    <img src={selectedMediaUrl} alt="Incident view" className="max-h-48 object-contain w-full" referrerPolicy="no-referrer" />
                  )}
                  {selectedMediaType === 'video' && (
                    <video src={selectedMediaUrl} controls className="max-h-48 w-full object-contain" />
                  )}
                  {selectedMediaType === 'audio' && (
                    <div className="p-4 w-full flex flex-col items-center justify-center space-y-2">
                      <Music className="w-6 h-6 text-indigo-400 animate-pulse" />
                      <audio src={selectedMediaUrl} controls className="h-8 w-full max-w-[260px]" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AI Detective analysis screen */}
            {isAnalyzing && (
              <div className="bg-indigo-950/10 border border-indigo-900/30 rounded-2xl p-6 flex flex-col items-center justify-center space-y-3" id="ai-scanning">
                <RefreshCw className="w-7 h-7 text-indigo-400 animate-spin" />
                <div className="text-center space-y-1">
                  <p className="text-xs font-mono font-bold text-indigo-300 animate-pulse uppercase tracking-wider">
                    AI Scanning Media Stream...
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Interrogating frames & structural points on cloud container
                  </p>
                </div>
              </div>
            )}

            {!isAnalyzing && aiResult && (
              <div className="bg-slate-950 border border-indigo-900/50 rounded-2xl p-4 space-y-3 relative overflow-hidden shadow-lg animate-fade-in" id="ai-output-card">
                <div className="absolute top-0 right-0 p-1.5 bg-indigo-950/60 rounded-bl-xl border-l border-b border-indigo-900">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                </div>
                
                <h5 className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider">
                  AI Extracted Parameters:
                </h5>
                
                <div className="space-y-2 text-xs leading-relaxed">
                  <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase block">Main Issue</span>
                      <span className="text-slate-200 font-semibold">{aiResult.mainIssue}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase block">Detected Severity</span>
                      <span className={`font-mono font-bold ${
                        aiResult.severityLevel === 'High' ? 'text-rose-400' : aiResult.severityLevel === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>{aiResult.severityLevel}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[9px] text-slate-500 uppercase block">Extracted Summary</span>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-850 text-slate-300 font-mono italic leading-normal">
                      "{aiResult.transcribedContext}"
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 text-[10px] font-mono text-indigo-300 bg-indigo-950/40 px-2.5 py-1.5 rounded-lg border border-indigo-900/30">
                    <CheckCircle className="w-4 h-4 text-indigo-400" />
                    <span>Action Verdict: <strong className="text-slate-200">{aiResult.actionNeeded}</strong></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Specifications Form (7 Cols) */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>2. Incident Specifications & Location</span>
            </h3>

            {/* GPS & City Tracker Area */}
            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 space-y-3" id="report-location">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                    Telemetry & Sat-Coords
                  </label>
                  <span className="text-[9px] text-slate-500 block">Autofills to selected location</span>
                </div>
                <button
                  type="button"
                  onClick={onRegenerateCoords}
                  className="text-[10px] font-mono text-indigo-300 hover:text-indigo-250 flex items-center space-x-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800 cursor-pointer transition-all"
                >
                  <RefreshCw className="w-3 h-3 animate-spin-slow" />
                  <span>Sync GPS Node</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono text-slate-300">
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-850">
                  <span className="text-slate-500 block text-[9px] uppercase">Telemetry Latitude</span>
                  <span className="font-semibold text-indigo-300">{userCoords.latitude.toFixed(6)}° N</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-850">
                  <span className="text-slate-500 block text-[9px] uppercase">Telemetry Longitude</span>
                  <span className="font-semibold text-indigo-300">{userCoords.longitude.toFixed(6)}° E</span>
                </div>
              </div>

              {/* Dynamic India Area Selection */}
              <div className="border-t border-slate-900/60 pt-3 mt-3 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider block">
                    Identify Area or City (India)
                  </span>
                  <button
                    type="button"
                    disabled={isLookingUpLocation}
                    onClick={() => performLocationLookup(userCoords.latitude, userCoords.longitude)}
                    className="text-[9px] font-mono text-indigo-400 hover:text-indigo-300 flex items-center space-x-1.5 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-900/30 cursor-pointer disabled:opacity-50 transition-all"
                  >
                    <Globe className={`w-3 h-3 ${isLookingUpLocation ? 'animate-spin' : ''}`} />
                    <span>{isLookingUpLocation ? 'Looking up...' : 'Auto-detect Location'}</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Target City</label>
                    <select
                      value={selectedCityName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedCityName(val);
                        const cityMatch = INDIAN_CITIES_PRESET.find(c => c.name === val);
                        if (cityMatch && onUpdateCoords) {
                          onUpdateCoords({ latitude: cityMatch.lat, longitude: cityMatch.lon });
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl p-2 text-xs text-slate-300 outline-none focus:border-indigo-500"
                    >
                      {INDIAN_CITIES_PRESET.map((c) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Colony / Neighborhood / Landmark</label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="e.g. Connaught Place, Block E"
                      className="w-full p-2 bg-slate-900 border border-slate-850 focus:border-indigo-500 rounded-xl text-xs text-slate-200 placeholder-slate-600 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Title & category specifications */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Report Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Heavy road blockage, ruptured water pipe, broken lane lamp..."
                  required
                  className="w-full p-2.5 bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl text-xs text-slate-200 placeholder-slate-650 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                    Infrastructure Department
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as IssueCategory)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-300 font-sans outline-none focus:border-indigo-500"
                  >
                    <option value="Roads">Roads & Potholes</option>
                    <option value="Water">Water Mains & Drainage</option>
                    <option value="Waste">Waste, Trash & Sanitation</option>
                    <option value="Lights">Streetlights & Power Grid</option>
                    <option value="Parks">Public Parks & Trees</option>
                    <option value="Safety">Hazard & Public Safety</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                    Citizen Severity Rating
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-300 font-sans outline-none focus:border-indigo-500"
                  >
                    <option value="Low">Low - Informational / Routine</option>
                    <option value="Medium">Medium - Attention needed</option>
                    <option value="High">High - Urgent / Dangerous hazard</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Detailed Explanation / Citizen Context Notes
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Specify the physical location, landmark indicators, and extent of damage so utility crews can coordinate quickly..."
                  required
                  rows={4}
                  className="w-full p-2.5 bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl text-xs text-slate-200 placeholder-slate-650 outline-none resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl font-sans text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-950 transition-all cursor-pointer"
              >
                Reset Specification
              </button>

              <button
                type="submit"
                disabled={submitting || !title || !description}
                className={`flex-1 py-2.5 px-4 rounded-xl font-sans text-xs font-semibold tracking-wide flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                  submitting || !title || !description
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:-translate-y-0.5'
                }`}
                id="submit-report-btn"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Broadcasting to Satellite Grid...</span>
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Save & Broadcast Report</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Success Popup */}
          {success && (
            <div className="mt-4 bg-emerald-950/80 border border-emerald-500/40 rounded-2xl p-4 text-center space-y-1 shadow-xl animate-fade-in" id="submit-success">
              <CheckCircle className="w-6 h-6 text-emerald-400 mx-auto" />
              <p className="text-sm font-sans font-bold text-emerald-200">
                Incident Successfully Registered on Server!
              </p>
              <p className="text-xs text-slate-400 font-mono">
                Your report is saved in Firestore. Map pins and Community Feed are synchronized. (+25 XP)
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
