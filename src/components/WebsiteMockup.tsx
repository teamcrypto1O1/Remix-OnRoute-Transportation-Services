import React, { useState, useMemo } from 'react';
import { 
  Globe, 
  Presentation, 
  FileText, 
  Calculator, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Phone, 
  Heart, 
  Clock, 
  MapPin, 
  Shield, 
  Plus, 
  Trash2, 
  FileSpreadsheet, 
  ExternalLink,
  DollarSign,
  AlertCircle,
  User,
  LogIn,
  LogOut,
  Users,
  Activity,
  CheckCircle2,
  Trash
} from 'lucide-react';
import { TripRequest, Driver, TripStatus, ServiceType } from '../types';

interface SavedPlace {
  id: string;
  label: string;
  icon: string;
  address: string;
}

interface WebsiteMockupProps {
  onboardEngine?: any;
  onRequestTrip?: (trip: TripRequest) => void;
  trips?: TripRequest[];
  drivers?: Driver[];
  onManualDispatch?: (tripId: string, driverId: string) => void;
  onCancelTripAdmin?: (tripId: string) => void;
  onInjectMockTrip?: (serviceType: ServiceType) => void;
}

export const WebsiteMockup: React.FC<WebsiteMockupProps> = ({
  onboardEngine,
  onRequestTrip,
  trips = [],
  drivers = [],
  onManualDispatch,
  onCancelTripAdmin,
  onInjectMockTrip,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'website' | 'pitch' | 'estimator' | 'plan' | 'dispatcher'>('website');

  // Login & Authentication States
  const [userRole, setUserRole] = useState<'guest' | 'customer' | 'admin'>('guest');
  const [loggedInUser, setLoggedInUser] = useState<{ name: string; phone: string; email: string; avatar: string } | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginTab, setLoginTab] = useState<'customer' | 'admin'>('customer');
  
  // Custom Registration / Credentials State
  const [customName, setCustomName] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [customEmail, setCustomEmail] = useState('');

  // Slide Deck State
  const [currentSlide, setCurrentSlide] = useState(0);

  // App Simulator State
  const [forSelf, setForSelf] = useState(true);
  const [caregiverName, setCaregiverName] = useState('');
  const [caregiverPhone, setCaregiverPhone] = useState('');
  
  // Custom Font Sizing State
  const [isFontLarge, setFontLarge] = useState(false);

  // Saved places state
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([
    { id: '1', label: 'Home', icon: '🏠', address: '9423 Sea Grape Dr, Hudson, FL 34667' },
    { id: '2', label: 'Doctor', icon: '🏥', address: 'Pasco Medical Center, 13100 Ft King Rd, Dade City, FL' },
    { id: '3', label: 'Pharmacy', icon: '💊', address: 'CVS Pharmacy, 14323 US-19, Hudson, FL 34667' }
  ]);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [newPlaceLabel, setNewPlaceLabel] = useState('');
  const [newPlaceIcon, setNewPlaceIcon] = useState('🏠');
  const [newPlaceAddress, setNewPlaceAddress] = useState('');

  // Booking Flow State
  const [bookingStep, setBookingStep] = useState<number>(0); // 0 = idle, 1 = ride, 2 = delivery
  const [serviceType, setServiceType] = useState<'ride' | 'delivery'>('ride');
  const [estimatedMiles, setEstimatedMiles] = useState<number>(5.2);
  const [ridePickup, setRidePickup] = useState('');
  const [rideDropoff, setRideDropoff] = useState('');
  const [deliveryType, setDeliveryType] = useState<string>('prescription');
  const [deliveryPickup, setDeliveryPickup] = useState('');
  const [deliveryDropoff, setDeliveryDropoff] = useState('');
  const [whenType, setWhenType] = useState<'now' | 'schedule' | 'recurring'>('now');
  const [scheduledDateTime, setScheduledDateTime] = useState('');
  const [recurringDay, setRecurringDay] = useState('Monday');
  const [rideTip, setRideTip] = useState<number>(0);
  const [customRideTip, setCustomRideTip] = useState<string>('');
  const [deliveryTip, setDeliveryTip] = useState<number>(0);
  const [customDeliveryTip, setCustomDeliveryTip] = useState<string>('');

  // Special Checkboxes
  const [checklist, setChecklist] = useState({
    wheelchair: false,
    doorHelp: true,
    companion: false,
    bags: false,
    contactless: false,
    photoProof: true,
    carryIn: false,
    wellness: false,
  });

  // Notifications State
  const [smsUpdates, setSmsUpdates] = useState(true);
  const [smsPhone, setSmsPhone] = useState('(727) 555-0143');
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [emailAddr, setEmail] = useState('MaryJenkins@gmail.com');
  const [prefsSaved, setPrefsSaved] = useState(false);

  // Active bookings list inside the mockup
  const [mockOrders, setMockOrders] = useState<any[]>([
    {
      id: 'RWS-SAMPLE1',
      type: 'ride',
      service: 'Medical appointment',
      pickup: '9423 Sea Grape Dr, Hudson',
      dropoff: 'Pasco Medical Center',
      total: 19.00,
      status: 'completed',
      date: 'Today, 10:30 AM'
    },
    {
      id: 'RWS-SAMPLE2',
      type: 'delivery',
      service: 'Prescription pickup',
      pickup: 'CVS Pharmacy — 14323 US-19, Hudson',
      dropoff: '9423 Sea Grape Dr, Hudson',
      total: 22.00,
      status: 'completed',
      date: 'Yesterday'
    }
  ]);

  const userBookings = useMemo(() => {
    const liveMapped = trips
      .filter(t => {
        if (userRole !== 'customer' || !loggedInUser) return false;
        const cName = t.customerName?.toLowerCase() || '';
        const cPhone = t.customerPhone?.replace(/\D/g, '') || '';
        const loggedName = loggedInUser.name.toLowerCase();
        const loggedPhone = loggedInUser.phone.replace(/\D/g, '');
        return cName.includes(loggedName) || loggedName.includes(cName) || cPhone === loggedPhone;
      })
      .map(t => ({
        id: t.id,
        type: t.serviceType,
        service: t.serviceType === 'ride' ? 'Patient Passenger Ride' : `Delivery: ${t.serviceType.toUpperCase()}`,
        pickup: t.fromAddress,
        dropoff: t.toAddress,
        total: t.totalFare,
        status: t.status,
        date: new Date(t.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLive: true
      }));

    if (userRole === 'customer' && loggedInUser) {
      return [...liveMapped, ...mockOrders.filter(mo => !liveMapped.some(lm => lm.id === mo.id))];
    }
    return mockOrders;
  }, [trips, mockOrders, userRole, loggedInUser]);

  const handleAddPlace = () => {
    if (!newPlaceLabel || !newPlaceAddress) return;
    const newPlace: SavedPlace = {
      id: Date.now().toString(),
      label: newPlaceLabel,
      icon: newPlaceIcon,
      address: newPlaceAddress
    };
    setSavedPlaces([...savedPlaces, newPlace]);
    setNewPlaceLabel('');
    setNewPlaceAddress('');
    setShowAddPlace(false);
  };

  const handleDeletePlace = (id: string) => {
    setSavedPlaces(savedPlaces.filter(p => p.id !== id));
  };

  const triggerRealTripBooking = (
    isRide: boolean, 
    pickup: string, 
    dropoff: string, 
    miles: number
  ) => {
    const isGroceries = deliveryType === 'groceries';
    const realServiceType: ServiceType = isRide 
      ? 'ride' 
      : (isGroceries ? 'grocery' : 'delivery');
    
    const careChecklist = {
      helpToDoor: checklist.doorHelp || checklist.wheelchair,
      carryInside: checklist.carryIn,
      wellnessCheck: checklist.wellness,
      companionSeat: checklist.companion,
    };

    const finalCustName = userRole === 'customer' && loggedInUser ? loggedInUser.name : (forSelf ? 'Mary Jenkins' : (caregiverName || 'Mary Jenkins'));
    const finalCustPhone = userRole === 'customer' && loggedInUser ? loggedInUser.phone : (forSelf ? smsPhone : (caregiverPhone || '(727) 555-0143'));

    if (onRequestTrip && onboardEngine) {
      const realTrip = onboardEngine.createTrip({
        fromAddress: pickup || (isRide ? '9423 Sea Grape Dr, Hudson, FL' : 'CVS Pharmacy, Hudson, FL'),
        toAddress: dropoff || (isRide ? 'Pasco Medical Center' : '9423 Sea Grape Dr, Hudson, FL'),
        serviceType: realServiceType,
        estimatedMiles: miles || 5.2,
        caregiver: {
          enabled: userRole === 'customer' ? false : !forSelf,
          patientName: finalCustName,
          caregiverPhone: finalCustPhone,
          relationship: userRole === 'customer' ? 'Self' : (forSelf ? 'Self' : 'Caregiver'),
          specialNotes: `Web Portal booking. Checklist: DoorHelp=${careChecklist.helpToDoor ? 'Yes' : 'No'}, KitchenSorting=${careChecklist.carryInside ? 'Yes' : 'No'}, WellnessAudit=${careChecklist.wellnessCheck ? 'Yes' : 'No'}.`,
        },
        careChecklist,
        customerName: finalCustName,
        customerPhone: finalCustPhone,
        notes: isRide ? 'Ride request via Web Portal' : `Delivery of ${deliveryType} via Web Portal`,
      });
      onRequestTrip(realTrip);

      // Add to local list too
      const localOrder = {
        id: realTrip.id,
        type: realServiceType,
        service: isRide ? 'Ride' : `Delivery: ${deliveryType.toUpperCase()}`,
        pickup: realTrip.fromAddress,
        dropoff: realTrip.toAddress,
        total: realTrip.totalFare,
        status: 'requested',
        date: 'Just now'
      };
      setMockOrders(prev => [localOrder, ...prev]);
    } else {
      // Fallback local booking
      const fallbackTotal = (isRide ? 5.00 : 12.00) + (miles * 1.50);
      const fallbackOrder = {
        id: 'RWS-' + Math.floor(Math.random() * 9000 + 1000),
        type: realServiceType,
        service: isRide ? 'Ride' : `Delivery: ${deliveryType.toUpperCase()}`,
        pickup: pickup || 'My Home',
        dropoff: dropoff || 'Pasco Medical Center',
        total: parseFloat(fallbackTotal.toFixed(2)),
        status: 'requested',
        date: 'Just now'
      };
      setMockOrders(prev => [fallbackOrder, ...prev]);
    }

    setBookingStep(0);
    // Reset inputs
    setRidePickup('');
    setRideDropoff('');
    setDeliveryPickup('');
    setDeliveryDropoff('');
  };

  const handleBook = () => {
    const isRide = serviceType === 'ride';
    const pickupAddress = isRide ? (ridePickup || '9423 Sea Grape Dr, Hudson, FL') : (deliveryPickup || 'CVS Pharmacy, Hudson, FL');
    const dropoffAddress = isRide ? (rideDropoff || 'Pasco Medical Center') : (deliveryDropoff || '9423 Sea Grape Dr, Hudson, FL');
    triggerRealTripBooking(isRide, pickupAddress, dropoffAddress, estimatedMiles);
  };

  const handleBookFromEstimator = () => {
    const isRide = serviceType === 'ride';
    const pickupAddress = isRide ? '9423 Sea Grape Dr, Hudson, FL' : 'CVS Pharmacy, Hudson, FL';
    const dropoffAddress = isRide ? 'Pasco Medical Center' : '9423 Sea Grape Dr, Hudson, FL';
    triggerRealTripBooking(isRide, pickupAddress, dropoffAddress, estimatedMiles);
  };

  const slides = [
    {
      title: "Safe rides. Reliable deliveries. Peace of mind.",
      subtitle: "Investor & Partner Pitch",
      desc: "The trusted transportation & delivery network for Florida's seniors, veterans, and caregivers — starting in Hudson, built to scale statewide.",
      image: "https://hyperagent.com/api/files/usergenerated/threads/cmqw07hol05fb07adcbpp0b75/images/8ef4a9b2-884a-477b-9d7f-a6da4cdd47a4.png"
    },
    {
      title: "A missed ride can mean missed care.",
      subtitle: "The Problem",
      desc: "3.6 Million Americans miss or delay care yearly for lack of transportation. 1 in 5 Pasco County residents are 65 or older — many no longer drive. National rideshare and delivery apps weren't built for an 80-year-old managing chronic conditions.",
      image: "https://hyperagent.com/api/files/usergenerated/threads/cmqw07hol05fb07adcbpp0b75/images/f4b379a4-1044-4a07-84b2-91c404228f12.png"
    },
    {
      title: "A surging market meeting a rising need.",
      subtitle: "Why Now",
      desc: "US non-emergency medical transport (NEMT) market is growing at a 9.3% CAGR, hitting $13B+ by 2031. Florida is the nation's grayest state, and Pasco County has 145,000+ seniors. CMS 2026 rules reward on-time, documented, tech-enabled transport.",
      stats: [
        { val: "$13B+", label: "Market Size by 2031" },
        { val: "145K+", label: "Seniors in Pasco County" }
      ]
    },
    {
      title: "One trusted call for rides and deliveries.",
      subtitle: "Our Solution",
      desc: "OnRoute pairs the convenience of a modern app with the heart of a trusted neighbor — the same friendly, background-checked driver, same-day or scheduled, with live tracking and photo proof of delivery. Order by app — or just pick up the phone.",
      image: "https://hyperagent.com/api/files/usergenerated/threads/cmqw07hol05fb07adcbpp0b75/images/5e36790d-b394-4033-8441-5432a7e77563.png"
    },
    {
      title: "Four promises, sixteen services.",
      subtitle: "What We Do",
      bullets: [
        "💊 Medical & Pharmacy: Prescription pickup, equipment, discharge assistance",
        "🛒 Errands & Groceries: Grocery shopping, restaurant delivery, personal runs",
        "🚗 Transportation: Local medical appointments, long-distance inter-city trips",
        "📦 Business & Courier: Secure document transport, small business parcel courier"
      ]
    },
    {
      title: "Two robust demand engines.",
      subtitle: "Who We Serve",
      desc: "Consumer (B2C) demand builds the brand: Seniors, disabled individuals, veterans, busy families, and caregivers. Business (B2B) recurring contracts anchor cash flow: Pharmacies, medical clinics, home health agencies, assisted living facilities, and law offices."
    },
    {
      title: "Three apps, one operation.",
      subtitle: "Product & Technology",
      bullets: [
        "📱 Customer App: Book, schedule, track, pay, or toggle Caregiver Mode",
        "🧭 Driver App: Live routing, status updates, electronic signature & photo proof of delivery",
        "🌐 Website & Hub: Quick phone dispatching dashboard, HIPAA compliant logging"
      ]
    },
    {
      title: "We win where it matters most.",
      subtitle: "Competitive Advantages",
      bullets: [
        "✓ Always the same trusted driver (unlike Uber/Lyft/Instacart)",
        "✓ Rides + deliveries in a single platform",
        "✓ Door-through-door physical assistance",
        "✓ Easy phone-in ordering with real people"
      ]
    },
    {
      title: "Eight ways to earn.",
      subtitle: "Business Model",
      desc: "OnRoute generates cash flow from multiple vectors: Per-trip delivery fees, mileage fares, recurring weekly subscriptions, premium priority fees, long-distance medical courier runs, and corporate/pharmacy monthly service contracts."
    },
    {
      title: "Already built. Ready to grow.",
      subtitle: "Traction & Proof Points",
      bullets: [
        "🚀 Full branding, emblem, and logo marks finalized",
        "💻 Live customer booking app, driver app with POD, and Dispatch Hub built",
        "🎥 Promotional video produced and ready for community outreach",
        "📍 Active initial operation proving demand in Hudson, FL"
      ]
    },
    {
      title: "The person behind the wheel.",
      subtitle: "Founder & Lead Driver",
      desc: "Founded by Scott, a Hudson FL local who grew up driving and serving the seniors and veterans of Pasco County. He leads by example, conducting physical handoffs with deep compassion and community trust.",
      avatar: "👤"
    },
    {
      title: "$75,000 seed to put Florida on route.",
      subtitle: "The Investment Ask",
      bullets: [
        "🚙 $28K: Secure a wheelchair-accessible transport vehicle (WAV)",
        "🛡️ $14K: Commercial auto, liability, and regulatory compliance premiums",
        "🤝 $18K: Hire & train 2 additional part-time companion drivers",
        "📣 $9K: Local clinic branding, health-fair outreach, and brochures",
        "⚙️ $6K: Operating working capital & tech infrastructure buffer"
      ]
    }
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden font-sans">
      {/* BRAND HEADER BAR */}
      <div className="bg-[#0E4257] text-white px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <img 
            className="h-10 w-auto" 
            src="https://hyperagent.com/api/files/usergenerated/threads/cmqw07hol05fb07adcbpp0b75/images/119cfee4-58f0-4208-a997-f970e81336eb.png" 
            alt="OnRoute Logo" 
          />
          <div>
            <h2 className="text-white font-extrabold text-lg tracking-tight leading-none">OnRoute Brand Hub</h2>
            <p className="text-[10px] text-slate-300 uppercase tracking-widest mt-0.5">Mockups & Presentation Suite</p>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap bg-[#1C6E8C]/40 rounded-xl p-1 shrink-0 border border-white/10 gap-1">
          <button
            onClick={() => setActiveSubTab('website')}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'website' ? 'bg-[#F2785C] text-white shadow' : 'text-slate-200 hover:text-white'
            }`}
          >
            <Globe size={13} />
            <span>App Mockup</span>
          </button>
          <button
            onClick={() => setActiveSubTab('pitch')}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'pitch' ? 'bg-[#F2785C] text-white shadow' : 'text-slate-200 hover:text-white'
            }`}
          >
            <Presentation size={13} />
            <span>Pitch Deck</span>
          </button>
          <button
            onClick={() => setActiveSubTab('estimator')}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'estimator' ? 'bg-[#F2785C] text-white shadow' : 'text-slate-200 hover:text-white'
            }`}
          >
            <Calculator size={13} />
            <span>Estimator</span>
          </button>
          <button
            onClick={() => setActiveSubTab('plan')}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'plan' ? 'bg-[#F2785C] text-white shadow' : 'text-slate-200 hover:text-white'
            }`}
          >
            <FileText size={13} />
            <span>Business Plan</span>
          </button>
          {userRole === 'admin' && (
            <button
              onClick={() => setActiveSubTab('dispatcher')}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeSubTab === 'dispatcher' ? 'bg-emerald-500 text-white shadow animate-bounce' : 'bg-[#3BA99C]/20 text-[#3BA99C] hover:text-white border border-[#3BA99C]/30'
              }`}
            >
              <Activity size={13} />
              <span>HQ Dispatch Center</span>
            </button>
          )}
        </div>
      </div>

      {/* REAL-TIME ECOSYSTEM HUB STATUS & LOGIN BAR */}
      <div className="bg-slate-100 border-b border-slate-200 px-6 py-2.5 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-extrabold text-[#0E4257] tracking-tight">Ecosystem Live Status: Connected</span>
          </div>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500 font-semibold">{trips.length} Central Trips</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500 font-semibold">{drivers.filter(d => d.status === 'online').length} Drivers Online</span>
        </div>

        {/* User Status / Login Buttons */}
        <div className="flex items-center gap-2">
          {userRole === 'guest' ? (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500 font-medium">Access Portal:</span>
              <button
                onClick={() => { setLoginTab('customer'); setShowLoginModal(true); }}
                className="bg-[#1C6E8C] hover:bg-[#135066] text-white px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
              >
                <span>🔑 Client Portal</span>
              </button>
              <button
                onClick={() => { setLoginTab('admin'); setShowLoginModal(true); }}
                className="bg-slate-700 hover:bg-slate-800 text-white px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
              >
                <span>🛡️ HQ Dispatcher</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-sm">
                <span className="w-5 h-5 rounded-full bg-[#1C6E8C]/10 text-[#1C6E8C] font-extrabold flex items-center justify-center text-[9px] uppercase border border-[#1C6E8C]/15">
                  {loggedInUser?.avatar || 'U'}
                </span>
                <span className="text-[11px] font-extrabold text-[#0E4257]">
                  {userRole === 'admin' ? '👮 Dispatch HQ' : `👤 ${loggedInUser?.name}`}
                </span>
                <span className={`font-black text-[8px] uppercase px-1.5 py-0.5 rounded leading-none ${
                  userRole === 'admin' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                }`}>
                  {userRole}
                </span>
              </div>
              <button
                onClick={() => {
                  setUserRole('guest');
                  setLoggedInUser(null);
                  setActiveSubTab('website');
                }}
                className="text-red-500 hover:text-red-600 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
              >
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 max-w-sm w-full space-y-4 text-left">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-[#0E4257] text-sm flex items-center gap-1.5">
                <span>{loginTab === 'customer' ? '🔑 Sign In as Customer' : '🛡️ Admin Dispatcher Access'}</span>
              </h3>
              <button 
                onClick={() => setShowLoginModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs"
              >
                ✕
              </button>
            </div>

            {/* Quick Demo Logins */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Quick Demo Access</span>
              {loginTab === 'customer' ? (
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    onClick={() => {
                      setUserRole('customer');
                      setLoggedInUser({
                        name: 'Mary Jenkins',
                        phone: '(727) 555-0143',
                        email: 'MaryJenkins@gmail.com',
                        avatar: '👵'
                      });
                      setShowLoginModal(false);
                    }}
                    className="w-full text-left p-2.5 hover:bg-slate-50 border border-slate-100 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="p-1.5 bg-amber-50 rounded-lg text-base">👵</span>
                    <div>
                      <div className="font-bold text-[#0E4257]">Mary Jenkins (Senior Passenger)</div>
                      <div className="text-[10px] text-slate-400">727-555-0143 • MaryJenkins@gmail.com</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setUserRole('customer');
                      setLoggedInUser({
                        name: 'Sarah Jenkins',
                        phone: '727-555-9876',
                        email: 'sarah.jenkins@caregiver.org',
                        avatar: '👩‍⚕️'
                      });
                      setShowLoginModal(false);
                    }}
                    className="w-full text-left p-2.5 hover:bg-slate-50 border border-slate-100 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="p-1.5 bg-purple-50 rounded-lg text-base">👩‍⚕️</span>
                    <div>
                      <div className="font-bold text-[#0E4257]">Sarah Jenkins (Adult Child / Caregiver)</div>
                      <div className="text-[10px] text-slate-400">727-555-9876 • sarah.jenkins@caregiver.org</div>
                    </div>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    onClick={() => {
                      setUserRole('admin');
                      setLoggedInUser({
                        name: 'Lead Dispatcher Scott',
                        phone: '727-555-0100',
                        email: 'scott@onroute.com',
                        avatar: '👮'
                      });
                      setShowLoginModal(false);
                    }}
                    className="w-full text-left p-2.5 hover:bg-slate-50 border border-slate-100 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="p-1.5 bg-blue-50 rounded-lg text-base">👮</span>
                    <div>
                      <div className="font-bold text-[#0E4257]">Scott (Pasco County Dispatcher)</div>
                      <div className="text-[10px] text-slate-400">Access real-time central router &amp; manual assignments</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-100"></div>
              <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-bold uppercase">Or custom credentials</span>
              <div className="flex-grow border-t border-slate-100"></div>
            </div>

            {/* Custom login form */}
            <form onSubmit={(e) => {
              e.preventDefault();
              if (loginTab === 'customer') {
                if (!customName) return;
                setUserRole('customer');
                setLoggedInUser({
                  name: customName,
                  phone: customPhone || '(727) 555-0000',
                  email: customEmail || `${customName.replace(/\s+/g, '').toLowerCase()}@demo.com`,
                  avatar: '👤'
                });
              } else {
                setUserRole('admin');
                setLoggedInUser({
                  name: customName || 'Custom Dispatcher',
                  phone: '727-555-0000',
                  email: 'dispatcher@onroute.com',
                  avatar: '👮'
                });
              }
              setShowLoginModal(false);
              // reset
              setCustomName('');
              setCustomPhone('');
              setCustomEmail('');
            }} className="space-y-3">
              <div>
                <label className="text-[9px] font-bold text-slate-500 uppercase block">Full Name</label>
                <input 
                  type="text" 
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Grandma Betty" 
                  className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none"
                  required
                />
              </div>

              {loginTab === 'customer' && (
                <>
                  <div>
                    <label className="text-[9px] font-bold text-slate-500 uppercase block">Phone Number</label>
                    <input 
                      type="text" 
                      value={customPhone}
                      onChange={(e) => setCustomPhone(e.target.value)}
                      placeholder="(727) 555-1234" 
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-500 uppercase block">Email Address (Optional)</label>
                    <input 
                      type="email" 
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      placeholder="grandma@gmail.com" 
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full bg-[#1C6E8C] hover:bg-[#135066] text-white font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer text-center block mt-2"
              >
                Sign In &amp; Open Portal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* RENDER ACTIVE TAB */}
      <div className="p-6 bg-slate-50 min-h-[500px]">
        {/* TAB 1: WEBSITE MOCKUP */}
        {activeSubTab === 'website' && (
          <div className="max-w-md mx-auto bg-[#F1F6F7] rounded-[36px] overflow-hidden border-[8px] border-slate-900 shadow-2xl relative font-sans">
            {/* Phone Notch */}
            <div className="bg-[#0E4257] h-10 px-6 flex justify-between items-center text-xs text-white">
              <span className="font-semibold font-mono">10:30 AM</span>
              <div className="w-20 h-4 bg-black rounded-b-xl" />
              <span>LTE 🔋</span>
            </div>

            {/* Custom sizing header inside mobile app */}
            <div className="bg-gradient-to-r from-[#0E4257] to-[#1C6E8C] px-4 py-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <img 
                  className="h-9 w-auto" 
                  src="https://hyperagent.com/api/files/usergenerated/threads/cmqw07hol05fb07adcbpp0b75/images/119cfee4-58f0-4208-a997-f970e81336eb.png" 
                  alt="OnRoute" 
                />
                <span className="text-white font-extrabold text-sm tracking-tight leading-none">OnRoute App</span>
              </div>
              <button 
                onClick={() => setFontLarge(!isFontLarge)} 
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-full px-2 py-0.5 text-[9px] font-bold"
              >
                {isFontLarge ? 'Standard Text' : 'Aa Larger Text'}
              </button>
            </div>

            {/* Simulated Content Area */}
            <div className={`p-4 space-y-4 max-h-[550px] overflow-y-auto ${isFontLarge ? 'text-lg' : 'text-sm'}`}>
              
              {/* Hero Banner */}
              <div className="bg-gradient-to-br from-[#0E4257] to-[#1C6E8C] text-white p-4 rounded-2xl shadow-sm text-center space-y-2">
                <h3 className="font-extrabold text-sm text-white">Need a safe ride or delivery?</h3>
                <p className="text-[10px] text-slate-200">Compassion-first transportation serving Pasco County seniors and veterans.</p>
                <a href="tel:+17273801307" className="inline-flex items-center gap-1.5 bg-[#F2785C] hover:bg-[#d6654b] text-white font-bold py-1.5 px-4 rounded-full text-[10px] shadow">
                  <Phone size={10} />
                  <span>Call (727) 380-1307</span>
                </a>
              </div>

              {/* Caregiver Switch */}
              <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 text-[11px] block">Ordering for someone else?</span>
                  <span className="text-[9px] text-slate-500">Toggle Caregiver Mode for family members</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={!forSelf} 
                    onChange={() => setForSelf(!forSelf)} 
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#F2785C]" />
                </label>
              </div>

              {!forSelf && (
                <div className="bg-white p-3 rounded-2xl border border-[#F2785C]/20 space-y-2 text-left animate-fade-in">
                  <span className="text-[10px] font-black uppercase text-[#F2785C] block">Caregiver Options</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] font-bold text-slate-600 block">Passenger Name</label>
                      <input 
                        type="text" 
                        value={caregiverName}
                        onChange={(e) => setCaregiverName(e.target.value)}
                        placeholder="e.g. Mom" 
                        className="w-full mt-0.5 p-1.5 bg-slate-50 border border-slate-200 rounded-md text-[11px] focus:outline-none focus:border-[#1C6E8C]" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-600 block">Passenger Phone</label>
                      <input 
                        type="text" 
                        value={caregiverPhone}
                        onChange={(e) => setCaregiverPhone(e.target.value)}
                        placeholder="727-555-0143" 
                        className="w-full mt-0.5 p-1.5 bg-slate-50 border border-slate-200 rounded-md text-[11px] focus:outline-none" 
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* BOOKING SELECTORS */}
              {bookingStep === 0 ? (
                <div className="space-y-2">
                  <div className="section-label text-slate-500 font-bold text-[10px] uppercase">Book a Ride or Delivery</div>
                  <button 
                    onClick={() => { setServiceType('ride'); setBookingStep(1); }}
                    className="w-full bg-white hover:border-[#1C6E8C] border-2 border-slate-200 rounded-2xl p-3 text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="text-2xl p-2 bg-[#e6f4f5] rounded-xl">🚗</span>
                    <div className="flex-1">
                      <h4 className="font-extrabold text-[#0E4257] text-xs">Request a Ride</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Doctor visits, personal errands, or appointment pickups.</p>
                    </div>
                    <ChevronRight size={16} className="text-[#1C6E8C]" />
                  </button>

                  <button 
                    onClick={() => { setServiceType('delivery'); setBookingStep(2); }}
                    className="w-full bg-white hover:border-[#1C6E8C] border-2 border-slate-200 rounded-2xl p-3 text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="text-2xl p-2 bg-emerald-50 rounded-xl">📦</span>
                    <div className="flex-1">
                      <h4 className="font-extrabold text-[#0E4257] text-xs">Send or Receive Delivery</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Prescriptions, grocery sorting, hot meals, or local parcels.</p>
                    </div>
                    <ChevronRight size={16} className="text-[#1C6E8C]" />
                  </button>
                </div>
              ) : bookingStep === 1 ? (
                /* RIDE STEP */
                <div className="bg-white p-4 rounded-2xl border border-slate-200 text-left space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-[#1C6E8C] uppercase tracking-wider">Ride Details</span>
                    <button onClick={() => setBookingStep(0)} className="text-[9px] text-[#F2785C] font-black uppercase">Back</button>
                  </div>
                  <div>
                    <label className="text-[9px] font-extrabold uppercase text-slate-500">Pick me up at</label>
                    <input 
                      type="text" 
                      value={ridePickup}
                      onChange={(e) => setRidePickup(e.target.value)}
                      placeholder="Enter pickup address or choose below" 
                      className="w-full mt-0.5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-extrabold uppercase text-slate-500">Take me to</label>
                    <input 
                      type="text" 
                      value={rideDropoff}
                      onChange={(e) => setRideDropoff(e.target.value)}
                      placeholder="Enter destination address or hospital" 
                      className="w-full mt-0.5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                    />
                  </div>
                  
                  {/* Preset Quick Picks */}
                  <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block mb-1">Quick Picks</span>
                    <div className="flex flex-wrap gap-1">
                      {savedPlaces.map(p => (
                        <button 
                          key={p.id}
                          onClick={() => { setRidePickup(p.address); }}
                          className="bg-[#F1F6F7] hover:bg-slate-100 border border-slate-200 text-[10px] py-1 px-2 rounded-lg font-medium"
                        >
                          {p.icon} {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Schedule */}
                  <div>
                    <label className="text-[9px] font-extrabold uppercase text-slate-500 block mb-1">Schedule Schedule</label>
                    <div className="grid grid-cols-3 gap-1">
                      {['now', 'schedule', 'recurring'].map((w) => (
                        <button
                          key={w}
                          onClick={() => setWhenType(w as any)}
                          className={`p-1.5 border rounded-lg text-[9px] font-bold text-center ${
                            whenType === w ? 'bg-[#3BA99C]/10 border-[#3BA99C] text-[#0E4257]' : 'bg-slate-50 text-slate-600'
                          }`}
                        >
                          {w === 'now' ? '⚡ ASAP' : w === 'schedule' ? '📅 Later' : '🔁 Weekly'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handleBook}
                    className="w-full bg-[#1C6E8C] hover:bg-[#135066] text-white font-extrabold py-2 px-3 rounded-xl text-xs mt-2"
                  >
                    Confirm &amp; Book Ride
                  </button>
                </div>
              ) : (
                /* DELIVERY STEP */
                <div className="bg-white p-4 rounded-2xl border border-slate-200 text-left space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">Delivery Details</span>
                    <button onClick={() => setBookingStep(0)} className="text-[9px] text-[#F2785C] font-black uppercase">Back</button>
                  </div>

                  {/* Delivery presets select dropdown */}
                  <div>
                    <label className="text-[9px] font-extrabold uppercase text-slate-500 mb-1 block">What type of delivery / courier service?</label>
                    <select
                      value={deliveryType}
                      onChange={(e) => setDeliveryType(e.target.value)}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1C6E8C]"
                    >
                      <optgroup label="🏥 Medical &amp; Clinical Deliveries">
                        <option value="prescription">💊 Rx Medication Pickup</option>
                        <option value="medical_docs">📄 Medical Documents &amp; HIPAA Records</option>
                        <option value="specimens">🧪 Lab Specimens &amp; Blood Samples</option>
                        <option value="equipment">🏥 Medical Equipment &amp; Devices</option>
                        <option value="vaccines">❄️ Vaccines &amp; Temp-Controlled Goods</option>
                        <option value="discharge">🎒 Patient Discharge Belongings</option>
                      </optgroup>
                      
                      <optgroup label="🧳 Luggage &amp; Personal Logistics">
                        <option value="airport_luggage">🧳 Airport Luggage &amp; Baggage</option>
                        <option value="hotel_luggage">🏨 Hotel Luggage Transfer</option>
                        <option value="mobility_aids">♿ Mobility Aids &amp; Walkers</option>
                      </optgroup>
                      
                      <optgroup label="⚡ Corporate Courier &amp; Personal Errands">
                        <option value="legal_docs">⚖️ Legal &amp; Escrow Courier</option>
                        <option value="auto_parts">🔑 Urgent Keys &amp; Auto Parts</option>
                        <option value="office_mail">📨 Corporate Office Mail &amp; Parcels</option>
                        <option value="pet_supplies">🐾 Pet Food &amp; Vet Medications</option>
                        <option value="groceries">🛒 Grocery &amp; Nutrition Support</option>
                        <option value="custom_box">📦 General Courier Box &amp; Packages</option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] font-extrabold uppercase text-slate-500">Pick up from</label>
                    <input 
                      type="text" 
                      value={deliveryPickup}
                      onChange={(e) => setDeliveryPickup(e.target.value)}
                      placeholder="e.g. CVS Pharmacy Hudson" 
                      className="w-full mt-0.5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-extrabold uppercase text-slate-500">Deliver to</label>
                    <input 
                      type="text" 
                      value={deliveryDropoff}
                      onChange={(e) => setDeliveryDropoff(e.target.value)}
                      placeholder="e.g. 9423 Sea Grape Dr (My Home)" 
                      className="w-full mt-0.5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                    />
                  </div>

                  <button 
                    onClick={handleBook}
                    className="w-full bg-[#1C6E8C] hover:bg-[#135066] text-white font-extrabold py-2 px-3 rounded-xl text-xs mt-2"
                  >
                    Confirm &amp; Book Delivery
                  </button>
                </div>
              )}

              {/* MY PLACES LIST (Interactive Saved Addresses) */}
              <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm text-left">
                <div className="flex justify-between items-center mb-2 pb-1 border-b border-slate-100">
                  <span className="text-[10px] font-black uppercase text-[#0E4257]">My Saved Places</span>
                  <button 
                    onClick={() => setShowAddPlace(!showAddPlace)}
                    className="text-[9px] text-[#3BA99C] font-extrabold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus size={10} />
                    <span>Add New</span>
                  </button>
                </div>

                {showAddPlace && (
                  <div className="bg-[#F1F6F7] p-2 rounded-xl space-y-1.5 mb-2.5 text-[9px] border border-slate-200/50">
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="font-bold block">Label</label>
                        <input 
                          type="text" 
                          value={newPlaceLabel} 
                          onChange={(e) => setNewPlaceLabel(e.target.value)}
                          placeholder="e.g. Doctor" 
                          className="w-full mt-0.5 p-1 bg-white border rounded" 
                        />
                      </div>
                      <div>
                        <label className="font-bold block">Icon</label>
                        <select 
                          value={newPlaceIcon}
                          onChange={(e) => setNewPlaceIcon(e.target.value)}
                          className="w-full mt-0.5 p-1 bg-white border rounded"
                        >
                          <option value="🏠">🏠 Home</option>
                          <option value="🏥">🏥 Doctor</option>
                          <option value="💊">💊 Pharmacy</option>
                          <option value="⛪">⛪ Church</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="font-bold block">Street Address</label>
                      <input 
                        type="text" 
                        value={newPlaceAddress}
                        onChange={(e) => setNewPlaceAddress(e.target.value)}
                        placeholder="Street Address, Hudson FL" 
                        className="w-full mt-0.5 p-1 bg-white border rounded" 
                      />
                    </div>
                    <button 
                      onClick={handleAddPlace}
                      className="bg-[#3BA99C] hover:bg-[#2d857c] text-white font-bold p-1 rounded w-full mt-1"
                    >
                      Save Address
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-slate-700">
                  {savedPlaces.map(p => (
                    <div key={p.id} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-100/50">
                      <div className="flex gap-2 items-center truncate">
                        <span>{p.icon}</span>
                        <div className="truncate">
                          <span className="font-extrabold text-slate-800 text-[10px] block leading-tight">{p.label}</span>
                          <span className="text-[9px] text-slate-400 block truncate leading-none">{p.address}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeletePlace(p.id)}
                        className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* NOTIFICATION UPDATE PREFERENCES */}
              <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm text-left space-y-2">
                <span className="text-[10px] font-black uppercase text-[#0E4257] block border-b border-slate-100 pb-1">Text &amp; Email Notifications</span>
                
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold block text-slate-700">📱 Text SMS Updates</span>
                    <span className="text-[8px] text-slate-400 leading-none">Notify when driver leaves &amp; arrives</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={smsUpdates} 
                    onChange={() => setSmsUpdates(!smsUpdates)}
                    className="rounded text-[#3BA99C] focus:ring-0" 
                  />
                </div>
                {smsUpdates && (
                  <input 
                    type="text" 
                    value={smsPhone}
                    onChange={(e) => setSmsPhone(e.target.value)}
                    placeholder="Callback Phone Number" 
                    className="w-full mt-0.5 p-1 bg-slate-50 border rounded text-[10px]" 
                  />
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold block text-slate-700">📧 Email Receipts</span>
                    <span className="text-[8px] text-slate-400 leading-none">Receive detailed electronic invoice</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={emailUpdates} 
                    onChange={() => setEmailUpdates(!emailUpdates)}
                    className="rounded text-[#3BA99C] focus:ring-0" 
                  />
                </div>
                {emailUpdates && (
                  <input 
                    type="text" 
                    value={emailAddr}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Patient Email" 
                    className="w-full mt-0.5 p-1 bg-slate-50 border rounded text-[10px]" 
                  />
                )}

                <button 
                  onClick={() => { setPrefsSaved(true); setTimeout(() => setPrefsSaved(false), 3000); }}
                  className="bg-[#3BA99C] hover:bg-[#2c8378] text-white text-[9px] font-bold py-1 px-2.5 rounded-lg w-full mt-1.5"
                >
                  Save Notification Preferences
                </button>
                {prefsSaved && (
                  <span className="text-[9px] font-bold text-emerald-600 block text-center">Preferences saved!</span>
                )}
              </div>

              {/* BOOKINGS HISTORY */}
              <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm text-left">
                <div className="flex justify-between items-center mb-2 pb-1 border-b border-slate-100">
                  <span className="text-[10px] font-black uppercase text-slate-400 block">My Bookings History</span>
                  <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Live Sync On</span>
                </div>
                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {userBookings.map(order => {
                    const isCompleted = order.status === 'completed' || order.status === 'delivered';
                    const isCancelled = order.status === 'cancelled';
                    return (
                      <div key={order.id} className="p-2.5 rounded-xl border border-slate-100 text-[10px] space-y-1 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-[#0E4257] capitalize">{order.service}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase border ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                              : isCancelled
                              ? 'bg-rose-50 text-rose-600 border-rose-100'
                              : 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse'
                          }`}>
                            {order.status === 'requested' ? '⌛ Requested' : 
                             order.status === 'accepted' ? '🚗 Accepted' : 
                             order.status === 'enroute' ? '🚙 Enroute' : 
                             order.status === 'arrived' ? '📍 Arrived' : 
                             order.status === 'loaded' ? '👤 Loaded' : 
                             order.status === 'completed' ? '✅ Completed' : 
                             order.status === 'cancelled' ? '❌ Cancelled' : order.status}
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-500 leading-normal">
                          <span className="font-semibold text-[#1C6E8C]">Route:</span> {order.pickup} <span className="text-slate-400">→</span> {order.dropoff}
                        </div>
                        {order.isLive && !isCompleted && !isCancelled && (
                          <div className="pt-1.5 space-y-1">
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-emerald-500 h-full transition-all duration-500" 
                                style={{ 
                                  width: order.status === 'requested' ? '15%' : 
                                         order.status === 'accepted' ? '40%' : 
                                         order.status === 'enroute' ? '65%' : 
                                         order.status === 'arrived' ? '80%' : '95%' 
                                }}
                              />
                            </div>
                            <span className="text-[8px] text-emerald-600 font-bold">
                              {order.status === 'requested' && 'Queued: Waiting for manual or automated dispatch...'}
                              {order.status === 'accepted' && 'Driver matched! On their way...'}
                              {order.status === 'enroute' && 'Driver is enroute to pickup location.'}
                              {order.status === 'arrived' && 'Driver has arrived at door!'}
                              {order.status === 'loaded' && 'Passenger is securely onboard.'}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-slate-400 text-[9px] pt-1 border-t border-slate-100/30">
                          <span>{order.date} • {order.id}</span>
                          <span className="font-bold text-[#1C6E8C]">${order.total ? order.total.toFixed(2) : '15.00'}</span>
                        </div>
                      </div>
                    );
                  })}
                  {userBookings.length === 0 && (
                    <div className="text-center py-6 text-slate-400 text-[10px]">
                      No active bookings found. Request your first ride or courier service above!
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Bottom Safe Note */}
            <div className="bg-[#0E4257] py-2 text-center text-[9px] text-slate-300 font-semibold uppercase tracking-wider">
              🏥 In emergency, dial 911 immediately.
            </div>
          </div>
        )}

        {/* TAB 2: PITCH DECK */}
        {activeSubTab === 'pitch' && (
          <div className="max-w-3xl mx-auto bg-gradient-to-br from-[#0E4257] to-[#1C6E8C] rounded-2xl p-8 shadow-xl text-white min-h-[420px] flex flex-col justify-between relative">
            <div>
              {/* Slide Eyebrow and Number */}
              <div className="flex justify-between items-center text-xs text-slate-300 font-semibold mb-4 border-b border-white/10 pb-3">
                <span className="uppercase tracking-widest">{slides[currentSlide].subtitle}</span>
                <span>Slide {currentSlide + 1} of {slides.length}</span>
              </div>

              {/* Slide Content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4 text-left">
                  <h2 className="text-white font-black text-2xl leading-tight">{slides[currentSlide].title}</h2>
                  {slides[currentSlide].desc && (
                    <p className="text-slate-200 text-sm leading-relaxed">{slides[currentSlide].desc}</p>
                  )}
                  {slides[currentSlide].bullets && (
                    <ul className="space-y-1 text-slate-200 text-xs">
                      {slides[currentSlide].bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#F2785C]">●</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {slides[currentSlide].stats && (
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      {slides[currentSlide].stats.map((s, i) => (
                        <div key={i} className="p-3 bg-white/10 rounded-xl">
                          <div className="text-xl font-black text-[#F2785C]">{s.val}</div>
                          <div className="text-[10px] text-slate-300 font-semibold uppercase">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-center">
                  {slides[currentSlide].image ? (
                    <img 
                      className="rounded-xl shadow-lg max-h-56 object-cover border border-white/10" 
                      src={slides[currentSlide].image} 
                      alt="Slide Visual" 
                    />
                  ) : slides[currentSlide].avatar ? (
                    <div className="w-36 h-36 rounded-full bg-white/10 border-4 border-[#F2785C] flex items-center justify-center text-5xl">
                      {slides[currentSlide].avatar}
                    </div>
                  ) : (
                    <div className="w-full h-44 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center p-4 text-center">
                      <img 
                        className="h-16 w-auto opacity-75"
                        src="https://hyperagent.com/api/files/usergenerated/threads/cmqw07hol05fb07adcbpp0b75/images/119cfee4-58f0-4208-a997-f970e81336eb.png" 
                        alt="OnRoute" 
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Slide Navigation Buttons */}
            <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-6">
              <button
                onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                disabled={currentSlide === 0}
                className="py-1.5 px-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft size={13} />
                <span>Prev Slide</span>
              </button>
              
              <div className="flex gap-1">
                {slides.map((_, i) => (
                  <span 
                    key={i} 
                    onClick={() => setCurrentSlide(i)}
                    className={`w-2 h-2 rounded-full cursor-pointer transition-all ${i === currentSlide ? 'bg-[#F2785C] w-4' : 'bg-white/30'}`} 
                  />
                ))}
              </div>

              <button
                onClick={() => setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1))}
                disabled={currentSlide === slides.length - 1}
                className="py-1.5 px-4 bg-[#F2785C] hover:bg-[#d6654b] border border-transparent rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
              >
                <span>Next Slide</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: ESTIMATOR TOOL */}
        {activeSubTab === 'estimator' && (
          <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 shadow-md text-left space-y-4">
            <h3 className="font-extrabold text-[#0E4257] text-base border-b pb-2 flex items-center gap-2">
              <Calculator size={18} className="text-[#F2785C]" />
              <span>Interactive NEMT Fare &amp; Route Estimator</span>
            </h3>

            {/* 1. Type toggle */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase">1. What service do you need?</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setServiceType('ride')}
                  className={`py-2 px-3 border rounded-xl font-bold text-xs text-center transition-all ${
                    serviceType === 'ride' ? 'bg-[#3BA99C]/10 border-[#3BA99C] text-[#0E4257]' : 'bg-slate-50 text-slate-500'
                  }`}
                >
                  🚗 Safe Passenger Ride
                </button>
                <button
                  onClick={() => setServiceType('delivery')}
                  className={`py-2 px-3 border rounded-xl font-bold text-xs text-center transition-all ${
                    serviceType === 'delivery' ? 'bg-[#3BA99C]/10 border-[#3BA99C] text-[#0E4257]' : 'bg-slate-50 text-slate-500'
                  }`}
                >
                  📦 Medication / Grocery Delivery
                </button>
              </div>
            </div>

            {/* 2. Miles slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label className="text-[10px] font-extrabold text-slate-500 uppercase">2. Estimated Driving Miles</label>
                <span className="font-extrabold text-[#1C6E8C]">{estimatedMiles} Miles</span>
              </div>
              <input
                type="range"
                min="1"
                max="60"
                step="0.5"
                value={estimatedMiles}
                onChange={(e) => setEstimatedMiles(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#F2785C]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold font-mono">
                <span>1 mi (Local)</span>
                <span>15 mi (County)</span>
                <span>30 mi (Out-of-County)</span>
                <span>60 mi (Regional)</span>
              </div>
            </div>

            {/* 3. Add-ons */}
            <div className="space-y-2">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">3. Care Checklist Add-ons</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <label className="flex items-center gap-2 p-2 bg-slate-50 border rounded-xl text-xs cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={checklist.doorHelp}
                    onChange={(e) => setChecklist({ ...checklist, doorHelp: e.target.checked })}
                    className="rounded text-[#F2785C]" 
                  />
                  <div>
                    <span className="font-bold text-[#0E4257]">Door Escort</span>
                    <p className="text-[9px] text-slate-400">Physical escort support (+$2.00)</p>
                  </div>
                </label>
                <label className="flex items-center gap-2 p-2 bg-slate-50 border rounded-xl text-xs cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={checklist.carryIn}
                    onChange={(e) => setChecklist({ ...checklist, carryIn: e.target.checked })}
                    className="rounded text-[#F2785C]" 
                  />
                  <div>
                    <span className="font-bold text-[#0E4257]">Kitchen Sorting</span>
                    <p className="text-[9px] text-slate-400">Carry grocery inside (+$3.00)</p>
                  </div>
                </label>
                <label className="flex items-center gap-2 p-2 bg-slate-50 border rounded-xl text-xs cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={checklist.wellness}
                    onChange={(e) => setChecklist({ ...checklist, wellness: e.target.checked })}
                    className="rounded text-[#F2785C]" 
                  />
                  <div>
                    <span className="font-bold text-[#0E4257]">Wellness Audit</span>
                    <p className="text-[9px] text-slate-400">Checkin &amp; report (+$5.00)</p>
                  </div>
                </label>
                <label className="flex items-center gap-2 p-2 bg-slate-50 border rounded-xl text-xs cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={checklist.companion}
                    onChange={(e) => setChecklist({ ...checklist, companion: e.target.checked })}
                    className="rounded text-[#F2785C]" 
                  />
                  <div>
                    <span className="font-bold text-[#0E4257]">Companion Seat</span>
                    <p className="text-[9px] text-slate-400">Extra rider sits along (FREE)</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Price Output */}
            <div className="bg-[#0E4257] text-white p-4 rounded-2xl space-y-2">
              <span className="text-[9px] font-black uppercase text-slate-300">Estimated Total Cost</span>
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-slate-200">Guaranteed fixed rate</span>
                <span className="text-2xl font-black text-[#3BA99C]">
                  ${(
                    (serviceType === 'ride' ? 5.00 : 12.00) + 
                    (estimatedMiles * (serviceType === 'ride' ? 1.00 : 1.00)) + 
                    (checklist.doorHelp ? 2.00 : 0) + 
                    (checklist.carryIn ? 3.00 : 0) + 
                    (checklist.wellness ? 5.00 : 0)
                  ).toFixed(2)}
                </span>
              </div>
              <p className="text-[9px] text-slate-300 font-semibold italic">
                * We support veterans, elderly, and those on fixed incomes. Call (727) 380-1307 to inquire about subsidies and discounts.
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: BUSINESS PLAN DOCUMENT */}
        {activeSubTab === 'plan' && (
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 shadow-md text-left space-y-6 max-h-[600px] overflow-y-auto">
            {/* Header */}
            <div className="border-b pb-4 text-center space-y-1">
              <h2 className="text-[#0E4257] font-black text-xl">OnRoute Transportation Services, Inc.</h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Official Strategic Business Plan — 2026–2030</p>
              <span className="inline-block bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">Hudson, Florida Division</span>
            </div>

            {/* Section 1 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase text-[#F2785C] tracking-wide">1. Executive Overview</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                OnRoute Transportation Services, Inc. provides non-emergency medical transportation (NEMT), pharmacy deliveries, grocery delivery, and wellness checkups for senior citizens, disabled individuals, and veterans across Pasco County. By offering phone-first dispatching, recurring subscriptions, and door-through-door assistance, we fill a critical healthcare gap that national aggregators cannot address.
              </p>
            </div>

            {/* Section 2 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase text-[#F2785C] tracking-wide">2. The Target Demographics</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pasco County hosts 145,000+ residents aged 65 and older (constituting over 20% of the total population). Lack of transport triggers delayed clinical care, chronic deterioration, and elevated healthcare provider costs. OnRoute creates a high-compassion link between independent seniors and their clinical providers.
              </p>
            </div>

            {/* Section 3: Financial Trajectory Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase text-[#F2785C] tracking-wide">3. Trajectory Financial Growth Targets</h4>
              <div className="border rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#0E4257] text-white">
                    <tr>
                      <th className="p-2">Metric Target</th>
                      <th className="p-2 text-right">Yr 1</th>
                      <th className="p-2 text-right">Yr 2</th>
                      <th className="p-2 text-right">Yr 3</th>
                      <th className="p-2 text-right">Yr 4</th>
                      <th className="p-2 text-right">Yr 5</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-slate-700">
                    <tr>
                      <td className="p-2 font-bold">Active Drivers</td>
                      <td className="p-2 text-right font-semibold">1</td>
                      <td className="p-2 text-right font-semibold">3</td>
                      <td className="p-2 text-right font-semibold">7</td>
                      <td className="p-2 text-right font-semibold">15</td>
                      <td className="p-2 text-right font-semibold">30</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold">Completed Trips</td>
                      <td className="p-2 text-right">2,000</td>
                      <td className="p-2 text-right">9,000</td>
                      <td className="p-2 text-right">26,000</td>
                      <td className="p-2 text-right">62,000</td>
                      <td className="p-2 text-right">140,000</td>
                    </tr>
                    <tr className="bg-slate-50 font-black text-[#0E4257]">
                      <td className="p-2">Estimated Revenue</td>
                      <td className="p-2 text-right">$55K</td>
                      <td className="p-2 text-right">$255K</td>
                      <td className="p-2 text-right">$760K</td>
                      <td className="p-2 text-right">$1.9M</td>
                      <td className="p-2 text-right">$4.4M</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 4: Seed Allocation */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase text-[#F2785C] tracking-wide">4. Seed Capital Allocation ($75,000 Raise)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="font-extrabold text-[#F2785C] text-sm block">$28,000</span>
                  <span className="text-[10px] text-slate-500">Accessible minivan (WAV) purchase/lease.</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="font-extrabold text-[#F2785C] text-sm block">$14,000</span>
                  <span className="text-[10px] text-slate-500">Commercial liability &amp; general insurance.</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="font-extrabold text-[#F2785C] text-sm block">$18,000</span>
                  <span className="text-[10px] text-slate-500">Recruit &amp; wage support for 2 part-time drivers.</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="font-extrabold text-[#F2785C] text-sm block">$9,000</span>
                  <span className="text-[10px] text-slate-500">Medical clinic branding &amp; brochure materials.</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="font-extrabold text-[#F2785C] text-sm block">$6,000</span>
                  <span className="text-[10px] text-slate-500">Hosting and HIPAA secure compliance dispatch logs.</span>
                </div>
              </div>
            </div>

            {/* Compliance warning */}
            <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 flex gap-2">
              <AlertCircle className="text-[#F2785C] shrink-0" size={16} />
              <div className="text-[10px] text-amber-800 leading-normal">
                <strong>Legal Compliance Directive:</strong> Non-Emergency Medical Transportation requires strict state MVR checks, commercial liability coverages, and adherence to HIPAA policies concerning patient records. Verify structure with licensed financial and legal counsels.
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: HQ DISPATCH CENTER (ADMIN VIEW ONLY) */}
        {activeSubTab === 'dispatcher' && userRole === 'admin' && (
          <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 shadow-md text-left space-y-6">
            <div className="border-b pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-[#0E4257] font-black text-lg flex items-center gap-2">
                  <Activity className="text-emerald-500 animate-pulse" size={20} />
                  <span>OnRoute HQ Real-Time Dispatch Console</span>
                </h3>
                <p className="text-xs text-slate-500">Live monitoring, client billing, and direct driver vehicle routing for Hudson, FL.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onInjectMockTrip?.('ride')}
                  className="bg-[#1C6E8C] hover:bg-[#135066] text-white text-[11px] font-black px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <span>📞 Inject Phone Ride</span>
                </button>
                <button
                  onClick={() => onInjectMockTrip?.('delivery')}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-black px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <span>📦 Inject Pharmacy Delivery</span>
                </button>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase">Waiting Queue</span>
                <span className="text-2xl font-black text-[#F2785C] block">
                  {trips.filter(t => t.status === 'requested').length} Requests
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase">Active Trips</span>
                <span className="text-2xl font-black text-amber-500 block">
                  {trips.filter(t => t.status !== 'requested' && t.status !== 'completed' && t.status !== 'cancelled').length} Active
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase">Today's Fleet Completed</span>
                <span className="text-2xl font-black text-emerald-500 block">
                  {trips.filter(t => t.status === 'completed').length} Trips
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase">Total Managed Fare Revenue</span>
                <span className="text-2xl font-black text-[#1C6E8C] block">
                  ${trips.filter(t => t.status === 'completed').reduce((sum, t) => sum + t.totalFare, 0).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Live Dispatch Feed */}
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-xs font-black uppercase text-[#0E4257]">Active Live Dispatch Feed ({trips.length})</span>
                <span className="text-[10px] font-bold text-slate-400">Updates in real-time</span>
              </div>

              <div className="border rounded-2xl overflow-hidden text-xs">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead className="bg-[#0E4257] text-white">
                      <tr className="text-left font-black">
                        <th className="p-3">ID &amp; Service</th>
                        <th className="p-3">Client &amp; Contact</th>
                        <th className="p-3">Route (From / To)</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Driver Assignment</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-slate-700 bg-white">
                      {trips.map(trip => {
                        const isRequested = trip.status === 'requested';
                        const isCompleted = trip.status === 'completed';
                        const isCancelled = trip.status === 'cancelled';
                        
                        return (
                          <tr key={trip.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 font-semibold">
                              <span className="text-[#1C6E8C] block font-mono font-bold">{trip.id}</span>
                              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                                {trip.serviceType === 'ride' ? '🚗 Passenger Ride' : 
                                 trip.serviceType === 'grocery' ? '🛒 Grocery Delivery' : '💊 Rx Delivery'}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className="font-extrabold text-slate-800 block">{trip.customerName}</span>
                              <span className="text-[10px] text-slate-500 font-mono block">{trip.customerPhone}</span>
                            </td>
                            <td className="p-3 max-w-[200px] truncate">
                              <span className="text-[10px] text-slate-500 block truncate">From: {trip.fromAddress}</span>
                              <span className="text-[10px] text-[#0E4257] font-bold block truncate">To: {trip.toAddress}</span>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                isCompleted ? 'bg-emerald-50 text-emerald-600' :
                                isCancelled ? 'bg-red-50 text-red-600' :
                                'bg-amber-50 text-amber-600 animate-pulse'
                              }`}>
                                {trip.status}
                              </span>
                            </td>
                            <td className="p-3">
                              {trip.driverId ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                                  <span className="font-bold text-slate-800">
                                    {drivers.find(d => d.id === trip.driverId)?.name || `Driver ${trip.driverId}`}
                                  </span>
                                </div>
                              ) : isCancelled ? (
                                <span className="text-slate-400">—</span>
                              ) : (
                                <span className="text-rose-500 font-extrabold animate-pulse">⚠️ Unassigned</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex justify-end gap-1.5">
                                {isRequested && (
                                  <select
                                    onChange={(e) => {
                                      if (e.target.value && onManualDispatch) {
                                        onManualDispatch(trip.id, e.target.value);
                                      }
                                    }}
                                    className="p-1 text-[11px] font-bold border border-emerald-500 rounded bg-emerald-50 text-emerald-800 focus:outline-none"
                                    defaultValue=""
                                  >
                                    <option value="" disabled>⚡ Dispatch to...</option>
                                    {drivers
                                      .filter(d => d.status === 'online')
                                      .map(d => (
                                        <option key={d.id} value={d.id}>
                                          {d.name} ({d.activeTripId ? '⚠️ Busy' : '✅ Free'})
                                        </option>
                                      ))}
                                  </select>
                                )}
                                {!isCompleted && !isCancelled && onCancelTripAdmin && (
                                  <button
                                    onClick={() => onCancelTripAdmin(trip.id)}
                                    className="p-1 hover:bg-rose-50 hover:text-rose-600 text-slate-400 border border-slate-100 rounded transition-colors"
                                    title="Cancel trip"
                                  >
                                    <Trash size={12} />
                                  </button>
                                )}
                                {(isCompleted || isCancelled) && (
                                  <span className="text-[10px] text-slate-400 font-semibold italic">Archived</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {trips.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400">
                            No dispatches found. Click "Inject Phone Ride" to simulate incoming calls in real-time!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Drivers fleet monitor */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-[#0E4257] pb-1 border-b">Active Pasco County Driver Fleet ({drivers.length})</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {drivers.map(driver => (
                  <div key={driver.id} className="p-3 rounded-2xl border bg-slate-50/50 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${driver.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                        <span className="font-extrabold text-[#0E4257] text-xs">{driver.name}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">ID: {driver.id}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 space-y-1">
                      <div><strong className="text-slate-600">Vehicle:</strong> {driver.vehicle}</div>
                      <div><strong className="text-slate-600">Status:</strong> {driver.status === 'online' ? '✅ Ready / Active' : '💤 Offline'}</div>
                      <div><strong className="text-slate-600">Active Task:</strong> {driver.activeTripId ? <span className="text-amber-600 font-bold">{driver.activeTripId}</span> : 'Idle / Waiting'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
