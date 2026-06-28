import React, { useState } from 'react';
import { 
  X, Mail, Lock, User, Sparkles, LogIn, LogOut, Chrome, ShieldAlert, Key, CheckCircle, Info
} from 'lucide-react';
import { authService, CivicUser } from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: CivicUser) => void;
  triggerToast: (type: 'success' | 'info' | 'warning' | 'celebrate', title: string, message: string) => void;
  currentUser: CivicUser | null;
  onSignOut: () => void;
  // Guest Profile configurations
  userName?: string;
  userAvatar?: string;
  userTitle?: string;
  userReputation?: number;
  onUpdateProfile?: (name: string, avatar: string, title: string, reputation: number) => void;
  initialMode?: 'login' | 'signup' | 'profile' | 'guest-edit';
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onAuthSuccess, 
  triggerToast,
  currentUser,
  onSignOut,
  userName = 'Ava Mercer',
  userAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
  userTitle = 'Civic Guardian',
  userReputation = 1240,
  onUpdateProfile,
  initialMode
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'profile' | 'guest-edit'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Guest edit states inside modal
  const [guestName, setGuestName] = useState(userName);
  const [guestAvatar, setGuestAvatar] = useState(userAvatar);
  const [guestTitle, setGuestTitle] = useState(userTitle);
  const [guestRep, setGuestRep] = useState(userReputation);

  // Set the correct view when opening
  React.useEffect(() => {
    if (isOpen) {
      if (initialMode) {
        setMode(initialMode);
      } else if (currentUser && currentUser.uid !== 'mock-citizen-101') {
        setMode('profile');
      } else {
        setMode('login');
      }
    }
  }, [currentUser, isOpen, initialMode]);

  // Sync Guest details
  React.useEffect(() => {
    if (isOpen) {
      setGuestName(userName);
      setGuestAvatar(userAvatar);
      setGuestTitle(userTitle);
      setGuestRep(userReputation);
    }
  }, [isOpen, userName, userAvatar, userTitle, userReputation]);

  if (!isOpen) return null;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      if (mode === 'signup') {
        if (!email.trim() || !password.trim() || !displayName.trim()) {
          throw new Error('All fields are required.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        const user = await authService.signUpWithEmail(email, password, displayName);
        triggerToast('celebrate', 'Account Created! 🎉', `Welcome to CivicHelper, ${user.displayName}!`);
        onAuthSuccess(user);
        onClose();
      } else {
        if (!email.trim() || !password.trim()) {
          throw new Error('Please fill in both email and password.');
        }
        const user = await authService.signInWithEmail(email, password);
        triggerToast('success', 'Logged In 🔓', `Welcome back, ${user.displayName}!`);
        onAuthSuccess(user);
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
      triggerToast('warning', 'Auth Failed ❌', err.message || 'Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const user = await authService.signInWithGoogle();
      triggerToast('success', 'Google Sign-In 📡', `Authenticated as ${user.displayName}`);
      onAuthSuccess(user);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Google Sign-In failed.');
      triggerToast('warning', 'Google Auth Failed ❌', err.message || 'Google Auth aborted.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOutAction = async () => {
    setIsLoading(true);
    try {
      await authService.signOut();
      triggerToast('info', 'Logged Out 🔒', 'You have been safely signed out of your secure municipal node.');
      onSignOut();
      setMode('login');
      onClose();
    } catch (err: any) {
      console.error(err);
      triggerToast('warning', 'Sign Out Error ⚠️', 'Failed to cleanly revoke credential tokens.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      id="auth-modal-overlay" 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in cursor-pointer"
      onClick={onClose}
    >
      <div 
        id="auth-modal-content"
        className="relative w-full max-w-md overflow-hidden bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl shadow-indigo-950/20 max-h-[90vh] flex flex-col cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 w-1/2 h-1 bg-gradient-to-r from-indigo-500/0 via-indigo-500/40 to-indigo-500/0" />
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800/60 shrink-0">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Key className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 tracking-tight">
                {mode === 'login' && 'District Guard Access'}
                {mode === 'signup' && 'Register Citizen Account'}
                {mode === 'guest-edit' && 'Customize Guest Profile'}
                {mode === 'profile' && 'Municipal Identity Hub'}
              </h3>
              <p className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
                {mode === 'login' && 'Verify Credentials'}
                {mode === 'signup' && 'Create Secure Node'}
                {mode === 'guest-edit' && 'Local Session Config'}
                {mode === 'profile' && 'Active Session'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800/80 rounded-xl text-slate-400 hover:text-rose-400 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Identity Role Selector Tab-bar if Guest (when not logged in with real account) */}
        {mode !== 'profile' && (
          <div className="px-6 pt-3 flex border-b border-slate-800/40 bg-slate-950/20 gap-3 shrink-0">
            <button
              onClick={() => setMode('login')}
              className={`pb-2.5 text-xs font-bold transition-all relative cursor-pointer ${
                mode === 'login' ? 'text-indigo-400 font-bold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Sign In
              {mode === 'login' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full" />}
            </button>
            <button
              onClick={() => setMode('signup')}
              className={`pb-2.5 text-xs font-bold transition-all relative cursor-pointer ${
                mode === 'signup' ? 'text-indigo-400 font-bold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Register
              {mode === 'signup' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full" />}
            </button>
            <button
              onClick={() => setMode('guest-edit')}
              className={`pb-2.5 text-xs font-bold transition-all relative cursor-pointer ${
                mode === 'guest-edit' ? 'text-indigo-400 font-bold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Configure Guest Profile
              {mode === 'guest-edit' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full" />}
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="flex items-start space-x-2.5 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 animate-shake">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-normal">{errorMsg}</p>
            </div>
          )}

          {mode === 'profile' && currentUser ? (
            <div className="space-y-6 text-center py-4">
              <div className="relative inline-block mx-auto">
                <img 
                  src={currentUser.photoURL || "https://images.unsplash.com/photo-1535713875002?w=100&h=100&fit=crop"} 
                  alt={currentUser.displayName || "Citizen"} 
                  className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500 shadow-lg shadow-indigo-500/10 mx-auto"
                />
                <span className="absolute bottom-0 right-0 p-1.5 bg-indigo-500 border border-slate-900 rounded-full text-white">
                  <CheckCircle className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-100">{currentUser.displayName}</h4>
                <p className="text-xs text-slate-400 font-mono font-medium">{currentUser.email}</p>
                <div className="inline-flex items-center px-2.5 py-1 bg-slate-950 border border-slate-800/80 rounded-full text-[10px] font-mono text-indigo-400 font-bold uppercase mt-2">
                  {currentUser.title || 'Civic Guardian'}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 bg-slate-950/60 p-4 border border-slate-800/60 rounded-2xl">
                <div className="text-center p-2.5">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Reputation</span>
                  <span className="text-base font-bold font-mono text-indigo-400">{(currentUser.reputation || 0).toLocaleString()}</span>
                </div>
                <div className="text-center p-2.5 border-l border-slate-800/60">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Experience Level</span>
                  <span className="text-base font-bold font-mono text-emerald-400">Level {currentUser.level || 1}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSignOutAction}
                  disabled={isLoading}
                  className="w-full py-2.5 bg-rose-950 hover:bg-rose-900/80 border border-rose-900/30 hover:border-rose-700/50 text-rose-300 text-xs font-bold rounded-2xl flex items-center justify-center space-x-2 transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isLoading ? 'Revoking Node Connection...' : 'Secure Node Sign Out'}</span>
                </button>
              </div>
            </div>
          ) : mode === 'guest-edit' ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Guest Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ava Mercer"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-2xl text-xs text-slate-200 outline-none placeholder-slate-600 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Reputation Points</label>
                <input
                  type="number"
                  value={guestRep}
                  onChange={(e) => setGuestRep(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-2xl text-xs text-slate-200 outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Title / Designation</label>
                <select
                  value={guestTitle}
                  onChange={(e) => setGuestTitle(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-2xl text-xs text-slate-200 outline-none transition-all"
                >
                  <option value="Civic Guardian">Civic Guardian</option>
                  <option value="District Sentinel">District Sentinel</option>
                  <option value="Metro Watchman">Metro Watchman</option>
                  <option value="Infrastructure Analyst">Infrastructure Analyst</option>
                  <option value="Community Hero">Community Hero</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Avatar Preset</label>
                <div className="flex gap-3 py-1">
                  {[
                    { name: 'Ava', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop' },
                    { name: 'Marcus', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
                    { name: 'Elena', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
                    { name: 'Jax', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop' }
                  ].map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setGuestAvatar(preset.url)}
                      className={`relative rounded-full p-0.5 border-2 transition-all cursor-pointer ${
                        guestAvatar === preset.url ? 'border-indigo-500 scale-105' : 'border-slate-800 hover:border-slate-600'
                      }`}
                      title={preset.name}
                    >
                      <img src={preset.url} alt={preset.name} className="w-8 h-8 rounded-full object-cover" />
                      {guestAvatar === preset.url && (
                        <span className="absolute -bottom-1 -right-1 bg-indigo-500 text-white rounded-full p-0.5">
                          <CheckCircle className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onUpdateProfile) {
                    onUpdateProfile(guestName, guestAvatar, guestTitle, guestRep);
                  }
                  triggerToast('success', 'Guest Profile Configured! 👤', `Your guest profile has been updated to ${guestName}.`);
                  onClose();
                }}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
              >
                <span>Apply Profile Customizations</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Citizen Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Ava Mercer"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-2xl text-xs text-slate-200 outline-none placeholder-slate-600 transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@civicpulse.org"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-2xl text-xs text-slate-200 outline-none placeholder-slate-600 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Access Key Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-2xl text-xs text-slate-200 outline-none placeholder-slate-600 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {isLoading 
                    ? 'Synchronizing Node...' 
                    : mode === 'login' ? 'Verify and Access' : 'Establish Node Membership'}
                </span>
              </button>

              {/* Separator */}
              <div className="relative flex items-center justify-center py-2 shrink-0">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800/80" />
                </div>
                <span className="relative px-3 text-[10px] font-mono font-bold text-slate-600 bg-slate-900 uppercase">
                  OR
                </span>
              </div>

              {/* Social Login triggers */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800/80 hover:border-slate-700 text-slate-300 text-xs font-bold rounded-2xl flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                <Chrome className="w-4 h-4 text-rose-400" />
                <span>Sign In with Google</span>
              </button>

              {/* Info Disclaimer */}
              <div className="flex items-start space-x-2 p-3 bg-slate-950/40 border border-slate-800/40 rounded-2xl text-slate-500">
                <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500" />
                <span className="text-[10px] leading-relaxed">
                  Real credentials are encrypted and stored inside Firebase Authentication. Submissions sync seamlessly across all District nodes.
                </span>
              </div>
            </form>
          )}
        </div>

        {/* Footer actions */}
        {mode !== 'profile' && mode !== 'guest-edit' && (
          <div className="p-6 border-t border-slate-800/60 bg-slate-950/40 text-center shrink-0">
            <p className="text-xs text-slate-400">
              {mode === 'login' ? "New citizen in the District?" : "Already have an access node?"}{' '}
              <button
                type="button"
                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                className="text-indigo-400 hover:text-indigo-300 font-bold underline transition-colors focus:outline-none"
              >
                {mode === 'login' ? 'Establish Membership' : 'Sign In'}
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
