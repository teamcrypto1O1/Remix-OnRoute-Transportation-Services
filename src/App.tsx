import { useState, useMemo, useEffect } from 'react';
import { Onboard } from './lib/onboard';
import { INITIAL_DRIVERS, INITIAL_TRIPS } from './lib/mockData';
import { CustomerApp } from './components/CustomerApp';
import { DriverApp } from './components/DriverApp';
import { BackendDashboard } from './components/BackendDashboard';
import { WorkspaceHub } from './components/WorkspaceHub';
import { WebsiteMockup } from './components/WebsiteMockup';
import { TripRequest, Driver, TripStatus, ServiceType } from './types';
import { auth } from './lib/workspaceAuth';
import { onAuthStateChanged } from 'firebase/auth';
import {
  Smartphone,
  LayoutGrid,
  Laptop,
  Info,
  ShieldCheck,
  HeartHandshake,
  Compass,
  DollarSign,
  AlertCircle,
  Cloud,
  Globe
} from 'lucide-react';

export default function App() {
  // Instantiate the Onboard calculations engine
  const onboardEngine = useMemo(() => new Onboard(), []);

  // Application Orchestration State
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS);
  const [trips, setTrips] = useState<TripRequest[]>(INITIAL_TRIPS);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('drv-scott');

  // Synchronize Firebase Auth user with a dynamic driver profile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const firebaseDriverId = `firebase-${user.uid}`;
        setDrivers((prev) => {
          if (prev.some((d) => d.id === firebaseDriverId)) {
            return prev;
          }
          const newDriver: Driver = {
            id: firebaseDriverId,
            name: user.displayName || user.email?.split('@')[0] || user.phoneNumber || 'Firebase Driver',
            avatar: user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
            status: 'online',
            vehicleType: 'Tesla Model Y Hybrid (Firebase)',
            licensePlate: 'FL-FBASE',
            isNemtCertified: true,
            rating: 5.0,
            todayEarnings: 0,
            todayTrips: 0,
          };
          return [...prev, newDriver];
        });
        setSelectedDriverId(firebaseDriverId);
      } else {
        // If logged out, revert back to default driver if active driver was a firebase driver
        setSelectedDriverId((prevId) => (prevId.startsWith('firebase-') ? 'drv-scott' : prevId));
        setDrivers((prev) => prev.filter((d) => !d.id.startsWith('firebase-')));
      }
    });
    return () => unsubscribe();
  }, []);
  
  // Active role tab state for small/medium screen responsive layouts
  const [activeLayout, setActiveLayout] = useState<'all' | 'customer' | 'driver' | 'admin' | 'workspace' | 'website'>('all');

  // Find the single active customer trip (we handle one active simulator trip for visual simplicity)
  const activeTrip = useMemo(() => {
    return trips.find((t) => t.status !== 'completed' && t.status !== 'cancelled') || null;
  }, [trips]);

  // Handler: Customer creates a trip request
  const handleRequestTrip = (trip: TripRequest) => {
    setTrips((prev) => [...prev, trip]);
  };

  // Handler: Customer cancels a trip
  const handleCancelTrip = () => {
    if (activeTrip) {
      setTrips((prev) =>
        prev.map((t) => (t.id === activeTrip.id ? { ...t, status: 'cancelled' } : t))
      );
    }
  };

  // Handler: Driver accepts a trip
  const handleAcceptTrip = (driverId: string) => {
    if (activeTrip) {
      // Transition trip to accepted
      setTrips((prev) =>
        prev.map((t) => (t.id === activeTrip.id ? { ...t, status: 'accepted', driverId } : t))
      );
      // Mark driver as busy
      setDrivers((prev) =>
        prev.map((d) => (d.id === driverId ? { ...d, status: 'busy' } : d))
      );
    }
  };

  // Handler: Progressive trip status transition
  const handleUpdateTripStatus = (status: TripStatus) => {
    if (activeTrip) {
      setTrips((prev) =>
        prev.map((t) => (t.id === activeTrip.id ? { ...t, status } : t))
      );
    }
  };

  // Handler: Driver completes trip with POD photo and digital signature
  const handleCompleteTrip = (proofPhoto: string, signature: string) => {
    if (activeTrip) {
      const payout = Number((activeTrip.totalFare * 0.82).toFixed(2));
      const driverId = activeTrip.driverId || selectedDriverId;

      setTrips((prev) =>
        prev.map((t) =>
          t.id === activeTrip.id
            ? { ...t, status: 'completed', proofPhoto, signature }
            : t
        )
      );

      // Add earnings and trip count to driver profile
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === driverId
            ? {
                ...d,
                status: 'online', // Free up driver
                todayEarnings: d.todayEarnings + payout,
                todayTrips: d.todayTrips + 1,
              }
            : d
        )
      );
    }
  };

  // Handler: Administrative manual dispatch override
  const handleManualDispatch = (tripId: string, driverId: string) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, status: 'accepted', driverId } : t))
    );
    setDrivers((prev) =>
      prev.map((d) => (d.id === driverId ? { ...d, status: 'busy' } : d))
    );
  };

  // Handler: Administrative force cancellation
  const handleCancelTripAdmin = (tripId: string) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, status: 'cancelled' } : t))
    );
    // Free up any assigned driver
    const tripToCancel = trips.find((t) => t.id === tripId);
    if (tripToCancel?.driverId) {
      setDrivers((prev) =>
        prev.map((d) => (d.id === tripToCancel.driverId ? { ...d, status: 'online' } : d))
      );
    }
  };

  // Handler: Administrative manual telephone intake mockup simulation
  const handleInjectMockTrip = (serviceType: ServiceType) => {
    const checklist = {
      helpToDoor: true,
      carryInside: serviceType === 'grocery',
      wellnessCheck: true,
      companionSeat: false,
    };

    const mockNames = ['Henry Henderson', 'Dorothy Gable', 'Arthur Vance', 'Mildred Fletcher'];
    const mockFrom = ['Hudson Senior Center', 'Walgreens Pharmacy Hudson', 'CVS Hudson Store #24'];
    const mockTo = ['Regional Medical Center Bayfront', '12410 Hudson Ave (Home)', 'Dr. Sarah Miller'];

    const randomName = mockNames[Math.floor(Math.random() * mockNames.length)];
    const randomFrom = mockFrom[Math.floor(Math.random() * mockFrom.length)];
    const randomTo = mockTo[Math.floor(Math.random() * mockTo.length)];
    const randomMiles = Number((3 + Math.random() * 8).toFixed(1));

    const trip = onboardEngine.createTrip({
      fromAddress: randomFrom,
      toAddress: randomTo,
      serviceType,
      estimatedMiles: randomMiles,
      caregiver: {
        enabled: true,
        patientName: randomName,
        caregiverPhone: '727-555-0143',
        relationship: 'Spouse',
        specialNotes: 'Intake booked manually by HQ phone operator.',
      },
      careChecklist: checklist,
      customerName: randomName,
      customerPhone: '727-555-0143',
      notes: 'Telephone intake booking.',
    });

    setTrips((prev) => [...prev, trip]);
  };

  // Handler: Toggles specific driver availability state
  const handleToggleOnline = (id: string) => {
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status: d.status === 'offline' ? 'online' : 'offline' }
          : d
      )
    );
  };

  // Handler: Toggles specific driver pause/break state
  const handleToggleBreak = (id: string) => {
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status: d.status === 'paused' ? 'online' : 'paused' }
          : d
      )
    );
  };

  // Handler: Driver cancels their current active trip
  const handleDriverCancelTrip = (driverId: string, reason: string) => {
    if (activeTrip && activeTrip.driverId === driverId) {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === activeTrip.id
            ? { ...t, status: 'cancelled', notes: t.notes ? `${t.notes} (Driver Cancelled: ${reason})` : `Driver Cancelled: ${reason}` }
            : t
        )
      );
      setDrivers((prev) =>
        prev.map((d) => (d.id === driverId ? { ...d, status: 'online' } : d))
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#d1d9e0] text-[#0E4257] p-4 sm:p-6 lg:p-8 flex flex-col justify-between font-sans">
      
      {/* GLOBAL HUD SYSTEM HEADER */}
      <header className="max-w-7xl mx-auto w-full mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#1C6E8C] text-white p-5 rounded-3xl gap-4 shadow-xl border border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-extrabold text-[#1C6E8C] text-lg tracking-tighter shadow-md">
              OR
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight font-display">
                  OnRoute <span className="font-light opacity-80 underline underline-offset-4 decoration-[#F2785C]">Onboard</span>
                </span>
                <span className="bg-[#3BA99C] text-white text-[9px] font-black py-0.5 px-2 rounded-md uppercase tracking-wider">
                  FLIGHT DECK
                </span>
              </div>
              <p className="text-xs text-slate-200 mt-0.5 font-medium">
                Senior-centric compassion-first ride booking, medical deliveries & NEMT fleet compliance dashboard.
              </p>
            </div>
          </div>

          {/* Quick Stats overview of simulation */}
          <div className="flex gap-4 border-l border-white/20 pl-4 md:border-l-0 md:pl-0">
            <div className="text-left bg-white/10 backdrop-blur-xs py-1.5 px-3 rounded-xl border border-white/15">
              <span className="text-[9px] text-white/70 uppercase font-black block">Active Handshakes</span>
              <span className="text-xs font-extrabold text-[#3BA99C] font-mono mt-0.5 block">
                {trips.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').length} Active
              </span>
            </div>
            <div className="text-left bg-white/10 backdrop-blur-xs py-1.5 px-3 rounded-xl border border-white/15">
              <span className="text-[9px] text-white/70 uppercase font-black block">Gross Payouts</span>
              <span className="text-xs font-extrabold text-[#F2785C] font-mono mt-0.5 block">
                ${drivers.reduce((acc, curr) => acc + curr.todayEarnings, 0).toFixed(2)}
              </span>
            </div>
            <div className="text-left bg-white/10 backdrop-blur-xs py-1.5 px-3 rounded-xl border border-white/15">
              <span className="text-[9px] text-white/70 uppercase font-black block">Sedan Fleet</span>
              <span className="text-xs font-extrabold text-emerald-300 font-mono mt-0.5 block">
                Accord Hybrid
              </span>
            </div>
          </div>
        </div>

        {/* ECOSYSTEM WALKTHROUGH HELPER BANNER */}
        <div className="mt-3 bg-white border border-slate-200 p-3 rounded-2xl flex items-start gap-2.5 text-xs text-[#0E4257] shadow-xs">
          <Info className="text-[#1C6E8C] shrink-0 mt-0.5 animate-pulse" size={16} />
          <div>
            <span className="font-extrabold text-[#0E4257] block">Ecosystem Simulation Guide</span>
            <p className="mt-0.5 leading-relaxed opacity-95">
              This dashboard hosts the complete <strong>OnRoute</strong> suite. Try placing an order on the <strong>Customer App</strong> (left). It will instantly update the <strong>Driver App queue</strong> (middle) and administrative <strong>Control Tower</strong> (right). Accept the dispatch as a driver and step through the physical checklist to see compliance reports update live!
            </p>
          </div>
        </div>

        {/* ROLE VIEW SELECTION (RESPONSIVE) */}
        <div className="flex flex-wrap bg-white/80 backdrop-blur-md border border-[#1C6E8C]/15 p-1.5 rounded-2xl mt-4 max-w-3xl shadow-sm gap-1">
          {[
            { id: 'all', label: 'All Simulator Grid', icon: LayoutGrid },
            { id: 'customer', label: 'Customer Screen', icon: Smartphone },
            { id: 'driver', label: 'Driver Screen', icon: Smartphone },
            { id: 'admin', label: 'HQ Control Tower', icon: Laptop },
            { id: 'workspace', label: 'Google Workspace', icon: Cloud },
            { id: 'website', label: 'Public Site & Pitch', icon: Globe },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveLayout(item.id as any)}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeLayout === item.id
                    ? 'bg-[#1C6E8C] text-white shadow'
                    : 'text-[#0E4257] hover:bg-[#1C6E8C]/5 hover:text-[#1C6E8C]'
                }`}
              >
                <Icon size={14} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* CORE WORKSPACE GRID */}
      <main className="max-w-7xl mx-auto w-full flex-1 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch justify-center">
          
          {/* PUBLIC WEBSITE & PITCH SUITE */}
          {activeLayout === 'website' && (
            <div className="lg:col-span-12 w-full animate-fade-in">
              <WebsiteMockup 
                onboardEngine={onboardEngine}
                onRequestTrip={handleRequestTrip}
                trips={trips}
                drivers={drivers}
                onManualDispatch={handleManualDispatch}
                onCancelTripAdmin={handleCancelTripAdmin}
                onInjectMockTrip={handleInjectMockTrip}
              />
            </div>
          )}

          {/* GOOGLE WORKSPACE HUB VIEW */}
          {activeLayout === 'workspace' && (
            <div className="lg:col-span-12 w-full animate-fade-in">
              <WorkspaceHub
                activeTrip={activeTrip}
                trips={trips}
                drivers={drivers}
              />
            </div>
          )}

          {/* CUSTOMER PHONE MOCKUP VIEW */}
          <div
            className={`lg:col-span-4 flex justify-center ${
              activeLayout === 'all' || activeLayout === 'customer' ? 'block' : 'hidden'
            }`}
          >
            <div className="w-full max-w-[390px]">
              <div className="text-center mb-2">
                <span className="text-xs font-bold uppercase text-[#1C6E8C] tracking-widest opacity-85">
                  Customer App Mockup
                </span>
              </div>
              <CustomerApp
                onboardEngine={onboardEngine}
                activeTrip={activeTrip}
                drivers={drivers}
                onRequestTrip={handleRequestTrip}
                onCancelTrip={handleCancelTrip}
              />
            </div>
          </div>

          {/* DRIVER PHONE MOCKUP VIEW */}
          <div
            className={`lg:col-span-4 flex justify-center ${
              activeLayout === 'all' || activeLayout === 'driver' ? 'block' : 'hidden'
            }`}
          >
            <div className="w-full max-w-[390px]">
              <div className="text-center mb-2">
                <span className="text-xs font-bold uppercase text-[#1C6E8C] tracking-widest opacity-85">
                  Driver Companion App
                </span>
              </div>
              <DriverApp
                drivers={drivers}
                selectedDriverId={selectedDriverId}
                onSelectDriver={setSelectedDriverId}
                onToggleOnline={handleToggleOnline}
                onToggleBreak={handleToggleBreak}
                onDriverCancelTrip={handleDriverCancelTrip}
                activeTrip={activeTrip}
                trips={trips}
                onAcceptTrip={handleAcceptTrip}
                onUpdateTripStatus={handleUpdateTripStatus}
                onCompleteTrip={handleCompleteTrip}
              />
            </div>
          </div>

          {/* CONTROL TOWER BACKEND VIEW */}
          <div
            className={`w-full ${
              activeLayout === 'all' 
                ? 'lg:col-span-4 block' 
                : activeLayout === 'admin' 
                  ? 'lg:col-span-12 block' 
                  : 'hidden'
            }`}
          >
            <div className="text-center mb-2">
              <span className="text-xs font-bold uppercase text-[#1C6E8C] tracking-widest opacity-85 block text-left lg:text-center">
                Admin Control Tower Dashboard
              </span>
            </div>
            <BackendDashboard
              trips={trips}
              drivers={drivers}
              onManualDispatch={handleManualDispatch}
              onCancelTripAdmin={handleCancelTripAdmin}
              onInjectMockTrip={handleInjectMockTrip}
              onAddTrip={handleRequestTrip}
              onboardEngine={onboardEngine}
            />
          </div>

        </div>
      </main>

      {/* METRIC SYSTEM COMPLIANCE FOOTER */}
      <footer className="max-w-7xl mx-auto w-full bg-[#0E4257] text-white/80 p-4 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4 text-xs shadow-lg">
        <div className="flex items-center gap-2">
          <HeartHandshake className="text-[#F2785C]" size={16} />
          <span>© 2026 <strong>OnRoute Transportation Services, Inc.</strong> • Pasco County NEMT Division</span>
        </div>

        <div className="flex gap-4">
          <span className="flex items-center gap-1">
            <ShieldCheck className="text-[#3BA99C]" size={14} /> NEMT Passenger Sedan Licensed
          </span>
          <span className="text-white/20">|</span>
          <span>Caregiver Hotline: <strong className="text-[#F2785C]">(727) 555-ONRT</strong></span>
        </div>
      </footer>

    </div>
  );
}
