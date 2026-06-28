import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Sparkles, AlertCircle, RefreshCw, Layers, MapPin, Award, 
  HelpCircle, MessageSquare, ThumbsUp, PlusCircle, CheckCircle2, Navigation2,
  Sun, Moon, Bell, BellRing, X, Heart, LogIn, Key
} from 'lucide-react';
import { Report, IssueCategory, SeverityLevel, CivicNotification, ToastMessage } from './types';
import MockMap from './components/MockMap';
import MetricsDashboard from './components/MetricsDashboard';
import CitizenReportingView from './components/CitizenReportingView';
import CommunityFeedView from './components/CommunityFeedView';
import AICommandDeck from './components/AICommandDeck';
import NotificationToastContainer from './components/NotificationToastContainer';
import NotificationCenter from './components/NotificationCenter';
import AuthModal from './components/AuthModal';
import { authService, CivicUser } from './lib/firebase';

export default function App() {
  // Application states
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Interactive view states
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [simulatedSpeed, setSimulatedSpeed] = useState<number>(5);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  
  // Responsive layout tab ('dashboard' shows community map, metrics & feed, 'report' shows citizen mobile reporting app, 'ai-suite' shows command deck)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'report' | 'ai-suite'>('dashboard');
  
  // Gamification XP modifier state (local additions)
  const [xpPoints, setXpPoints] = useState<number>(0);
  const [theme, setTheme] = useState<'indigo' | 'emerald' | 'amber'>('indigo');
  const [isLite, setIsLite] = useState<boolean>(false);

  // Real-time Notification & Toast States
  const [notifications, setNotifications] = useState<CivicNotification[]>([
    {
      id: 'n-init-1',
      type: 'verify',
      title: 'Report Verified',
      message: 'Mukesh Sharma verified your report regarding Lodhi Road Streetlight.',
      timestamp: '5m ago',
      unread: true
    },
    {
      id: 'n-init-2',
      type: 'comment',
      title: 'New Comment',
      message: '"This makes Lodhi Road so much safer at night, thank you!"',
      reportTitle: 'Lodhi Road Streetlight',
      authorName: 'Meera Iyer',
      authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      timestamp: '15m ago',
      unread: true
    }
  ]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // User coordinate tracking simulation
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number }>({
    latitude: 28.6139,
    longitude: 77.2090
  });

  // User Profile details (Editable citizen reporter profile)
  const [currentUser, setCurrentUser] = useState<CivicUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'profile' | 'guest-edit'>('login');

  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('civic_user_name') || 'Ava Mercer';
  });
  const [userAvatar, setUserAvatar] = useState<string>(() => {
    return localStorage.getItem('civic_user_avatar') || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop';
  });
  const [userReputation, setUserReputation] = useState<number>(() => {
    const rep = localStorage.getItem('civic_user_reputation');
    return rep ? parseInt(rep, 10) : 1240;
  });
  const [userTitle, setUserTitle] = useState<string>(() => {
    return localStorage.getItem('civic_user_title') || 'Civic Guardian';
  });

  const [triggerEditProfileCount, setTriggerEditProfileCount] = useState(0);

  // Toast notifications helpers
  const triggerToast = (type: 'success' | 'info' | 'warning' | 'celebrate', title: string, message: string, reportId?: string) => {
    const newToast: ToastMessage = {
      id: `t-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      type,
      title,
      message,
      reportId
    };
    setToasts(prev => [...prev.slice(-3), newToast]); // Limit to 4 concurrent toasts
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Notification center helpers
  const triggerNotification = (
    type: 'verify' | 'comment' | 'resolve' | 'general',
    title: string,
    message: string,
    reportId?: string,
    reportTitle?: string,
    authorName?: string,
    authorAvatar?: string
  ) => {
    const newNotif: CivicNotification = {
      id: `n-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      type,
      title,
      message,
      reportId,
      reportTitle,
      authorName,
      authorAvatar,
      timestamp: 'Just now',
      unread: true
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleNotificationClick = (notificationId: string, reportId?: string) => {
    // Mark as read
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, unread: false } : n));
    
    // Focus report & navigate
    if (reportId) {
      setSelectedReportId(reportId);
      setActiveTab('dashboard');
    }
    
    setIsNotificationsOpen(false);
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  // Simulated Citizen Activity Background Engine
  useEffect(() => {
    const MOCK_CITIZENS = [
      { name: "Rajesh Kumar", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" },
      { name: "Ananya Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" },
      { name: "Amit Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" },
      { name: "Sneha Deshmukh", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop" },
      { name: "Vikram Singh", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop" },
      { name: "Priya Nair", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop" }
    ];

    const ROAD_COMMENTS = [
      "I saw this while riding my scooter, it's very dangerous!",
      "Great job reporting this. The road conditions in Delhi are getting worse after the rain.",
      "Needs quick patching, is this near Connaught Place?"
    ];
    const LIGHT_COMMENTS = [
      "Extremely dark and unsafe for ladies walking in the evening here.",
      "We need a high-mast lighting grid. Streetlight maintenance has been slow.",
      "Almost stepped on a loose wire here yesterday! Dangerous."
    ];
    const WATER_COMMENTS = [
      "Water is precious! We can't waste clean municipal water like this.",
      "Delhi Jal Board has been notified. Let's hope they respond soon.",
      "This is flooding the side lane completely."
    ];
    const WASTE_COMMENTS = [
      "Karol Bagh can get very messy. A proper containment bin is needed.",
      "Health hazard! It attracts so many stray dogs and mosquitoes.",
      "MCD trash trucks should clear this daily."
    ];
    const PARK_COMMENTS = [
      "Broken equipment is so hazardous for kids. Glad you raised this.",
      "Lodhi Garden parks are usually clean, this one should be mended fast.",
      "Good spot to report! Green cover needs maintenance."
    ];
    const SAFETY_COMMENTS = [
      "Agreed. CCTV cameras are broken or non-functional in this sector.",
      "Delhi Police patrol team should check this area more often.",
      "Completely dark and unsafe after 9 PM."
    ];

    const getCommentsByCategory = (category: string) => {
      switch (category) {
        case 'Roads': return ROAD_COMMENTS;
        case 'Lights': return LIGHT_COMMENTS;
        case 'Water': return WATER_COMMENTS;
        case 'Waste': return WASTE_COMMENTS;
        case 'Parks': return PARK_COMMENTS;
        default: return SAFETY_COMMENTS;
      }
    };

    const interval = setInterval(async () => {
      if (reports.length === 0) return;

      // Prioritize reports submitted by the current user
      const userReports = reports.filter(r => r.reporter === userName);
      const isUserReportSelected = userReports.length > 0;
      const targetReport = isUserReportSelected 
        ? userReports[Math.floor(Math.random() * userReports.length)]
        : reports[Math.floor(Math.random() * reports.length)];

      if (!targetReport) return;

      // Select a random citizen
      const citizen = MOCK_CITIZENS[Math.floor(Math.random() * MOCK_CITIZENS.length)];
      
      // Select an action: 0 = Upvote/Verify, 1 = Comment, 2 = Resolve
      const actionType = Math.floor(Math.random() * 3);

      try {
        if (actionType === 0) {
          // Verify Action
          const res = await fetch(`/api/reports/${targetReport.id}/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: `user-${Date.now()}` })
          });
          if (res.ok) {
            // refresh
            const updatedResponse = await fetch('/api/reports');
            if (updatedResponse.ok) {
              const data = await updatedResponse.json();
              setReports(data);
            }
            
            if (isUserReportSelected) {
              triggerToast('info', 'Report Verified! 👍', `${citizen.name} upvoted and verified your report: "${targetReport.title}"`, targetReport.id);
              triggerNotification('verify', 'Report Verified', `${citizen.name} verified your report.`, targetReport.id, targetReport.title, citizen.name, citizen.avatar);
            } else {
              triggerToast('info', 'Incident Verification', `${citizen.name} verified nearby report: "${targetReport.title}"`, targetReport.id);
            }
          }
        } else if (actionType === 1) {
          // Comment Action
          const commentsList = getCommentsByCategory(targetReport.category);
          const commentText = commentsList[Math.floor(Math.random() * commentsList.length)];
          
          const res = await fetch(`/api/reports/${targetReport.id}/comment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              author: citizen.name,
              authorAvatar: citizen.avatar,
              content: commentText
            })
          });
          if (res.ok) {
            // refresh
            const updatedResponse = await fetch('/api/reports');
            if (updatedResponse.ok) {
              const data = await updatedResponse.json();
              setReports(data);
            }
            
            if (isUserReportSelected) {
              triggerToast('success', 'New Comment 💬', `${citizen.name} commented: "${commentText}"`, targetReport.id);
              triggerNotification('comment', 'New Comment', `"${commentText}"`, targetReport.id, targetReport.title, citizen.name, citizen.avatar);
            } else {
              triggerToast('info', 'Activity Near You', `${citizen.name} commented on: "${targetReport.title}"`, targetReport.id);
            }
          }
        } else if (actionType === 2 && targetReport.status !== 'resolved') {
          // Resolve Action
          const res = await fetch(`/api/reports/${targetReport.id}/resolve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          });
          if (res.ok) {
            // refresh
            const updatedResponse = await fetch('/api/reports');
            if (updatedResponse.ok) {
              const data = await updatedResponse.json();
              setReports(data);
            }
            
            if (isUserReportSelected) {
              triggerToast('celebrate', '🎉 Report Resolved!', `Municipal inspector marked your report "${targetReport.title}" as Fixed! +50 XP Reward`, targetReport.id);
              triggerNotification('resolve', 'Issue Resolved!', `Your report has been marked as Fixed. Thank you!`, targetReport.id, targetReport.title, 'City Utility Admin', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop');
              setXpPoints(prev => prev + 50);
            } else {
              triggerToast('success', 'Issue Fixed! ✅', `The city resolved: "${targetReport.title}"`, targetReport.id);
            }
          }
        }
      } catch (err) {
        console.warn("Simulation engine background update postponed (transient network fetch skipped): ", err);
      }
    }, 18000); // Trigger every 18 seconds

    return () => clearInterval(interval);
  }, [reports, userName]);

  // Fetch all reports on mount
  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/reports');
      if (!response.ok) {
        throw new Error(`Failed to load reports: ${response.status}`);
      }
      const data = await response.json();
      setReports(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Connecting to server...');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setCurrentUser(user);
      if (user) {
        setUserName(user.displayName || 'Ava Mercer');
        setUserAvatar(user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop');
        setUserReputation(user.reputation || 1240);
        setUserTitle(user.title || 'Civic Guardian');
      }
    });
    return () => unsubscribe();
  }, []);

  // Submit report handler
  const handleSubmitReport = async (newReportData: {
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
  }) => {
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newReportData,
          reporter: userName,
          reporterAvatar: userAvatar,
          upvotes: 1,
          verifiedBy: ["user-1"]
        })
      });

      if (!response.ok) {
        throw new Error('Error submitting report to database');
      }

      // Add 25 XP for submitting a report
      setXpPoints(prev => prev + 25);
      triggerToast('success', 'Incident Broadcasted 📡', `Your issue "${newReportData.title}" has been added to New Delhi's public feed! +25 XP`, undefined);

      // Refresh from server
      await fetchReports();
      
      // Auto-focus the newly created report
      const updatedReports = await fetch('/api/reports').then(res => res.json());
      if (updatedReports && updatedReports.length > 0) {
        setSelectedReportId(updatedReports[0].id);
      }

      // Smooth switch back to dashboard on mobile devices
      setActiveTab('dashboard');

    } catch (err: any) {
      console.error(err);
      triggerToast('warning', 'Submission Failed ❌', 'Failed to broadcast incident report. Please try again.');
    }
  };

  // Upvote/Verify handler
  const handleVerifyReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: "ava-mercer-session" })
      });

      if (!response.ok) {
        throw new Error('Error verifying report');
      }

      // Increase local XP pool by +15
      setXpPoints(prev => prev + 15);
      
      const updatedReport = await response.json();
      triggerToast('success', 'Verified 👍', `You verified & upvoted: "${updatedReport.title}" (+15 XP)`, reportId);

      // Refresh state
      await fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  // Mark as Fixed handler
  const handleResolveReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Error resolving report');
      }

      // Increase local XP pool by +50
      setXpPoints(prev => prev + 50);
      
      const updatedReport = await response.json();
      triggerToast('celebrate', 'Issue Resolved! 🎉', `You confirmed "${updatedReport.title}" is fixed. Thank you! (+50 XP)`, reportId);

      // Refresh state
      await fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Comment handler
  const handleAddComment = async (reportId: string, commentText: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: userName,
          authorAvatar: userAvatar,
          content: commentText
        })
      });

      if (!response.ok) {
        throw new Error('Error posting comment');
      }

      // Increase local XP pool slightly for discussion engagement
      setXpPoints(prev => prev + 5);
      triggerToast('success', 'Comment Posted 💬', 'Your comment has been added to the discussion. (+5 XP)', reportId);

      // Refresh state
      await fetchReports();

      // Automatically trigger sentiment refresh in background to keep discussion analysis live
      await fetch(`/api/reports/${reportId}/sentiment`, { method: 'POST' }).catch(() => {});
      await fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  // Analyze Sentiment handler using Gemini
  const handleAnalyzeSentiment = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/sentiment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) {
        throw new Error('Sentiment analysis failed');
      }
      const result = await response.json();
      triggerToast('success', 'Sentiment Scanned 🧠', 'Successfully completed discussion analysis using Gemini API.', reportId);
      await fetchReports();
      return result;
    } catch (err) {
      console.error(err);
      triggerToast('warning', 'Analysis Issue ⚠️', 'Failed to complete sentiment analysis.', reportId);
    }
  };

  // Coordinate jitter simulation
  const handleRegenerateCoords = () => {
    const latOffset = (Math.random() - 0.5) * 0.02;
    const lonOffset = (Math.random() - 0.5) * 0.02;
    setUserCoords({
      latitude: 28.6139 + latOffset,
      longitude: 77.2090 + lonOffset
    });
  };

  // Select report and sync view
  const handleSelectReport = (id: string | null) => {
    setSelectedReportId(id);
    if (id) {
      // Find the report to sync userCoords mapping
      const selected = reports.find(r => r.id === id);
      if (selected) {
        // Center view on this coordinate slightly
        console.log(`Focused report coordinates: ${selected.latitude}, ${selected.longitude}`);
      }
    }
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200 theme-${theme} ${isLite ? 'theme-lite' : ''}`}>
      
      {/* 1. Header Navigation Bar */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white">
                Civic<span className="text-indigo-400">Helper</span>
              </span>
            </div>
          </div>

          {/* Desktop Header Navigation Tabs */}
          <div className="hidden md:flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dashboard & Feed
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'report' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Citizen Reporter
            </button>
            <button
              onClick={() => setActiveTab('ai-suite')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1 cursor-pointer ${
                activeTab === 'ai-suite' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-300 animate-pulse" />
              <span>AI Command Deck</span>
            </button>
          </div>
        </div>

        {/* Sync/User Info */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Lite Theme & Color Theme Pill Container */}
          <div className="flex items-center space-x-2">
            {/* Lite Theme Toggle */}
            <button
              onClick={() => setIsLite(!isLite)}
              className="p-1.5 bg-slate-950 border border-slate-800 rounded-xl hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center text-slate-400"
              title={isLite ? "Switch to Dark Mode" : "Switch to Lite Mode"}
            >
              {isLite ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
            </button>

            {/* Theme Selector Pill */}
            <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setTheme('indigo')}
                className={`w-4 h-4 rounded-full bg-indigo-500 border transition-all flex items-center justify-center cursor-pointer ${
                  theme === 'indigo' ? 'border-white scale-110 shadow-md shadow-indigo-500/50' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
                title="Cosmic Indigo Theme"
              />
              <button
                onClick={() => setTheme('emerald')}
                className={`w-4 h-4 rounded-full bg-emerald-500 border transition-all flex items-center justify-center cursor-pointer ${
                  theme === 'emerald' ? 'border-white scale-110 shadow-md shadow-emerald-500/50' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
                title="Emerald Oasis Theme"
              />
              <button
                onClick={() => setTheme('amber')}
                className={`w-4 h-4 rounded-full bg-amber-500 border transition-all flex items-center justify-center cursor-pointer ${
                  theme === 'amber' ? 'border-white scale-110 shadow-md shadow-amber-500/50' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
                title="Cyberpunk Amber Theme"
              />
            </div>
          </div>

          <div className="hidden xs:flex px-3 py-1 bg-slate-800 rounded-full border border-slate-700 items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-medium text-slate-300">Central District Live</span>
          </div>

          {/* Real-time Notification Bell with Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={`p-2 bg-slate-950 border rounded-xl hover:text-indigo-400 hover:border-indigo-500/30 transition-all cursor-pointer flex items-center justify-center text-slate-400 relative focus:outline-none ${
                isNotificationsOpen ? 'border-indigo-500/50 text-indigo-400 ring-1 ring-indigo-500/20' : 'border-slate-800'
              }`}
              title="Citizen Notifications"
            >
              {notifications.some(n => n.unread) ? (
                <BellRing className="w-4 h-4 text-indigo-400 animate-pulse" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
              {notifications.filter(n => n.unread).length > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-full leading-none min-w-[16px] h-4 flex items-center justify-center shadow-lg border border-slate-900">
                  {notifications.filter(n => n.unread).length}
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            <NotificationCenter
              notifications={notifications}
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
              onMarkAllRead={handleMarkAllNotificationsRead}
              onNotificationClick={handleNotificationClick}
            />
          </div>

          {/* Authentic Sign In / Register Button or User Profile Button */}
          {(!currentUser || currentUser.uid === 'mock-citizen-101') ? (
            <div className="flex items-center space-x-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="flex items-center space-x-1.5 p-1.5 px-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 cursor-pointer focus:outline-none"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Log In / Register</span>
                <span className="xs:hidden">Log In</span>
              </button>
              
              <button 
                type="button"
                onClick={() => {
                  setAuthModalMode('guest-edit');
                  setIsAuthModalOpen(true);
                }}
                className="flex items-center space-x-2 p-1 px-2 hover:bg-slate-800/60 rounded-xl border border-slate-800/40 hover:border-slate-700/80 transition-all cursor-pointer text-left focus:outline-none"
                title="Configure Guest Profile"
              >
                <img 
                  src={userAvatar} 
                  alt="Guest avatar" 
                  className="w-8 h-8 rounded-full border border-slate-800 object-cover shadow-sm"
                />
                <div className="hidden sm:block text-left max-w-[80px]">
                  <span className="text-xs font-semibold block text-slate-300 truncate">{userName}</span>
                  <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Guest</span>
                </div>
              </button>
            </div>
          ) : (
            <button 
              type="button"
              onClick={() => {
                setAuthModalMode('profile');
                setIsAuthModalOpen(true);
              }}
              className="flex items-center space-x-2.5 p-1 px-2.5 bg-slate-900/60 hover:bg-slate-800/60 rounded-xl border border-indigo-500/30 hover:border-indigo-500/60 transition-all cursor-pointer text-left focus:outline-none focus:ring-1 focus:ring-indigo-500/50 shrink-0"
              title="Manage Municipal Session"
            >
              <div className="relative">
                <img 
                  src={userAvatar} 
                  alt="Profile avatar" 
                  className="w-8 h-8 rounded-full border border-indigo-500/40 object-cover shadow-sm"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-slate-950 rounded-full" />
              </div>
              <div className="hidden sm:block text-right">
                <div className="flex items-center space-x-1.5 justify-end">
                  <span className="text-xs font-semibold block text-slate-200 hover:text-indigo-400 transition-colors">{userName}</span>
                  <Key className="w-2.5 h-2.5 text-indigo-400" />
                </div>
                <span className="text-[9px] text-indigo-400 font-mono font-bold uppercase tracking-wider block">Node Active</span>
              </div>
            </button>
          )}
        </div>
      </header>

      {/* Connection / Initial Loader State */}
      {isLoading && reports.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            <Sparkles className="w-5 h-5 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-sm font-mono text-indigo-400 font-bold uppercase tracking-wider animate-pulse">
              Synchronizing with CivicHelper Grid...
            </p>
            <p className="text-xs text-zinc-500">Loading active database nodes & AI engine</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-4">
          <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20 text-rose-400">
            <ShieldAlert className="w-8 h-8 animate-bounce-slow" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-200">Grid Connectivity Timeout</h3>
            <p className="text-xs text-slate-400 leading-relaxed mt-1">
              Could not authenticate safe connection to the local database container. Make sure server-side dev environment builds cleanly.
            </p>
            <p className="text-[10px] text-rose-400 font-mono mt-3 bg-slate-900 border border-slate-800 p-2 rounded">
              {error}
            </p>
          </div>
          <button
            onClick={fetchReports}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono font-semibold rounded-xl text-slate-300 flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        </div>
      ) : (
        /* Main Workspace Container */
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col space-y-6">
          
          {/* Responsive Toggle (Tab-bar) on smaller screens */}
          <div className="flex md:hidden bg-slate-900 border border-slate-800 p-1 rounded-xl gap-1" id="view-toggle-tabs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'report'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Citizen Reporter
            </button>
            <button
              onClick={() => setActiveTab('ai-suite')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'ai-suite'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI Lab
            </button>
          </div>

          {activeTab === 'ai-suite' ? (
            <div className="w-full animate-fade-in">
              <AICommandDeck userCoords={userCoords} />
            </div>
          ) : activeTab === 'report' ? (
            /* Portal View A: Standalone Citizen Reporter Workstation */
            <div className="w-full animate-fade-in space-y-6">
              <div className="pb-1">
                <h3 className="text-xs font-mono font-bold text-indigo-400/80 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  Portal View: Secure Citizen Reporting Console
                </h3>
              </div>
              
              <CitizenReportingView
                onSubmitReport={handleSubmitReport}
                userCoords={userCoords}
                onRegenerateCoords={handleRegenerateCoords}
                onUpdateCoords={(coords) => setUserCoords(coords)}
                userName={userName}
                userAvatar={userAvatar}
                userReputation={userReputation}
                userTitle={userTitle}
                triggerEditProfileCount={triggerEditProfileCount}
                onUpdateProfile={async (name, avatar, title, reputation) => {
                  setUserName(name);
                  setUserAvatar(avatar);
                  setUserTitle(title);
                  setUserReputation(reputation);
                  localStorage.setItem('civic_user_name', name);
                  localStorage.setItem('civic_user_avatar', avatar);
                  localStorage.setItem('civic_user_title', title);
                  localStorage.setItem('civic_user_reputation', String(reputation));
                  
                  try {
                    await authService.updateUserProfile(name, avatar, title, reputation);
                    triggerToast('success', 'Profile Updated 👤', 'Your profile details have been synced with Firebase Auth and Firestore.');
                  } catch (err) {
                    console.error("Profile sync failed:", err);
                    triggerToast('warning', 'Sync Issue ⚠️', 'Updated profile locally, but failed to sync to cloud storage.');
                  }
                }}
              />
            </div>
          ) : (
            /* Portal View B: Central Municipal Intelligence Feed & Analytics Dashboard */
            <div className="w-full animate-fade-in space-y-6">
              
              <div className="pb-1">
                <h3 className="text-xs font-mono font-bold text-indigo-400/80 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  Portal View: Public Feed & Municipal Analytics Command
                </h3>
              </div>

              {/* Dynamic Metrics row */}
              <MetricsDashboard
                reports={reports}
                simulatedSpeed={simulatedSpeed}
                onSpeedChange={setSimulatedSpeed}
                selectedCategoryFilter={selectedCategoryFilter}
                onSelectCategoryFilter={setSelectedCategoryFilter}
                xpPoints={xpPoints}
                onRefreshReports={fetchReports}
              />

              {/* Interactive Core Grid Map */}
              <MockMap
                reports={reports}
                selectedReportId={selectedReportId}
                onSelectReport={handleSelectReport}
                userCoords={userCoords}
              />

              {/* Interactive verification feed and details card */}
              <CommunityFeedView
                reports={reports}
                selectedReportId={selectedReportId}
                onSelectReport={handleSelectReport}
                onVerify={handleVerifyReport}
                onResolve={handleResolveReport}
                onAddComment={handleAddComment}
                onAnalyzeSentiment={handleAnalyzeSentiment}
                selectedCategoryFilter={selectedCategoryFilter}
              />

            </div>
          )}

        </main>
      )}

      {/* Bottom Status Bar */}
      <footer className="h-8 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">System Engine: v4.2.1-stable</span>
          <div className="w-px h-3 bg-slate-800"></div>
          <span className="text-[9px] text-slate-500 font-medium italic">Nodes active: 4,012 citizens connected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-widest">All Civic Systems Online</span>
        </div>
      </footer>

      {/* Real-time Notification Toast System Overlay */}
      <NotificationToastContainer 
        toasts={toasts} 
        onClose={removeToast} 
        onActionClick={handleSelectReport} 
      />

      {/* Real-time Auth Modal Overlay */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setUserName(user.displayName || 'Ava Mercer');
          setUserAvatar(user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop');
          setUserReputation(user.reputation || 1240);
          setUserTitle(user.title || 'Civic Guardian');
          
          // Store locally
          localStorage.setItem('civic_user_name', user.displayName || 'Ava Mercer');
          localStorage.setItem('civic_user_avatar', user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop');
          localStorage.setItem('civic_user_title', user.title || 'Civic Guardian');
          localStorage.setItem('civic_user_reputation', String(user.reputation || 1240));
        }}
        triggerToast={(type, title, msg) => triggerToast(type, title, msg)}
        currentUser={currentUser}
        onSignOut={() => {
          setCurrentUser(null);
          // Restore default guest values if signed out
          setUserName('Ava Mercer');
          setUserAvatar('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop');
          setUserReputation(1240);
          setUserTitle('Civic Guardian');
          
          localStorage.removeItem('civic_user_name');
          localStorage.removeItem('civic_user_avatar');
          localStorage.removeItem('civic_user_title');
          localStorage.removeItem('civic_user_reputation');
        }}
        userName={userName}
        userAvatar={userAvatar}
        userTitle={userTitle}
        userReputation={userReputation}
        onUpdateProfile={async (name, avatar, title, reputation) => {
          setUserName(name);
          setUserAvatar(avatar);
          setUserTitle(title);
          setUserReputation(reputation);
          localStorage.setItem('civic_user_name', name);
          localStorage.setItem('civic_user_avatar', avatar);
          localStorage.setItem('civic_user_title', title);
          localStorage.setItem('civic_user_reputation', String(reputation));
          
          try {
            await authService.updateUserProfile(name, avatar, title, reputation);
          } catch (err) {
            console.error("Profile sync bypassed or failed (Guest/Local fallback mode):", err);
          }
        }}
      />

    </div>
  );
}
