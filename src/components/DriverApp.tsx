import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wifi,
  WifiOff,
  Navigation,
  Compass,
  FileCheck,
  CheckCircle,
  TrendingUp,
  Award,
  DollarSign,
  Briefcase,
  AlertCircle,
  Eye,
  Camera,
  Signature,
  History,
  Calendar,
  MapPin,
  Coffee,
  Pause,
  Play,
  XCircle,
  Map,
  ChevronRight,
  Smartphone,
  Check,
  List,
  RefreshCw,
  AlertTriangle,
  Clock,
  Key,
  Sparkles,
  LogOut,
  Mail,
  Lock,
  User,
  UserPlus,
  LogIn,
  Chrome
} from 'lucide-react';
import { Driver, TripRequest, TripStatus, ServiceType } from '../types';
import { auth } from '../lib/workspaceAuth';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  onAuthStateChanged
} from 'firebase/auth';

interface DriverAppProps {
  drivers: Driver[];
  selectedDriverId: string;
  onSelectDriver: (id: string) => void;
  onToggleOnline: (id: string) => void;
  onToggleBreak?: (id: string) => void;
  onDriverCancelTrip?: (driverId: string, reason: string) => void;
  activeTrip: TripRequest | null;
  trips: TripRequest[];
  onAcceptTrip: (driverId: string) => void;
  onUpdateTripStatus: (status: TripStatus) => void;
  onCompleteTrip: (proofPhoto: string, signature: string) => void;
}

export const DriverApp: React.FC<DriverAppProps> = ({
  drivers,
  selectedDriverId,
  onSelectDriver,
  onToggleOnline,
  onToggleBreak,
  onDriverCancelTrip,
  activeTrip,
  trips,
  onAcceptTrip,
  onUpdateTripStatus,
  onCompleteTrip,
}) => {
  const currentDriver = drivers.find((d) => d.id === selectedDriverId) || drivers[0];
  const isOnline = currentDriver.status !== 'offline';
  const isPaused = currentDriver.status === 'paused';

  // Firebase Authentication States
  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [authTab, setAuthTab] = useState<'email' | 'phone'>('email');
  
  // Email/Password States
  const [emailVal, setEmailVal] = useState('');
  const [passwordVal, setPasswordVal] = useState('');
  const [emailName, setEmailName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Phone OTP States
  const [phoneVal, setPhoneVal] = useState('');
  const [otpVal, setOtpVal] = useState('');
  const [verificationId, setVerificationId] = useState<any>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<any>(null);
  
  // General Auth UI States
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [oauthHelpProvider, setOauthHelpProvider] = useState<string | null>(null);

  // Sync state on load
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Setup reCAPTCHA Verifier
  const setupRecaptcha = () => {
    try {
      if (!recaptchaVerifier && document.getElementById('recaptcha-container')) {
        const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {
            console.log('reCAPTCHA verified');
          }
        });
        setRecaptchaVerifier(verifier);
        return verifier;
      }
      return recaptchaVerifier;
    } catch (e: any) {
      console.error('Error setting up reCAPTCHA', e);
      setAuthError(e.message || 'Failed to setup reCAPTCHA verifier.');
    }
  };

  const handleEmailAuth = async () => {
    if (!emailVal || !passwordVal) {
      setAuthError('Please fill in both email and password.');
      return;
    }
    setIsLoading(true);
    setAuthError(null);
    try {
      if (isRegistering) {
        const result = await createUserWithEmailAndPassword(auth, emailVal, passwordVal);
        if (emailName) {
          await updateProfile(result.user, { displayName: emailName });
        }
        setFirebaseUser({ ...result.user, displayName: emailName || result.user.displayName });
      } else {
        await signInWithEmailAndPassword(auth, emailVal, passwordVal);
      }
      setShowAuthGate(false);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendCode = async () => {
    if (!phoneVal) {
      setAuthError('Please enter a valid phone number.');
      return;
    }
    setIsLoading(true);
    setAuthError(null);
    try {
      const verifier = setupRecaptcha();
      const formattedPhone = phoneVal.startsWith('+') ? phoneVal : `+1${phoneVal.replace(/\D/g, '')}`;
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setVerificationId(confirmation);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Failed to send SMS OTP. Try using Simulated Bypass if not configured.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpVal || !verificationId) {
      setAuthError('Please enter the 6-digit verification code.');
      return;
    }
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await verificationId.confirm(otpVal);
      setFirebaseUser(result.user);
      setShowAuthGate(false);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Verification failed. Code may be incorrect or expired.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBypassPhone = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await signInAnonymously(auth);
      const display = `SMS Driver (+1 ${phoneVal || '727-555-0199'})`;
      await updateProfile(result.user, { displayName: display });
      setFirebaseUser({ ...result.user, displayName: display });
      setShowAuthGate(false);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setShowAuthGate(false);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Google Single Sign-On failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnonymousAuth = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await signInAnonymously(auth);
      await updateProfile(result.user, { displayName: 'Anonymous Guest Driver' });
      setFirebaseUser({ ...result.user, displayName: 'Anonymous Guest Driver' });
      setShowAuthGate(false);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Anonymous login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      setFirebaseUser(null);
      setShowAuthGate(false);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowOAuthHelp = (provider: string) => {
    setOauthHelpProvider(provider);
    setAuthError(null);
  };

  const handleSimulatedFederatedAuth = async (providerName: string) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await signInAnonymously(auth);
      const name = providerName.split('.')[0];
      const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
      const display = `${capitalized} Driver (Simulated SSO)`;
      await updateProfile(result.user, {
        displayName: display,
        photoURL: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=120'
      });
      setFirebaseUser({ ...result.user, displayName: display, photoURL: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=120' });
      setShowAuthGate(false);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setIsLoading(false);
      setOauthHelpProvider(null);
    }
  };

  // Digital Signature State
  const [signatureName, setSignatureName] = useState('');
  const [photoSelected, setPhotoSelected] = useState('smile'); // smile | doorstep | countertop
  const [isSigning, setIsSigning] = useState(false);
  
  // Custom canvas ref for signature drawing
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [expandedTripId, setExpandedTripId] = useState<string | null>(null);

  // GPS Simulator State
  const [isGpsOpen, setIsGpsOpen] = useState(false);
  const [gpsPlatform, setGpsPlatform] = useState<'iphone' | 'android'>('iphone');
  const [gpsViewMode, setGpsViewMode] = useState<'map' | 'instructions'>('map');
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [isRouteRecalculated, setIsRouteRecalculated] = useState(false);
  const [isHeavyTraffic, setIsHeavyTraffic] = useState(false);
  const [trafficMessage, setTrafficMessage] = useState<string | null>(null);
  const [hazards, setHazards] = useState<{ id: string; type: 'roadwork' | 'debris' | 'accident'; x: number; y: number; label: string; description: string }[]>([]);
  const [showHazardMenu, setShowHazardMenu] = useState(false);

  const addHazard = (type: 'roadwork' | 'debris' | 'accident', label: string, description: string, x: number, y: number) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newHazard = { id, type, x, y, label, description };
    setHazards(prev => [...prev, newHazard]);
    setShowHazardMenu(false);

    // Auto-remove after 8 seconds (temporary caution marker)
    setTimeout(() => {
      setHazards(prev => prev.filter(h => h.id !== id));
    }, 8000);
  };

  // Cancel Modal State
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Patient no-show at threshold (10 min wait exceeded)');

  // Set up small drawing canvas inside the POD module
  useEffect(() => {
    if (activeTrip?.status === 'arrived_dest' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#0E4257';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
      }
    }
  }, [activeTrip?.status]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    setIsSigning(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsSigning(false);
  };

  const MOCK_PHOTOS = {
    smile: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120', // Senior smiling
    doorstep: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=120', // Doorstep
    countertop: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=120', // Pills countertop
  };

  const handleDriverComplete = () => {
    const photoUrl = MOCK_PHOTOS[photoSelected as keyof typeof MOCK_PHOTOS];
    const signature = signatureName || 'Digitally signed by Recipient';
    onCompleteTrip(photoUrl, signature);
    setSignatureName('');
    setIsSigning(false);
  };

  // Safe estimation helper
  const tripPayout = activeTrip ? (activeTrip.totalFare * 0.82).toFixed(2) : '0.00';

  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'week'>('all');

  const completedTrips = [...trips]
    .filter((t) => {
      if (t.driverId !== currentDriver.id || t.status !== 'completed') return false;
      
      const tripDate = new Date(t.createdAt);
      if (isNaN(tripDate.getTime())) return dateFilter === 'all';

      const today = new Date();
      if (dateFilter === 'today') {
        return tripDate.toDateString() === today.toDateString();
      }
      if (dateFilter === 'yesterday') {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return tripDate.toDateString() === yesterday.toDateString();
      }
      if (dateFilter === 'week') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(0, 0, 0, 0);
        return tripDate >= sevenDaysAgo;
      }
      return true;
    })
    .reverse();

  const formatTripTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Recently';
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch (e) {
      return 'Recently';
    }
  };

  return (
    <div className="relative flex flex-col h-[780px] w-full bg-[#F1F6F7] rounded-[32px] overflow-hidden border-8 border-slate-900 shadow-2xl font-sans">
      
      {/* PHONE NOTCH / STATUS BAR */}
      <div className="absolute top-0 inset-x-0 h-10 bg-[#1C6E8C] z-30 flex justify-between items-center px-6 text-xs text-slate-200">
        <span className="font-semibold font-mono">09:41 AM</span>
        <div className="w-24 h-5 bg-black rounded-b-xl mx-auto absolute left-1/2 -translate-x-1/2 top-0" />
        <div className="flex items-center gap-1">
          <span>5G</span>
          <div className="w-4.5 h-2 bg-slate-200 rounded-sm p-0.5 flex">
            <div className="h-full bg-emerald-500 w-4/5 rounded-2xs" />
          </div>
        </div>
      </div>

      {/* DRIVER APP TOP HEADER */}
      <div className="pt-12 pb-4 px-4 bg-[#1C6E8C] text-white flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
            <Compass className="animate-spin-slow text-[#F2785C]" size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-200 uppercase font-black leading-none block">OnRoute Driver Portal</span>
            <select
              value={selectedDriverId}
              onChange={(e) => onSelectDriver(e.target.value)}
              className="bg-transparent border-none text-sm font-extrabold text-white font-sans focus:outline-none cursor-pointer pr-1"
            >
              {drivers.map((drv) => (
                <option key={drv.id} value={drv.id} className="text-slate-800 bg-white">
                  {drv.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Online/Offline actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onToggleOnline(selectedDriverId)}
            className={`px-2.5 py-1.5 rounded-full flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase transition-all shadow-md cursor-pointer ${
              isOnline ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-slate-200'
            }`}
          >
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span>{isOnline ? 'Online' : 'Offline'}</span>
          </button>
        </div>
      </div>

      {/* DRIVER APP CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">

        {/* Firebase Authentication Banner */}
        <div className="bg-white border border-[#1C6E8C]/10 rounded-2xl p-3 flex justify-between items-center shadow-xs">
          <div className="flex items-center gap-2">
            <div className="p-2.5 bg-gradient-to-br from-[#1C6E8C] to-[#0E4257] rounded-xl text-white">
              <Key size={14} className="text-amber-300 animate-pulse" />
            </div>
            <div className="text-left">
              <span className="text-[9px] font-black uppercase text-slate-400 block leading-none">Sign In or Sign Up</span>
              <span className="text-xs font-bold text-[#0E4257] mt-0.5 block truncate max-w-[150px]">
                {firebaseUser ? (
                  <span className="text-[#3BA99C] font-black">{firebaseUser.displayName || firebaseUser.email || 'Anonymous Guest'}</span>
                ) : (
                  "Offline / Unauthenticated"
                )}
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setAuthError(null);
              setShowAuthGate(true);
            }}
            className="bg-[#1C6E8C] hover:bg-[#135066] text-white text-[10px] font-black py-1.5 px-3 rounded-lg shadow-xs transition-colors cursor-pointer border-none"
          >
            {firebaseUser ? "Manage" : "Sign In"}
          </button>
        </div>
        
        {/* Earnings Indicator Panel */}
        <div className="bg-gradient-to-br from-[#0E4257] to-[#1C6E8C] text-white rounded-2xl p-4 shadow-md">
          <div className="flex justify-between items-center opacity-80 text-xs">
            <span>Today's Earnings Summary</span>
            <span className="text-xs font-bold text-[#F2785C] flex items-center gap-0.5">
              <Award size={12} />
              <span>Hybrid Sedan Service</span>
            </span>
          </div>

          <div className="flex justify-between items-end mt-2">
            <div>
              <span className="text-3xl font-extrabold font-mono text-white">
                ${currentDriver.todayEarnings.toFixed(2)}
              </span>
              <p className="text-[10px] text-slate-300 mt-0.5 font-medium">Guaranteed gross driver payout (82% commission)</p>
            </div>
            
            <div className="text-right flex flex-col items-end leading-tight">
              <span className="text-xl font-black text-[#3BA99C] font-mono leading-none">
                {currentDriver.todayTrips} Trips
              </span>
              <span className="text-[8px] font-black uppercase tracking-wider text-slate-300 mt-1">Completed</span>
              <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">Today</span>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!isOnline ? (
            /* OFFLINE COVER COMPONENT */
            <motion.div
              key="offline-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-2xl p-8 text-center shadow-inner border border-slate-200/50 flex flex-col items-center justify-center space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                <WifiOff size={32} />
              </div>
              <h3 className="font-extrabold text-[#0E4257] text-base">You are Currently Offline</h3>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                Toggle the switch at the top-right to go Online. Once active, you'll receive real-time dispatcher alerts in the Hudson, FL division.
              </p>
              <button
                onClick={() => onToggleOnline(selectedDriverId)}
                className="bg-[#1C6E8C] hover:bg-[#135066] text-white text-xs font-bold py-2.5 px-6 rounded-xl shadow transition-all cursor-pointer"
              >
                Go Online Now
              </button>
            </motion.div>
          ) : isPaused ? (
            /* PAUSED / ON BREAK COVER COMPONENT */
            <motion.div
              key="paused-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-8 text-center shadow-md border border-amber-200/60 flex flex-col items-center justify-center space-y-4"
              id="driver-paused-break-view"
            >
              <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center animate-pulse border border-amber-200">
                <Coffee size={30} />
              </div>
              <div>
                <h3 className="font-extrabold text-[#0E4257] text-base">Shift Paused — On Break</h3>
                <p className="text-[10px] uppercase font-black tracking-wider text-amber-600 mt-0.5">Hudson, FL Division</p>
              </div>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                You are currently taking a quick breather. New incoming dispatch alerts are temporarily held back for your hybrid sedan.
              </p>
              <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl w-full text-left flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block shrink-0" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">Ready to go? Click below to resume.</span>
              </div>
              <button
                onClick={() => onToggleBreak && onToggleBreak(selectedDriverId)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-3 rounded-xl shadow-md active:scale-98 transition-transform cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Play size={14} />
                <span>Resume Shift & Go Online</span>
              </button>
            </motion.div>
          ) : !activeTrip ? (
            /* ONLINE DISPATCH QUEUE */
            <motion.div
              key="empty-queue"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Nearby Active Queue</span>
                <span className="text-[10px] font-bold text-[#3BA99C] animate-pulse flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#3BA99C]" />
                  Scanning Hudson Metro
                </span>
              </div>

              <div className="bg-white rounded-2xl p-8 text-center border border-slate-100 flex flex-col items-center justify-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-[#e6f6f4] text-[#3BA99C] flex items-center justify-center animate-bounce">
                  <Compass size={24} />
                </div>
                <h4 className="font-bold text-[#0E4257] text-sm">Awaiting Companion Requests</h4>
                <p className="text-xs text-slate-500 max-w-[240px] mx-auto leading-relaxed">
                  Use the Customer App on the left to request a ride or medical delivery. It will pop up here instantly!
                </p>
              </div>
            </motion.div>
          ) : activeTrip.status === 'requested' ? (
            /* INCOMING DISPATCH MODAL */
            <motion.div
              key="incoming-trip"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-5 border-2 border-[#F2785C] shadow-xl space-y-4 relative overflow-hidden"
            >
              {/* Alert indicator */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#F2785C] via-[#3BA99C] to-[#1C6E8C] animate-[shimmer_2s_infinite]" />
              
              <div className="flex justify-between items-start pt-1">
                <div>
                  <span className="bg-[#F2785C]/10 text-[#F2785C] text-[9px] font-black py-0.5 px-2 rounded-full uppercase tracking-wider">
                    ALERT: Direct Care Handshake
                  </span>
                  <h3 className="text-base font-extrabold text-[#0E4257] mt-1 capitalize">
                    {activeTrip.serviceType} Requested
                  </h3>
                </div>
                
                <span className="text-lg font-black text-[#3BA99C] font-mono">
                  ${tripPayout}
                </span>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-2 font-medium text-slate-700">
                <div className="flex gap-2">
                  <span className="font-bold text-[#1C6E8C] shrink-0 w-12">PICKUP:</span>
                  <span className="truncate">{activeTrip.fromAddress}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-[#F2785C] shrink-0 w-12">DROPOFF:</span>
                  <span className="truncate">{activeTrip.toAddress}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200/60 pt-2 text-[10px] text-slate-500">
                  <span>Distance: {activeTrip.estimatedMiles} Miles</span>
                  <span className="font-bold text-[#0E4257]">
                    {activeTrip.caregiver.enabled ? 'Caregiver Managed' : 'Direct Booking'}
                  </span>
                </div>
              </div>

              {/* Special Senior Care Needs Card */}
              <div className="bg-orange-50/70 rounded-xl p-3 border border-orange-100 flex gap-2 items-start text-[11px] text-orange-800">
                <AlertCircle size={16} className="text-[#F2785C] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Patient: {activeTrip.customerName}</span>
                  <p className="text-orange-700 mt-0.5">
                    "Needs folding walker support. Escort physically to threshold. Hard of hearing."
                  </p>
                </div>
              </div>

              {/* Add-on requirements listed */}
              <div className="flex flex-wrap gap-1">
                {Object.entries(activeTrip.careChecklist)
                  .filter(([_, val]) => val)
                  .map(([key], i) => (
                    <span key={i} className="bg-slate-100 text-slate-600 text-[9px] font-bold py-1 px-2 rounded-lg capitalize border border-slate-200">
                      ★ {key === 'helpToDoor' ? 'Escort Helper' : key === 'carryInside' ? 'Carry Items' : key === 'wellnessCheck' ? 'Wellness Inquire' : 'Companion'}
                    </span>
                  ))}
              </div>

              <button
                onClick={() => onAcceptTrip(selectedDriverId)}
                className="w-full bg-[#3BA99C] hover:bg-[#2c857b] text-white font-extrabold py-3 rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-98 transition-transform cursor-pointer"
              >
                <CheckCircle size={16} />
                <span>Accept & Lock Dispatch Payout</span>
              </button>
            </motion.div>
          ) : (
            /* ACTIVE JOB CONTROLS VIEW */
            <motion.div
              key="active-job-details"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Trip summary header */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2 mb-2">
                  <div>
                    <span className="text-[10px] uppercase font-black text-slate-400">Current Assigned Order</span>
                    <h4 className="text-sm font-extrabold text-[#0E4257] capitalize">
                      {activeTrip.customerName}'s {activeTrip.serviceType}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-400">Guaranteed</span>
                    <span className="text-base font-black text-[#3BA99C] font-mono block">${tripPayout}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex gap-1.5 items-start">
                    <span className="text-[9px] uppercase font-black text-[#1C6E8C] bg-slate-100 px-1 py-0.5 rounded shrink-0 mt-0.5">FROM</span>
                    <span className="text-slate-700 font-medium">{activeTrip.fromAddress}</span>
                  </div>
                  <div className="flex gap-1.5 items-start">
                    <span className="text-[9px] uppercase font-black text-[#F2785C] bg-slate-100 px-1 py-0.5 rounded shrink-0 mt-0.5">TO</span>
                    <span className="text-slate-700 font-medium">{activeTrip.toAddress}</span>
                  </div>
                </div>

                <button 
                  onClick={() => setIsGpsOpen(true)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 mt-3 transition-colors cursor-pointer"
                >
                  <Navigation size={13} className="text-[#F2785C]" />
                  <span>Launch External GPS Navigation (Demo)</span>
                </button>
              </div>

              {/* Patient CRM and Companion checklist reminders */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
                <h5 className="text-xs font-black uppercase text-[#0E4257] tracking-wider">Compassion Handshake Duties</h5>
                
                <div className="p-2.5 bg-orange-50 rounded-xl border border-orange-100 text-[11px] text-orange-950">
                  <span className="font-bold text-orange-800">Special Patient Alert:</span>
                  <p className="mt-0.5 leading-relaxed">
                    Senior Mary Jenkins uses a folding walker. She is very hard of hearing, so knock loudly and speak with a warm, steady cadence. Daughter Sarah is monitoring this trip remotely.
                  </p>
                </div>

                {/* Checklist checkboxes */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  {[
                    { key: 'helpToDoor', label: 'Door escort safely provided' },
                    { key: 'carryInside', label: 'Items safely carried and sorted inside' },
                    { key: 'wellnessCheck', label: 'Conducted wellness check questions' },
                  ].map((item) => {
                    const req = activeTrip.careChecklist[item.key as keyof typeof activeTrip.careChecklist];
                    return (
                      <div
                        key={item.key}
                        className={`flex items-center gap-2 p-2 rounded-xl text-xs font-semibold ${
                          req ? 'bg-slate-50 text-slate-700' : 'opacity-40 text-slate-400 line-through'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={!req}
                          defaultChecked={req}
                          className="rounded border-slate-300 text-[#3BA99C] focus:ring-[#3BA99C] h-4 w-4"
                        />
                        <span>{item.label} {req && '★ Required'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PROGRESS WORKFLOW ACCORDION */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
                <span className="text-[10px] uppercase font-black text-slate-400 block mb-2">Progressive Status Handshake</span>

                {activeTrip.status === 'accepted' && (
                  <button
                    onClick={() => onUpdateTripStatus('enroute')}
                    className="w-full bg-[#1C6E8C] hover:bg-[#135066] text-white font-extrabold py-2.5 rounded-xl text-xs shadow transition-colors"
                  >
                    🚀 Trigger "Driver En Route" Alert
                  </button>
                )}

                {activeTrip.status === 'enroute' && (
                  <button
                    onClick={() => onUpdateTripStatus('arrived_pickup')}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-xl text-xs shadow transition-colors"
                  >
                    🔔 I Have Arrived at Senior Threshold
                  </button>
                )}

                {activeTrip.status === 'arrived_pickup' && (
                  <button
                    onClick={() => onUpdateTripStatus('started')}
                    className="w-full bg-[#3BA99C] hover:bg-[#2e8a7f] text-white font-extrabold py-2.5 rounded-xl text-xs shadow transition-colors"
                  >
                    👵 Passenger Onboard - Start Trip Navigation
                  </button>
                )}

                {activeTrip.status === 'started' && (
                  <button
                    onClick={() => onUpdateTripStatus('arrived_dest')}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-2.5 rounded-xl text-xs shadow transition-colors"
                  >
                    🏁 Arrived at Destination Threshold
                  </button>
                )}

                {/* Driver-Side Cancel Dispatch Button */}
                {['accepted', 'enroute', 'arrived_pickup'].includes(activeTrip.status) && (
                  <button
                    onClick={() => setIsCancelOpen(true)}
                    id="btn-driver-cancel-trip"
                    className="w-full mt-2 bg-red-50 hover:bg-red-100 text-red-700 font-extrabold py-2 rounded-xl text-[11px] transition-colors flex items-center justify-center gap-1.5 border border-red-200/50 cursor-pointer shadow-xs"
                  >
                    <XCircle size={13} />
                    <span>Cancel This Dispatch</span>
                  </button>
                )}

                {/* TRIP PROOF OF DELIVERY (POD) MODULE */}
                {activeTrip.status === 'arrived_dest' && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <span className="text-xs font-extrabold text-[#0E4257] flex items-center gap-1">
                      <FileCheck size={14} className="text-[#F2785C]" />
                      Required NEMT Proof of Delivery
                    </span>

                    {/* Camera simulation selection */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Verify Delivery / Escort Image</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'smile', label: 'Smiling Senior' },
                          { id: 'doorstep', label: 'Doorstep Drop' },
                          { id: 'countertop', label: 'Countertop Rx' },
                        ].map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setPhotoSelected(p.id)}
                            className={`p-1 text-[10px] font-bold rounded-lg border text-center transition-all ${
                              photoSelected === p.id
                                ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
                                : 'bg-white border-slate-200 text-slate-500'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>

                      <div className="mt-2 h-20 bg-slate-100 rounded-xl overflow-hidden relative border border-slate-200">
                        <img
                          src={MOCK_PHOTOS[photoSelected as keyof typeof MOCK_PHOTOS]}
                          alt="Proof"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-1.5 right-1.5 bg-black/50 text-white text-[8px] py-0.5 px-1.5 rounded-full flex items-center gap-1">
                          <Camera size={8} />
                          <span>Photo verified</span>
                        </div>
                      </div>
                    </div>

                    {/* Digital Signature Drawing Canvas */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <label className="font-bold">Digital Signature Capture</label>
                        <button onClick={clearCanvas} className="text-indigo-600 font-extrabold hover:underline">
                          Clear Pad
                        </button>
                      </div>

                      <div className="relative border-2 border-dashed border-slate-300 rounded-xl overflow-hidden bg-slate-50">
                        <canvas
                          ref={canvasRef}
                          width={320}
                          height={100}
                          onMouseDown={startDrawing}
                          onMouseMove={draw}
                          onMouseUp={stopDrawing}
                          onMouseLeave={stopDrawing}
                          onTouchStart={startDrawing}
                          onTouchMove={draw}
                          onTouchEnd={stopDrawing}
                          className="w-full h-[100px] cursor-crosshair touch-none"
                        />
                        {!isSigning && (
                          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-[10px] text-slate-400 font-medium">
                            <Signature size={16} className="text-slate-300 mb-1" />
                            <span>Draw recipient signature here with mouse/finger</span>
                          </div>
                        )}
                      </div>

                      <input
                        type="text"
                        value={signatureName}
                        onChange={(e) => setSignatureName(e.target.value)}
                        placeholder="Or enter recipient name manually"
                        className="w-full p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs"
                      />
                    </div>

                    {/* Submit validation button */}
                    <button
                      onClick={handleDriverComplete}
                      className="w-full bg-[#F2785C] hover:bg-[#e0684c] text-white font-extrabold py-3 rounded-xl text-xs shadow-md transition-colors"
                    >
                      ✓ Finalize & Log NEMT Compliance Report
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* COMPLETED TRIP HISTORY SECTION */}
        <div className="pt-4 border-t border-slate-200/60" id="driver-trip-history-section">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-xs font-black uppercase text-[#0E4257] tracking-wider flex items-center gap-1.5">
              <History size={14} className="text-[#1C6E8C]" />
              <span>Driver Trip History ({completedTrips.length})</span>
            </h4>
            <span className="text-[10px] font-bold text-slate-400 font-mono">Payout Tracking</span>
          </div>

          {/* Date Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-2.5 mb-1" id="driver-history-date-filters">
            {[
              { key: 'all', label: 'All Dates' },
              { key: 'today', label: 'Today' },
              { key: 'yesterday', label: 'Yesterday' },
              { key: 'week', label: 'Last 7 Days' }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setDateFilter(filter.key as any)}
                className={`px-2.5 py-1 text-[10px] font-black rounded-lg whitespace-nowrap transition-all cursor-pointer border ${
                  dateFilter === filter.key
                    ? 'bg-[#1C6E8C] text-white border-[#1C6E8C] shadow-xs'
                    : 'bg-white text-slate-500 hover:text-slate-700 border-slate-200/80 hover:bg-slate-50/50'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {completedTrips.length === 0 ? (
            <div className="bg-white rounded-2xl p-5 text-center border border-slate-200/50">
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                No completed dispatches logged for {currentDriver.name} yet today.
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Completed dispatches and deliveries will update live here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {completedTrips.map((trip) => {
                const payout = (trip.totalFare * 0.82).toFixed(2);
                const isExpanded = expandedTripId === trip.id;
                
                return (
                  <div
                    key={trip.id}
                    id={`trip-card-${trip.id}`}
                    className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs hover:border-[#1C6E8C]/30 transition-all text-xs"
                  >
                    {/* Collapsed Header Info */}
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-extrabold text-[#0E4257]">
                            {trip.customerName}
                          </span>
                          <span className="bg-[#1C6E8C]/10 text-[#1C6E8C] font-extrabold text-[9px] px-1.5 py-0.5 rounded uppercase">
                            {trip.serviceType === 'ride' ? '🚗 Ride' : trip.serviceType === 'delivery' ? '💊 Rx Pick' : '🛒 Grocery'}
                          </span>
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-[9px] px-1.5 py-0.5 rounded uppercase flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Verified POD
                          </span>
                        </div>
                        
                        <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                          <Calendar size={10} />
                          <span>{formatTripTime(trip.createdAt)}</span>
                          <span>•</span>
                          <span>{trip.estimatedMiles} miles</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-extrabold text-emerald-600 text-sm block">
                          +${payout}
                        </span>
                        <button
                          id={`btn-toggle-pod-${trip.id}`}
                          onClick={() => setExpandedTripId(isExpanded ? null : trip.id)}
                          className="text-[#1C6E8C] font-extrabold text-[10px] hover:underline focus:outline-none cursor-pointer"
                        >
                          {isExpanded ? 'Hide POD' : 'View Proof'}
                        </button>
                      </div>
                    </div>

                    {/* Address routing summary */}
                    <div className="mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500 space-y-0.5">
                      <div className="flex items-center gap-1 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shrink-0" />
                        <span className="truncate"><strong>From:</strong> {trip.fromAddress}</span>
                      </div>
                      <div className="flex items-center gap-1 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F2785C] inline-block shrink-0" />
                        <span className="truncate"><strong>To:</strong> {trip.toAddress}</span>
                      </div>
                    </div>

                    {/* Expanded Compliance details */}
                    {isExpanded && (
                      <div
                        id={`trip-pod-details-${trip.id}`}
                        className="mt-3 pt-3 border-t border-dashed border-slate-200 space-y-2.5 bg-slate-50 p-2.5 rounded-xl"
                      >
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-extrabold text-slate-400 uppercase">NEMT Handshake Log</span>
                          <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                            <CheckCircle size={10} /> Compliance Cleared
                          </span>
                        </div>

                        {/* Checklist review */}
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(trip.careChecklist)
                            .filter(([_, val]) => val)
                            .map(([key], idx) => (
                              <span key={idx} className="bg-white text-slate-600 border border-slate-200/60 text-[9px] font-semibold py-0.5 px-1.5 rounded">
                                ✓ {key === 'helpToDoor' ? 'Door escort' : key === 'carryInside' ? 'Items carried' : key === 'wellnessCheck' ? 'Wellness check' : 'Companion seat'}
                              </span>
                            ))}
                        </div>

                        {/* POD verification visuals */}
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          {trip.proofPhoto && (
                            <div className="space-y-0.5">
                              <span className="text-[9px] font-bold text-slate-400 block">Verify Escort Photo</span>
                              <div className="h-14 rounded-lg overflow-hidden border border-slate-200 bg-white">
                                <img
                                  src={trip.proofPhoto}
                                  alt="Proof Photo"
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                            </div>
                          )}
                          
                          <div className="space-y-0.5 flex flex-col justify-between">
                            <div>
                              <span className="text-[9px] font-bold text-slate-400 block">Recipient Signature</span>
                              <p className="text-[11px] font-extrabold text-[#0E4257] italic leading-tight mt-0.5 truncate">
                                "{trip.signature || 'Digitally signed'}"
                              </p>
                            </div>
                            <span className="text-[8px] text-slate-400">Captured at threshold drop-off</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* EXTERNAL GPS DEMO MODAL OVERLAY */}
      <AnimatePresence>
        {isGpsOpen && (
          <motion.div
            key="gps-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 z-50 flex flex-col justify-end"
            id="gps-simulator-overlay"
          >
            <div className="bg-slate-900 rounded-t-[32px] p-5 pb-8 border-t border-slate-700 max-h-[92%] overflow-y-auto space-y-4 text-white">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Smartphone size={18} className="text-[#3BA99C]" />
                  <h3 className="font-extrabold text-sm tracking-tight text-white">External GPS Navigation Demo</h3>
                </div>
                <button
                  onClick={() => setIsGpsOpen(false)}
                  className="text-slate-400 hover:text-white bg-slate-800 p-1.5 rounded-full text-xs cursor-pointer"
                  id="btn-close-gps"
                >
                  ✕
                </button>
              </div>

              {/* Device Platform Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-800 rounded-xl">
                <button
                  onClick={() => setGpsPlatform('iphone')}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    gpsPlatform === 'iphone'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white bg-transparent border-none'
                  }`}
                >
                  <span> iPhone (Apple Maps)</span>
                </button>
                <button
                  onClick={() => setGpsPlatform('android')}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    gpsPlatform === 'android'
                      ? 'bg-slate-900 text-white shadow-sm border border-slate-700/50'
                      : 'text-slate-400 hover:text-white bg-transparent border-none'
                  }`}
                >
                  <span>🤖 Android (Google Maps)</span>
                </button>
              </div>

              {/* Navigation View Mode Selector */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-800 rounded-xl" id="gps-view-mode-selector">
                <button
                  onClick={() => setGpsViewMode('map')}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    gpsViewMode === 'map'
                      ? 'bg-[#3BA99C] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white bg-transparent border-none'
                  }`}
                  id="btn-gps-map-mode"
                >
                  <Map size={13} />
                  <span>Map View</span>
                </button>
                <button
                  onClick={() => setGpsViewMode('instructions')}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    gpsViewMode === 'instructions'
                      ? 'bg-[#3BA99C] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white bg-transparent border-none'
                  }`}
                  id="btn-gps-instructions-mode"
                >
                  <List size={13} />
                  <span>Instruction List</span>
                </button>
              </div>

              {/* Route Progress Bar Overlay */}
              <div 
                id="gps-route-progress-bar"
                className={`border rounded-2xl p-3.5 space-y-2.5 shadow-inner transition-all duration-300 ${
                  isHeavyTraffic 
                    ? 'bg-red-950/40 border-red-800/60' 
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5">
                    <Clock size={13} className={isHeavyTraffic ? "text-red-500 animate-pulse" : "text-[#3BA99C] animate-pulse"} />
                    <span className="text-slate-300 font-bold">Route Progress</span>
                    
                    {/* Toggle Traffic View Button */}
                    <button
                      onClick={() => setIsHeavyTraffic(!isHeavyTraffic)}
                      className={`ml-2 px-2 py-0.5 rounded-md text-[9px] font-black uppercase transition-all cursor-pointer border ${
                        isHeavyTraffic 
                          ? 'bg-red-500/20 text-red-400 border-red-500/50 hover:bg-red-500/30' 
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                      id="btn-toggle-traffic-view"
                    >
                      {isHeavyTraffic ? 'Traffic: Heavy' : 'Traffic: Normal'}
                    </button>
                  </div>
                  <div className="text-right">
                    <span className={`font-black text-xs font-mono ${isHeavyTraffic ? 'text-red-400' : 'text-emerald-400'}`}>
                      {isRouteRecalculated 
                        ? (isHeavyTraffic ? '8 min' : '5 min') 
                        : (isHeavyTraffic ? '11 min' : '8 min')} remaining
                    </span>
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {isRouteRecalculated 
                        ? (isHeavyTraffic ? '1.9 miles left • ETA 09:49 AM' : '1.9 miles left • ETA 09:46 AM') 
                        : (isHeavyTraffic ? '2.4 miles left • ETA 09:52 AM' : '2.4 miles left • ETA 09:49 AM')}
                    </span>
                  </div>
                </div>

                {isHeavyTraffic && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg py-1 px-2.5 flex items-center gap-1.5 text-[9px] font-black text-red-400 animate-pulse">
                    <AlertTriangle size={10} className="text-red-500 shrink-0" />
                    <span>TRAFFIC ALERT: Congested path detected (+3 min added)</span>
                  </div>
                )}

                <div className="relative pt-1">
                  {/* Progress track */}
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-700 ease-out ${
                        isHeavyTraffic 
                          ? 'bg-gradient-to-r from-red-600 to-amber-500' 
                          : 'bg-gradient-to-r from-[#3BA99C] to-emerald-400'
                      }`}
                      style={{ width: isRouteRecalculated ? '75%' : '40%' }}
                    />
                  </div>
                  {/* Vehicle indicator on progress bar */}
                  <div 
                    className="absolute top-[-2px] transition-all duration-700 ease-out"
                    style={{ left: isRouteRecalculated ? 'calc(75% - 10px)' : 'calc(40% - 10px)' }}
                  >
                    <div className={`text-white p-1 rounded-full shadow-md border border-white/20 animate-pulse transition-all duration-300 ${
                      isHeavyTraffic ? 'bg-red-600' : 'bg-[#3BA99C]'
                    }`}>
                      <Navigation size={10} className="rotate-45" />
                    </div>
                  </div>
                </div>
                <div className="flex justify-between text-[9px] text-slate-400 font-bold leading-none">
                  <span>Start</span>
                  <span className={isHeavyTraffic ? 'text-red-400' : 'text-emerald-400'}>
                    {isRouteRecalculated 
                      ? (isHeavyTraffic ? '75% Completed (Heavy Traffic)' : '75% Completed (Alternative Bypass)') 
                      : (isHeavyTraffic ? '40% Completed (Heavy Traffic)' : '40% Completed (On Schedule)')}
                  </span>
                  <span>Destination</span>
                </div>
              </div>

              {/* Simulated Map / Instruction View Screen */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-700 h-64 bg-slate-950 flex flex-col justify-between p-3">
                {gpsViewMode === 'map' ? (
                  <>
                    {/* Outer Map Placeholder - Styled as abstract GPS route */}
                    <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#2c3e50_1px,transparent_1px)] [background-size:16px_16px] bg-slate-950" />
                    
                    {/* Route path vector */}
                    <svg className="absolute inset-0 w-full h-full text-emerald-500 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                      {isRouteRecalculated ? (
                        <>
                          {/* Congested Original Path in Red */}
                          <path
                            d="M 50 200 Q 150 180 180 120 T 320 50"
                            fill="none"
                            stroke="#EF4444"
                            strokeWidth="5"
                            strokeLinecap="round"
                            style={{ strokeDasharray: '6, 4' }}
                          />
                          {/* Alternative Cleared Path in Bright Cyan/Teal */}
                          <path
                            d="M 50 200 Q 80 110 200 90 T 320 50"
                            fill="none"
                            stroke={gpsPlatform === 'iphone' ? '#00CAFF' : '#10B981'}
                            strokeWidth="7"
                            strokeLinecap="round"
                            className="animate-pulse"
                          />
                        </>
                      ) : (
                        <path
                          d="M 50 200 Q 150 180 180 120 T 320 50"
                          fill="none"
                          stroke={gpsPlatform === 'iphone' ? '#007AFF' : '#10B981'}
                          strokeWidth="6"
                          strokeLinecap="round"
                          style={{ strokeDasharray: '12, 6' }}
                        />
                      )}
                      <circle cx="50" cy="200" r="6" fill="#EF4444" />
                      <circle cx="320" cy="50" r="6" fill="#10B981" />
                    </svg>

                    {/* Active Temporary Hazards Markers on Map */}
                    {hazards.map(hazard => (
                      <div
                        key={hazard.id}
                        className="absolute z-30 flex flex-col items-center animate-bounce cursor-pointer"
                        style={{ left: `${hazard.x}px`, top: `${hazard.y}px`, transform: 'translate(-50%, -100%)' }}
                        title={`${hazard.label}: ${hazard.description} (Click to clear)`}
                        onClick={() => setHazards(prev => prev.filter(h => h.id !== hazard.id))}
                        id={`hazard-marker-${hazard.id}`}
                      >
                        <div className="bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md text-[9px] font-black flex items-center gap-1 shadow-lg border border-amber-400 whitespace-nowrap">
                          <AlertTriangle size={10} className="text-slate-950 shrink-0" />
                          <span>{hazard.label}</span>
                        </div>
                        <div className="w-1.5 h-1.5 bg-amber-500 rotate-45 -mt-0.5 shadow-md border-r border-b border-amber-400" />
                      </div>
                    ))}

                    {/* Recalculate Route Control Button */}
                    <button
                      onClick={() => {
                        setIsRecalculating(true);
                        setTimeout(() => {
                          setIsRecalculating(false);
                          setIsRouteRecalculated(prev => !prev);
                        }, 1000);
                      }}
                      disabled={isRecalculating}
                      className="absolute right-3 top-[76px] z-20 bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 hover:border-slate-600 rounded-full py-1 px-2.5 text-[10px] font-bold flex items-center gap-1 shadow-lg cursor-pointer transition-all active:scale-95"
                      id="btn-recalculate-route"
                    >
                      <RefreshCw size={10} className={isRecalculating ? "animate-spin" : ""} />
                      <span>{isRecalculating ? "Calculating..." : isRouteRecalculated ? "Restore Original" : "Recalculate"}</span>
                    </button>

                    {/* Hazard Reporter Button */}
                    <div className="absolute left-3 top-[76px] z-20">
                      <button
                        onClick={() => setShowHazardMenu(prev => !prev)}
                        className="bg-slate-900/95 hover:bg-slate-800 text-white border border-slate-700 hover:border-slate-600 rounded-full py-1 px-2.5 text-[10px] font-bold flex items-center gap-1.5 shadow-lg cursor-pointer transition-all active:scale-95"
                        id="btn-report-hazard"
                      >
                        <AlertTriangle size={10} className="text-amber-400" />
                        <span>Hazard Reporter</span>
                      </button>

                      {/* Hazard Options Dropdown */}
                      {showHazardMenu && (
                        <div className="absolute left-0 mt-1 w-36 bg-slate-950/95 border border-slate-800 rounded-xl p-1.5 shadow-xl space-y-1 z-35" id="hazard-menu-dropdown">
                          <div className="text-[8px] font-black text-slate-500 uppercase px-1.5 py-0.5">Report Obstruction</div>
                          <button
                            onClick={() => addHazard('roadwork', 'Road Work', 'Construction crews active on route', 170, 115)}
                            className="w-full text-left px-2 py-1 text-[10px] font-bold text-white hover:bg-[#3BA99C] rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 border-none bg-transparent"
                            id="btn-report-roadwork"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Road Work
                          </button>
                          <button
                            onClick={() => addHazard('debris', 'Heavy Debris', 'Debris reported on road lanes', 120, 155)}
                            className="w-full text-left px-2 py-1 text-[10px] font-bold text-white hover:bg-[#3BA99C] rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 border-none bg-transparent"
                            id="btn-report-debris"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                            Heavy Debris
                          </button>
                          <button
                            onClick={() => addHazard('accident', 'Accident Scene', 'Minor accident on shoulder', 220, 95)}
                            className="w-full text-left px-2 py-1 text-[10px] font-bold text-white hover:bg-[#3BA99C] rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 border-none bg-transparent"
                            id="btn-report-accident"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            Accident Scene
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Traffic & Alternative Route Info Badges */}
                    {isRouteRecalculated && (
                      <>
                        <div className="absolute left-[130px] top-[135px] z-10 bg-red-950/90 border border-red-500/30 text-red-400 text-[8px] font-black px-1.5 py-0.5 rounded-md flex items-center gap-1 shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <span>Heavy Traffic (+3m)</span>
                        </div>
                        <div className="absolute left-[65px] top-[75px] z-10 bg-emerald-950/90 border border-emerald-500/30 text-emerald-400 text-[8px] font-black px-1.5 py-0.5 rounded-md flex items-center gap-1 shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>Alt Route (Saves 3m)</span>
                        </div>
                      </>
                    )}

                    {/* Loading/Recalculating State Cover */}
                    {isRecalculating && (
                      <div className="absolute inset-0 bg-slate-950/70 z-30 flex flex-col items-center justify-center gap-2">
                        <RefreshCw size={24} className="text-[#3BA99C] animate-spin" />
                        <span className="text-[10px] text-white font-extrabold tracking-wider uppercase">Recalculating efficient route...</span>
                      </div>
                    )}

                    {/* Platform-specific instruction box */}
                    {gpsPlatform === 'iphone' ? (
                      /* iOS CarPlay / Apple Maps Style */
                      <div className="bg-white text-slate-900 rounded-xl p-3 shadow-lg z-10 border border-slate-100 flex items-start gap-2.5">
                        <div className="bg-[#007AFF] text-white p-2 rounded-lg shrink-0">
                          <Navigation size={20} className="rotate-45" />
                        </div>
                        <div className="space-y-0.5 text-left">
                          <span className="text-[10px] font-black uppercase text-[#007AFF] tracking-wider leading-none">Apple Maps Guide</span>
                          <p className="text-xs font-black text-slate-800">
                            {isRouteRecalculated 
                              ? "In 300 feet, keep left to take Old Dixie Bypass" 
                              : "In 500 feet, turn right onto Hudson Ave"}
                          </p>
                          <p className="text-[10px] text-slate-500 font-bold">
                            {isRouteRecalculated 
                              ? "Bypassing traffic congestion (Saves 3 mins)" 
                              : "Safe speed reminder: 30 MPH (NEMT Care Zone)"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      /* Android Auto / Google Maps Style */
                      <div className="bg-[#1F2937] text-white rounded-xl p-3 shadow-lg z-10 border border-slate-700 flex items-start gap-2.5">
                        <div className="bg-[#10B981] text-white p-2 rounded-lg shrink-0">
                          <Navigation size={20} className="-rotate-90" />
                        </div>
                        <div className="space-y-0.5 text-left">
                          <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider leading-none">Google Maps Navigation</span>
                          <p className="text-xs font-black text-white">
                            {isRouteRecalculated 
                              ? "Re-routing: Head west on Old Dixie Bypass" 
                              : "Head north on US-19 toward Old Dixie Hwy"}
                          </p>
                          <p className="text-[10px] text-slate-300 font-medium">
                            {isRouteRecalculated 
                              ? "Alternative route selected • Fuel efficient speed" 
                              : "Smooth acceleration active • Passenger Escort Protocol"}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Arrival Buffer Indicator */}
                    <div 
                      id="arrival-buffer-indicator"
                      className="absolute bottom-16 right-3 left-3 z-20 bg-slate-950/95 border border-[#3BA99C]/50 rounded-xl p-2 flex items-center justify-between text-[10px] shadow-lg animate-pulse"
                    >
                      <div className="flex items-center gap-1.5">
                        <div className="bg-[#3BA99C]/20 text-[#3BA99C] p-1 rounded shrink-0">
                          <Clock size={11} className="animate-spin" style={{ animationDuration: '4s' }} />
                        </div>
                        <div className="text-left">
                          <span className="text-[8px] font-black uppercase text-[#3BA99C] tracking-wide block leading-none">NEMT Arrival Buffer</span>
                          <span className="text-[10px] font-extrabold text-white leading-tight">
                            {isRouteRecalculated ? "10 - 13 min window" : "13 - 16 min window"}
                          </span>
                        </div>
                      </div>
                      <div className="text-right text-[8px] text-slate-300 leading-normal">
                        <span className="block font-bold text-amber-400">Includes 5m NEMT Assistance</span>
                        <span className="text-slate-400 font-mono">
                          Est: {isRouteRecalculated ? "09:44 - 09:47 AM" : "09:47 - 09:50 AM"}
                        </span>
                      </div>
                    </div>

                    {/* Middle Navigation Stats Overlay */}
                    <div className="z-10 bg-slate-900/90 backdrop-blur-xs p-2.5 rounded-xl border border-slate-800 flex justify-between items-center text-xs mt-auto w-full">
                      <div className="text-left">
                        <p className="text-[10px] text-slate-400 uppercase font-black">Destination</p>
                        <p className="font-extrabold text-white truncate max-w-[150px]">{activeTrip ? activeTrip.toAddress : 'Hudson Center'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-emerald-400 font-extrabold">
                          {isRouteRecalculated ? '5 min remaining' : '8 min remaining'}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {isRouteRecalculated ? '1.9 miles • ETA 09:46 AM' : '2.4 miles • ETA 09:49 AM'}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  /* High-Visibility Turn-by-Turn Instruction List mode */
                  <div className="z-10 flex flex-col h-full text-left w-full overflow-y-auto space-y-2.5">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                      <span className="text-[10px] font-extrabold text-[#3BA99C] uppercase tracking-wider">Driver Turn-by-Turn Instructions</span>
                      <span className="text-[10px] font-mono text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/50 border border-emerald-900/30">
                        {isRouteRecalculated ? "Bypass Active" : "High Visibility Mode"}
                      </span>
                    </div>

                    <div className="flex-1 space-y-2 overflow-y-auto pr-1">
                      {/* Active Hazards Alert Banner */}
                      {hazards.length > 0 && (
                        <div className="bg-amber-950/70 border border-amber-500/40 rounded-xl p-2.5 flex items-start gap-2 animate-pulse" id="instruction-hazard-alert">
                          <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5 animate-bounce" />
                          <div className="text-left">
                            <p className="text-[9px] font-black text-amber-300 uppercase tracking-wider">Road Hazard Obstruction Alert</p>
                            {hazards.map(hazard => (
                              <p key={hazard.id} className="text-xs text-slate-100 font-extrabold mt-0.5">
                                • {hazard.label}: {hazard.description}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Active Step */}
                      <div className="bg-[#1C6E8C]/20 border border-[#1C6E8C]/60 rounded-xl p-3 flex gap-3 items-center">
                        <div className="bg-[#1C6E8C] text-white p-2 rounded-lg shrink-0">
                          <Navigation size={18} className="-rotate-90" />
                        </div>
                        <div className="flex-1">
                          <p className="font-extrabold text-white text-[13px] leading-snug">
                            {isRouteRecalculated 
                              ? "Head west on Old Dixie Bypass (bypassing congestion)" 
                              : "Head north on US-19 toward Old Dixie Hwy"}
                          </p>
                          <div className="flex justify-between text-[10px] text-slate-300 mt-1">
                            <span>{isRouteRecalculated ? "Go 0.5 miles" : "Go 0.8 miles"}</span>
                            <span className="text-[#3BA99C] font-black uppercase tracking-wider text-[9px]">CURRENT STEP</span>
                          </div>
                        </div>
                      </div>

                      {/* Next Step */}
                      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 flex gap-3 items-center opacity-90">
                        <div className="bg-slate-800 text-slate-400 p-2 rounded-lg shrink-0">
                          <Navigation size={18} className="rotate-45" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-slate-200 text-xs leading-snug">
                            {isRouteRecalculated 
                              ? "Turn right onto Fivay Rd" 
                              : "Turn right onto Hudson Ave"}
                          </p>
                          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                            <span>
                              {isRouteRecalculated 
                                ? "In 0.5 miles • Then continue for 1.4 miles" 
                                : "In 0.8 miles • Then continue for 1.4 miles"}
                            </span>
                            <span className="text-slate-500 font-bold text-[9px]">NEXT</span>
                          </div>
                        </div>
                      </div>

                      {/* Final Destination */}
                      <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-3 flex gap-3 items-center opacity-70">
                        <div className="bg-slate-800 text-slate-400 p-2 rounded-lg shrink-0">
                          <MapPin size={18} className="text-emerald-500" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-slate-300 text-xs leading-snug">Arrive at {activeTrip ? activeTrip.toAddress : 'Hudson Center'}</p>
                          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                            <span>Total distance: {isRouteRecalculated ? "1.9 miles" : "2.4 miles"}</span>
                            <span className="text-emerald-500 font-bold text-[9px]">DESTINATION</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Info Text about Openly GPS */}
              <div className="bg-slate-850 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs text-left text-slate-300">
                <span className="text-[10px] font-extrabold text-[#3BA99C] uppercase tracking-wider block">How It Works in Production:</span>
                <p className="leading-relaxed text-[11px]">
                  OnRoute leverages <strong>Deep-Link Routing Protocols</strong> to open external turn-by-turn navigators natively on smartphones. 
                </p>
                <ul className="space-y-1 text-slate-400 text-[10px] list-disc list-inside mt-1.5">
                  <li><strong>iOS Devices</strong>: Opens Apple Maps via <code className="bg-slate-900 text-[#F2785C] px-1 py-0.2 rounded font-mono">maps://?daddr=Coordinates</code> or CarPlay overlay.</li>
                  <li><strong>Android Devices</strong>: Deep-links to Google Maps / Android Auto via <code className="bg-slate-900 text-[#F2785C] px-1 py-0.2 rounded font-mono">google.navigation:q=Address</code>.</li>
                  <li><strong>Care Handshake Sync</strong>: Relays real-time progress, safety telemetry, and ETA updates straight back to the Caregiver Web Monitor.</li>
                </ul>
              </div>

              {/* Action button */}
              <button
                onClick={() => setIsGpsOpen(false)}
                className="w-full bg-[#1C6E8C] hover:bg-[#135066] text-white font-extrabold py-3 rounded-xl text-xs shadow-md transition-colors cursor-pointer"
              >
                Return to Driver Companion App
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TRIP CANCELLATION DIALOG MODAL */}
      <AnimatePresence>
        {isCancelOpen && (
          <motion.div
            key="cancel-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 z-50 flex flex-col justify-end"
            id="driver-cancellation-overlay"
          >
            <div className="bg-white rounded-t-[32px] p-5 pb-8 border-t-2 border-red-200 max-h-[92%] overflow-y-auto space-y-4 text-slate-800">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <XCircle size={18} className="text-red-500" />
                  <h3 className="font-extrabold text-sm tracking-tight text-[#0E4257]">Cancel Current Dispatch?</h3>
                </div>
                <button
                  onClick={() => setIsCancelOpen(false)}
                  className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1 rounded-full text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-xs text-red-900 leading-relaxed text-left">
                <strong>Standard NEMT Regulation Notice:</strong> Cancelling dispatches directly impacts fleet efficiency and customer schedules. Please supply a valid non-emergency compliance reason below.
              </div>

              {/* Reason Picker */}
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Select Cancellation Reason</label>
                <div className="space-y-1.5">
                  {[
                    'Patient no-show at threshold (10 min wait exceeded)',
                    'Emergency medical situation (escalated to 911 / EMS)',
                    'Vehicle breakdown / physical flat tire',
                    'Incorrect pickup coordinates provided by caregiver',
                    'Unsafe weather / hazard near escort corridor'
                  ].map((reason, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCancelReason(reason)}
                      className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold border flex items-center justify-between transition-all cursor-pointer bg-white ${
                        cancelReason === reason
                          ? 'bg-red-50/50 border-red-500 text-red-950'
                          : 'bg-slate-50 border-slate-200/60 text-slate-600 hover:bg-slate-100/50'
                      }`}
                    >
                      <span className="pr-4">{reason}</span>
                      {cancelReason === reason && <Check size={14} className="text-red-500 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Confirm Cancel Actions */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => setIsCancelOpen(false)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3 rounded-xl text-xs transition-colors cursor-pointer border-none"
                >
                  Keep Active
                </button>
                <button
                  onClick={() => {
                    if (onDriverCancelTrip) {
                      onDriverCancelTrip(currentDriver.id, cancelReason);
                    }
                    setIsCancelOpen(false);
                  }}
                  id="btn-confirm-cancel-trip"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-md transition-all cursor-pointer border-none"
                >
                  Confirm & Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIREBASE AUTHENTICATION PORTAL MODAL OVERLAY */}
      <AnimatePresence>
        {showAuthGate && (
          <motion.div
            key="firebase-auth-portal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 z-50 flex flex-col justify-end text-left"
          >
            <div className="bg-white rounded-t-[32px] p-5 pb-8 max-h-[92%] overflow-y-auto flex flex-col justify-between text-[#0E4257] shadow-2xl relative">
              {/* Top drag bar */}
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 shrink-0" />
              
              {/* Close Button */}
              <button
                onClick={() => setShowAuthGate(false)}
                className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-850 p-2 rounded-full text-xs transition-colors cursor-pointer border-none"
              >
                ✕
              </button>

              {/* Branding Header */}
              <div className="text-center space-y-1 mb-4 shrink-0">
                <div className="w-12 h-12 bg-gradient-to-tr from-[#1C6E8C] to-[#3BA99C] rounded-2xl mx-auto flex items-center justify-center text-white shadow-md">
                  <Key size={22} className="text-amber-300 animate-pulse" />
                </div>
                <h3 className="font-extrabold text-base tracking-tight text-[#0E4257]">OnRoute Driver Identity Gate</h3>
                <p className="text-[10px] text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Enterprise-grade authentication with Firebase Identity Services. Enable direct GPS and telemetry link.
                </p>
              </div>

              {/* Authentication Mode Tabs */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F6F7] rounded-xl text-[10px] font-black uppercase text-center mb-4 shrink-0">
                <button
                  onClick={() => { setAuthTab('email'); setAuthError(null); }}
                  className={`py-2 rounded-lg transition-all cursor-pointer border-none ${authTab === 'email' ? 'bg-white text-[#1C6E8C] shadow-xs font-black' : 'text-slate-500 font-bold hover:text-slate-800'}`}
                >
                  📧 Email
                </button>
                <button
                  onClick={() => { setAuthTab('phone'); setAuthError(null); }}
                  className={`py-2 rounded-lg transition-all cursor-pointer border-none ${authTab === 'phone' ? 'bg-white text-[#1C6E8C] shadow-xs font-black' : 'text-slate-500 font-bold hover:text-slate-800'}`}
                >
                  📱 Phone
                </button>
              </div>

              {/* Active Tab Forms */}
              <div className="flex-1 space-y-3">
                {/* 1. Email Tab */}
                {authTab === 'email' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-[#1C6E8C]">{isRegistering ? "Register Account" : "Access Credentials"}</span>
                      <button 
                        onClick={() => { setIsRegistering(!isRegistering); setAuthError(null); }} 
                        className="text-[#3BA99C] text-[10px] font-black uppercase hover:underline cursor-pointer bg-transparent border-none"
                      >
                        {isRegistering ? "or Switch to Sign In" : "or Create Driver Profile"}
                      </button>
                    </div>

                    {isRegistering && (
                      <div className="text-left">
                        <label className="text-[9px] font-extrabold uppercase text-slate-400">Driver Display Name</label>
                        <input
                          type="text"
                          value={emailName}
                          onChange={(e) => setEmailName(e.target.value)}
                          placeholder="Captain Ronald"
                          className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#1C6E8C]"
                        />
                      </div>
                    )}

                    <div className="text-left">
                      <label className="text-[9px] font-extrabold uppercase text-slate-400">Email Address</label>
                      <input
                        type="email"
                        value={emailVal}
                        onChange={(e) => setEmailVal(e.target.value)}
                        placeholder="driver@onroute.com"
                        className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#1C6E8C]"
                      />
                    </div>

                    <div className="text-left">
                      <label className="text-[9px] font-extrabold uppercase text-slate-400">Security Password</label>
                      <input
                        type="password"
                        value={passwordVal}
                        onChange={(e) => setPasswordVal(e.target.value)}
                        placeholder="••••••••"
                        className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#1C6E8C]"
                      />
                    </div>

                    {authError && (
                      <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-800 text-[10px] font-semibold rounded-xl flex gap-1.5 items-start text-left">
                        <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                        <span>{authError}</span>
                      </div>
                    )}

                    <button
                      onClick={handleEmailAuth}
                      disabled={isLoading}
                      className="w-full bg-[#1C6E8C] hover:bg-[#135066] disabled:opacity-50 text-white text-xs font-black py-3 rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 border-none animate-none"
                    >
                      {isLoading ? <RefreshCw className="animate-spin" size={13} /> : (isRegistering ? <UserPlus size={13} /> : <LogIn size={13} />)}
                      <span>{isRegistering ? "Create & Open Driver Account" : "Access Driver Console"}</span>
                    </button>

                    <div className="text-center text-[9px] font-black text-slate-300 uppercase tracking-widest my-1.5 shrink-0">— OR —</div>

                    <button
                      onClick={handleGoogleAuth}
                      disabled={isLoading}
                      className="w-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-black py-3 rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Chrome size={14} className="text-rose-500" />
                      <span>{isRegistering ? "Sign up with Google" : "Sign in with Google"}</span>
                    </button>
                  </div>
                )}

                {/* 2. SMS Tab */}
                {authTab === 'phone' && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase text-[#1C6E8C] block text-left">Verify Mobile via SMS</span>
                    
                    {!verificationId ? (
                      <div className="space-y-3">
                        <div className="text-left">
                          <label className="text-[9px] font-extrabold uppercase text-slate-400">Cell Phone Number</label>
                          <div className="flex gap-1.5 mt-1">
                            <span className="bg-slate-100 border border-slate-200 p-2 rounded-xl text-xs font-bold">+1</span>
                            <input
                              type="tel"
                              value={phoneVal}
                              onChange={(e) => setPhoneVal(e.target.value)}
                              placeholder="727-555-0199"
                              className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-[#1C6E8C] text-slate-800"
                            />
                          </div>
                        </div>

                        <div id="recaptcha-container" className="my-1"></div>

                        {authError && (
                          <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-800 text-[10px] font-semibold rounded-xl flex gap-1.5 items-start text-left">
                            <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                            <span>{authError}</span>
                          </div>
                        )}

                        <button
                          onClick={handleSendCode}
                          disabled={isLoading}
                          className="w-full bg-[#1C6E8C] hover:bg-[#135066] disabled:opacity-50 text-white text-xs font-black py-3 rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5 border-none"
                        >
                          {isLoading ? <RefreshCw className="animate-spin" size={13} /> : <span>Send OTP Verification SMS</span>}
                        </button>

                        <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 text-[10px] text-amber-800 leading-relaxed space-y-1 text-left">
                          <span className="font-extrabold block">⚙️ Firebase SMS Sandboxing Hint:</span>
                          <span>For local testing without standard phone billing, use Firebase Sandbox codes or tap below to authenticate with a robust mock SMS profile backed by a real Firebase session.</span>
                          <button
                            onClick={handleBypassPhone}
                            className="text-amber-900 font-extrabold underline block hover:text-amber-950 mt-1 bg-transparent border-none cursor-pointer text-left p-0"
                          >
                            Bypass SMS using Secure Mock Integration →
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="text-left">
                          <label className="text-[9px] font-extrabold uppercase text-slate-400">6-Digit Verification OTP Code</label>
                          <input
                            type="text"
                            value={otpVal}
                            onChange={(e) => setOtpVal(e.target.value)}
                            placeholder="123456"
                            maxLength={6}
                            className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center font-mono font-extrabold text-lg tracking-widest focus:outline-none focus:border-[#1C6E8C] text-slate-800"
                          />
                        </div>

                        {authError && (
                          <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-800 text-[10px] font-semibold rounded-xl flex gap-1.5 items-start text-left">
                            <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                            <span>{authError}</span>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            onClick={() => setVerificationId(null)}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black py-3 rounded-xl transition-colors cursor-pointer border-none"
                          >
                            Back
                          </button>
                          <button
                            onClick={handleVerifyOtp}
                            disabled={isLoading}
                            className="flex-2 bg-[#3BA99C] hover:bg-[#2c857b] disabled:opacity-50 text-white text-xs font-black py-3 rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5 border-none"
                          >
                            {isLoading ? <RefreshCw className="animate-spin" size={13} /> : <CheckCircle size={13} />}
                            <span>Verify & Enter</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* SSO and Guest Tabs Removed */}
              </div>

              {/* Status / Log out Footer */}
              <div className="pt-4 border-t border-slate-100 mt-4 text-center shrink-0">
                {firebaseUser ? (
                  <div className="space-y-2">
                    <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-[11px] text-emerald-800 flex items-center justify-between text-left">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle size={14} className="text-emerald-600 shrink-0" />
                        <div>
                          <span className="font-extrabold block leading-none">Security Sync Verified</span>
                          <span className="text-[9px] text-slate-500 block truncate max-w-[180px]">ID: {firebaseUser.email || firebaseUser.displayName || firebaseUser.uid}</span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-600 text-white font-black px-2 py-0.5 rounded-md uppercase shrink-0">CONNECTED</span>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black py-2.5 rounded-xl transition-colors cursor-pointer border border-rose-100 flex items-center justify-center gap-1.5"
                    >
                      <LogOut size={13} />
                      <span>Disconnect Firebase Account Session</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">
                    🔒 Secured via Firebase Identity Broker
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
