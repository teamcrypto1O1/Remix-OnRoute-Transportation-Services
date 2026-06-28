import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  FileText,
  Truck,
  Plus,
  Search,
  CheckCircle,
  AlertTriangle,
  X,
  FileSpreadsheet,
  Layers,
  MapPin,
  Clock,
  Heart,
  Wrench,
  Activity,
  Edit2,
  Save,
  Check
} from 'lucide-react';
import { TripRequest, Driver, SeniorProfile, B2BContract, ServiceType } from '../types';
import { INITIAL_SENIORS, INITIAL_CONTRACTS } from '../lib/mockData';
import { Onboard } from '../lib/onboard';

interface BackendDashboardProps {
  trips: TripRequest[];
  drivers: Driver[];
  onManualDispatch: (tripId: string, driverId: string) => void;
  onCancelTripAdmin: (tripId: string) => void;
  onInjectMockTrip: (type: ServiceType) => void;
  onAddTrip?: (trip: TripRequest) => void;
  onboardEngine?: Onboard;
}

export const BackendDashboard: React.FC<BackendDashboardProps> = ({
  trips,
  drivers,
  onManualDispatch,
  onCancelTripAdmin,
  onInjectMockTrip,
  onAddTrip,
  onboardEngine,
}) => {
  const [activeTab, setActiveTab] = useState<'ops' | 'crm' | 'b2b'>('ops');

  // Direct Telephony Intake States
  const [showManualIntake, setShowManualIntake] = useState(false);
  const [intakeName, setIntakeName] = useState('');
  const [intakePhone, setIntakePhone] = useState('');
  const [intakePickup, setIntakePickup] = useState('');
  const [intakeDropoff, setIntakeDropoff] = useState('');
  const [intakeService, setIntakeService] = useState<ServiceType>('ride');
  const [intakeMiles, setIntakeMiles] = useState(5.0);
  const [intakeNotes, setIntakeNotes] = useState('');
  const [intakeChecklist, setIntakeChecklist] = useState({
    helpToDoor: true,
    carryInside: false,
    wellnessCheck: false,
    companionSeat: false,
  });
  
  // Senior CRM States
  const [seniors, setSeniors] = useState<SeniorProfile[]>(INITIAL_SENIORS);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddSenior, setShowAddSenior] = useState(false);
  const [newSenior, setNewSenior] = useState({
    name: '',
    age: 75,
    condition: '',
    notes: '',
    caregiverName: '',
    caregiverPhone: '',
    address: '',
    preferredService: 'Safe Ride',
    profileType: 'for myself',
    courierItemType: '',
  });

  // CRM Card Inline Editing States
  const [editingSeniorId, setEditingSeniorId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState(75);
  const [editCondition, setEditCondition] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editCaregiverName, setEditCaregiverName] = useState('');
  const [editCaregiverPhone, setEditCaregiverPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editPreferredService, setEditPreferredService] = useState('');
  const [editProfileType, setEditProfileType] = useState('for myself');
  const [editCourierItemType, setEditCourierItemType] = useState('');

  const handleStartEdit = (senior: SeniorProfile) => {
    setEditingSeniorId(senior.id);
    setEditName(senior.name);
    setEditAge(senior.age);
    setEditCondition(senior.condition);
    setEditNotes(senior.notes);
    setEditCaregiverName(senior.caregiverName);
    setEditCaregiverPhone(senior.caregiverPhone);
    setEditAddress(senior.address);
    setEditPreferredService(senior.preferredService);
    setEditProfileType(senior.profileType || 'for myself');
    setEditCourierItemType(senior.courierItemType || '');
  };

  const handleSaveEdit = (id: string) => {
    setSeniors(prev => prev.map(s => s.id === id ? {
      ...s,
      name: editName,
      age: editAge,
      condition: editCondition,
      notes: editNotes,
      caregiverName: editCaregiverName,
      caregiverPhone: editCaregiverPhone,
      address: editAddress,
      preferredService: editPreferredService,
      profileType: editProfileType,
      courierItemType: editCourierItemType,
    } : s));
    setEditingSeniorId(null);
  };

  // B2B States
  const [contracts, setContracts] = useState<B2BContract[]>(INITIAL_CONTRACTS);
  const [selectedContract, setSelectedContract] = useState<B2BContract | null>(null);

  const handleAddSenior = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `snr-${Date.now()}`;
    setSeniors([...seniors, { id, ...newSenior }]);
    setNewSenior({
      name: '',
      age: 75,
      condition: '',
      notes: '',
      caregiverName: '',
      caregiverPhone: '',
      address: '',
      preferredService: 'Safe Ride',
      profileType: 'for myself',
      courierItemType: '',
    });
    setShowAddSenior(false);
  };

  const handleIntakeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardEngine || !onAddTrip) return;

    const checklist = {
      helpToDoor: intakeChecklist.helpToDoor,
      carryInside: intakeChecklist.carryInside,
      wellnessCheck: intakeChecklist.wellnessCheck,
      companionSeat: intakeChecklist.companionSeat,
    };

    const trip = onboardEngine.createTrip({
      fromAddress: intakePickup || 'Hudson Senior Center, Hudson FL',
      toAddress: intakeDropoff || 'Regional Medical Center, Hudson FL',
      serviceType: intakeService,
      estimatedMiles: intakeMiles,
      caregiver: {
        enabled: intakeService === 'ride' && intakeChecklist.wellnessCheck,
        patientName: intakeName || 'Intake Patient',
        caregiverPhone: intakePhone || '727-555-0100',
        relationship: 'Self',
        specialNotes: 'HQ Telephone Dispatch Intake',
      },
      careChecklist: checklist,
      customerName: intakeName || 'Intake Patient',
      customerPhone: intakePhone || '727-555-0100',
      notes: intakeNotes || 'Intake booked manually by HQ.',
    });

    onAddTrip(trip);

    // Reset Intake Form
    setIntakeName('');
    setIntakePhone('');
    setIntakePickup('');
    setIntakeDropoff('');
    setIntakeService('ride');
    setIntakeMiles(5.0);
    setIntakeNotes('');
    setIntakeChecklist({
      helpToDoor: true,
      carryInside: false,
      wellnessCheck: false,
      companionSeat: false,
    });
    setShowManualIntake(false);
  };

  const filteredSeniors = seniors.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.condition.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-[550px] h-[780px] lg:h-[780px] w-full bg-white rounded-[32px] overflow-hidden border border-slate-200/80 shadow-xl font-sans">
      
      {/* ADMIN CONTROL CENTER HEADER */}
      <div className="bg-[#0E4257] text-white p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-700">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#F2785C] text-white text-[10px] font-black py-0.5 px-2 rounded uppercase tracking-wider">
              Control Tower
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              SYSTEM ACTIVE
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight mt-1">OnRoute Operations Control Center</h2>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-700/55">
          <div className="text-left sm:text-right">
            <span className="text-[10px] sm:text-xs text-slate-300 block">Fleet Active Status</span>
            <span className="text-xs font-bold text-slate-100">
              {drivers.filter((d) => d.status === 'online').length} of {drivers.length} Drivers Online
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[#3BA99C] shrink-0">
            HQ
          </div>
        </div>
      </div>

      {/* DASHBOARD TABS - Horizontal scrolling on mobile */}
      <div className="flex overflow-x-auto scrollbar-none bg-[#F1F6F7] border-b border-slate-200 snap-x">
        {[
          { id: 'ops', label: 'Live Dispatch Feed', icon: Activity },
          { id: 'crm', label: 'Senior CRM Profiles', icon: Users },
          { id: 'b2b', label: 'B2B Contracts', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 shrink-0 snap-align-start py-3 px-4 text-xs font-extrabold text-center flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer min-w-[140px] sm:min-w-0 ${
                activeTab === tab.id
                  ? 'border-[#1C6E8C] text-[#0E4257] bg-white shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon size={14} className="shrink-0" />
              <span className="text-[11px] sm:text-xs">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* VIEWPORT AREA */}
      <div className="flex-1 overflow-y-auto p-5 bg-[#F1F6F7]">
        
        {activeTab === 'ops' && (
          <div className="space-y-4">
            {/* Control buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <div>
                <h4 className="text-sm font-extrabold text-[#0E4257]">Direct Telephony Dispatcher</h4>
                <p className="text-[11px] text-slate-500">Simulate telephone intake or external partner requests in Hudson.</p>
              </div>

              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <button
                  onClick={() => onInjectMockTrip('ride')}
                  className="flex-1 sm:flex-initial bg-[#1C6E8C] hover:bg-[#135066] text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow cursor-pointer transition-colors text-center"
                >
                  + Inject Senior Ride
                </button>
                <button
                  onClick={() => onInjectMockTrip('delivery')}
                  className="flex-1 sm:flex-initial bg-[#3BA99C] hover:bg-[#2e8a7f] text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow cursor-pointer transition-colors text-center"
                >
                  + Inject Rx Delivery
                </button>
                <button
                  onClick={() => setShowManualIntake(!showManualIntake)}
                  className="flex-1 sm:flex-initial bg-[#F2785C] hover:bg-[#d4664a] text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow cursor-pointer transition-colors text-center"
                >
                  {showManualIntake ? '✕ Hide Intake' : '+ Manual Intake'}
                </button>
              </div>
            </div>

            {/* Manual Intake Form */}
            {showManualIntake && (
              <form onSubmit={handleIntakeSubmit} className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-md space-y-3 text-left">
                <h4 className="font-extrabold text-[#0E4257] text-xs pb-1.5 border-b border-slate-100 uppercase tracking-wider">Manual Telephony Dispatch Intake</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Customer Name</label>
                    <input
                      required
                      type="text"
                      value={intakeName}
                      onChange={(e) => setIntakeName(e.target.value)}
                      placeholder="e.g. Harold Watson"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Customer Phone</label>
                    <input
                      required
                      type="text"
                      value={intakePhone}
                      onChange={(e) => setIntakePhone(e.target.value)}
                      placeholder="727-555-0182"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Pick-up Address</label>
                    <input
                      required
                      type="text"
                      value={intakePickup}
                      onChange={(e) => setIntakePickup(e.target.value)}
                      placeholder="e.g. Hudson Senior Center, Hudson FL"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Drop-off Address</label>
                    <input
                      required
                      type="text"
                      value={intakeDropoff}
                      onChange={(e) => setIntakeDropoff(e.target.value)}
                      placeholder="e.g. Regional Medical Center, Hudson FL"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Service Type</label>
                    <select
                      value={intakeService}
                      onChange={(e) => setIntakeService(e.target.value as ServiceType)}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    >
                      <option value="ride">Ride Service</option>
                      <option value="delivery">Prescription Delivery</option>
                      <option value="grocery">Grocery Errand</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Estimated Distance (Miles)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={intakeMiles}
                      onChange={(e) => setIntakeMiles(parseFloat(e.target.value) || 1)}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Special Instructions / Dispatch Notes</label>
                    <input
                      type="text"
                      value={intakeNotes}
                      onChange={(e) => setIntakeNotes(e.target.value)}
                      placeholder="e.g. Driver needs to carry bags inside"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                {/* Compassion Care checklist for intake */}
                <div className="bg-[#F1F6F7]/60 p-3 rounded-xl border border-slate-150 space-y-2">
                  <span className="text-[10px] font-extrabold text-[#1C6E8C] uppercase tracking-wider block">Intake Specialized Care Checklist:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'helpToDoor', label: 'Door Escort (+$2.00)' },
                      { id: 'carryInside', label: 'Carry-In (+$3.00)' },
                      { id: 'wellnessCheck', label: 'Wellness Check (+$5.00)' },
                      { id: 'companionSeat', label: 'Companion (FREE)' },
                    ].map((item) => (
                      <label key={item.id} className="flex items-center gap-1.5 text-xs text-[#0E4257] font-bold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={intakeChecklist[item.id as keyof typeof intakeChecklist]}
                          onChange={(e) => setIntakeChecklist({
                            ...intakeChecklist,
                            [item.id]: e.target.checked
                          })}
                          className="rounded text-[#3BA99C] focus:ring-[#3BA99C] h-3.5 w-3.5"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowManualIntake(false)}
                    className="border border-slate-200 text-slate-500 py-1.5 px-4 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#F2785C] hover:bg-[#d4664a] text-white py-1.5 px-4 rounded-lg text-xs font-bold shadow"
                  >
                    Dispatch & Push to Driver Queue
                  </button>
                </div>
              </form>
            )}

            {/* List of active requests */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Active Live Dispatches ({trips.length})</h3>

              {trips.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-slate-200/50">
                  <p className="text-sm text-slate-500 font-medium">No active trips currently in progress.</p>
                  <p className="text-xs text-slate-400 mt-1">Use the Customer Phone Mockup to request a trip or inject a simulated order above!</p>
                </div>
              ) : (
                trips.map((trip) => (
                  <div
                    key={trip.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200/60 shadow-sm flex flex-col md:flex-row justify-between gap-4"
                  >
                    {/* Customer overview */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-[#1C6E8C] bg-slate-100 px-2 py-0.5 rounded">
                          {trip.id}
                        </span>
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black py-0.5 px-2 rounded-full uppercase">
                          {trip.serviceType}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">{trip.createdAt}</span>
                      </div>

                      <div className="text-xs space-y-1 text-slate-600">
                        <p>
                          <strong className="text-[#0E4257]">Senior Patient:</strong> {trip.customerName}
                        </p>
                        <p className="truncate">
                          <strong className="text-slate-800">From:</strong> {trip.fromAddress}
                        </p>
                        <p className="truncate">
                          <strong className="text-slate-800">To:</strong> {trip.toAddress}
                        </p>
                      </div>

                      {trip.caregiver.enabled && (
                        <div className="bg-emerald-50 text-emerald-800 text-[10px] py-1 px-2.5 rounded-lg border border-emerald-100 font-semibold inline-block">
                          👥 Caregiver Track: Sarah ({trip.caregiver.relationship}) - {trip.caregiver.caregiverPhone}
                        </div>
                      )}
                    </div>

                    {/* Status control panels */}
                    <div className="flex flex-col md:items-end justify-between min-w-[200px] border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                      <div className="text-right">
                        <span className={`inline-block text-[10px] font-black py-0.5 px-2.5 rounded-full uppercase tracking-wider ${
                          trip.status === 'requested' ? 'bg-amber-100 text-amber-700' :
                          trip.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-[#e6f6f4] text-[#0E4257]'
                        }`}>
                          Status: {trip.status}
                        </span>
                        <span className="block text-sm font-black text-[#3BA99C] font-mono mt-1">${trip.totalFare.toFixed(2)}</span>
                      </div>

                      {/* Manual overriding assign panel */}
                      <div className="mt-3 w-full space-y-1.5">
                        {trip.status === 'requested' && (
                          <div>
                            <label className="text-[10px] font-bold text-slate-400 block mb-1">Assign Driver Partner</label>
                            <div className="flex gap-1">
                              <select
                                onChange={(e) => onManualDispatch(trip.id, e.target.value)}
                                defaultValue=""
                                className="bg-slate-50 border border-slate-200 rounded-lg p-1 text-[11px] font-bold flex-1 focus:outline-none"
                              >
                                <option value="" disabled>-- Choose Driver --</option>
                                {drivers
                                  .filter((d) => d.status !== 'offline')
                                  .map((drv) => (
                                    <option key={drv.id} value={drv.id}>{drv.name}</option>
                                  ))}
                              </select>
                            </div>
                          </div>
                        )}

                        <button
                          onClick={() => onCancelTripAdmin(trip.id)}
                          className="w-full border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-bold py-1 px-2 rounded-lg transition-colors"
                        >
                          HQ Force Cancel Trip
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'crm' && (
          <div className="space-y-4">
            {/* CRM List Search Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Search Hudson seniors by name, medical conditions, or addresses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-[#1C6E8C] focus:outline-none"
                />
              </div>

              <button
                onClick={() => setShowAddSenior(!showAddSenior)}
                className="bg-[#3BA99C] hover:bg-[#2c857b] text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 shadow cursor-pointer transition-colors"
              >
                <Plus size={14} className="shrink-0" />
                <span>Add New Patient</span>
              </button>
            </div>

            {/* Simple Add Senior Profile Modal/Accordion */}
            {showAddSenior && (
              <form onSubmit={handleAddSenior} className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-md space-y-3">
                <h4 className="font-extrabold text-[#0E4257] text-xs">Register New Senior Care Profile</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Senior Full Name</label>
                    <input
                      required
                      type="text"
                      value={newSenior.name}
                      onChange={(e) => setNewSenior({ ...newSenior, name: e.target.value })}
                      placeholder="e.g. Richard Miller"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Age</label>
                    <input
                      type="number"
                      value={newSenior.age}
                      onChange={(e) => setNewSenior({ ...newSenior, age: parseInt(e.target.value) || 75 })}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Primary Physical/Cognitive Conditions</label>
                    <input
                      type="text"
                      value={newSenior.condition}
                      onChange={(e) => setNewSenior({ ...newSenior, condition: e.target.value })}
                      placeholder="e.g. Uses standard walker, arthritis"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Emergency Caregiver Contact & Relation</label>
                    <input
                      type="text"
                      value={newSenior.caregiverName}
                      onChange={(e) => setNewSenior({ ...newSenior, caregiverName: e.target.value })}
                      placeholder="e.g. Sarah Jenkins (Daughter)"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Caregiver Phone</label>
                    <input
                      type="text"
                      value={newSenior.caregiverPhone}
                      onChange={(e) => setNewSenior({ ...newSenior, caregiverPhone: e.target.value })}
                      placeholder="e.g. 727-555-0143"
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Profile Type</label>
                    <select
                      value={newSenior.profileType}
                      onChange={(e) => setNewSenior({ ...newSenior, profileType: e.target.value })}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    >
                      <option value="for myself">for myself</option>
                      <option value="caregiver">caregiver</option>
                      <option value="courier">courier</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Courier Item Type (if courier)</label>
                    <select
                      value={newSenior.courierItemType}
                      onChange={(e) => setNewSenior({ ...newSenior, courierItemType: e.target.value })}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    >
                      <option value="">None</option>
                      <option value="Rx Medication">Rx Medication</option>
                      <option value="Groceries">Groceries</option>
                      <option value="Documents">Documents</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400">Residential Address (For Quick Pickups)</label>
                  <input
                    required
                    type="text"
                    value={newSenior.address}
                    onChange={(e) => setNewSenior({ ...newSenior, address: e.target.value })}
                    placeholder="e.g. 12410 Hudson Ave, Hudson, FL"
                    className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400">Critical Escort Delivery Handshake Notes</label>
                  <textarea
                    value={newSenior.notes}
                    onChange={(e) => setNewSenior({ ...newSenior, notes: e.target.value })}
                    placeholder="e.g. Confirm caregiver door opening, place items inside kitchen cabinet"
                    className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs h-16 resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddSenior(false)}
                    className="border border-slate-200 text-slate-500 py-1.5 px-4 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#3BA99C] text-white py-1.5 px-4 rounded-lg text-xs font-bold"
                  >
                    Save Senior Profile
                  </button>
                </div>
              </form>
            )}

            {/* List of registered seniors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredSeniors.map((senior) => {
                const isEditing = editingSeniorId === senior.id;

                if (isEditing) {
                  return (
                    <div key={senior.id} className="bg-slate-50 p-4 rounded-2xl border-2 border-[#1C6E8C] shadow-md space-y-2 text-left">
                      <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                        <span className="text-[10px] font-black text-[#1C6E8C] uppercase">Edit ID: {senior.id}</span>
                        <span className="bg-[#1C6E8C] text-white text-[8px] font-black py-0.5 px-1.5 rounded uppercase">Editing</span>
                      </div>
                      
                      <div className="space-y-2 pt-1 text-xs">
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 block">Senior Name</label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 block">Age</label>
                            <input
                              type="number"
                              value={editAge}
                              onChange={(e) => setEditAge(parseInt(e.target.value) || senior.age)}
                              className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 block">Preferred Service</label>
                            <input
                              type="text"
                              value={editPreferredService}
                              onChange={(e) => setEditPreferredService(e.target.value)}
                              className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 block">Profile Type</label>
                            <select
                              value={editProfileType}
                              onChange={(e) => setEditProfileType(e.target.value)}
                              className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                            >
                              <option value="for myself">for myself</option>
                              <option value="caregiver">caregiver</option>
                              <option value="courier">courier</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 block">Courier Item</label>
                            <select
                              value={editCourierItemType}
                              onChange={(e) => setEditCourierItemType(e.target.value)}
                              className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                            >
                              <option value="">None</option>
                              <option value="Rx Medication">Rx Medication</option>
                              <option value="Groceries">Groceries</option>
                              <option value="Documents">Documents</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="text-[9px] font-bold text-slate-400 block">Physical Condition</label>
                          <input
                            type="text"
                            value={editCondition}
                            onChange={(e) => setEditCondition(e.target.value)}
                            className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 block">Caregiver Name</label>
                            <input
                              type="text"
                              value={editCaregiverName}
                              onChange={(e) => setEditCaregiverName(e.target.value)}
                              className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 block">Caregiver Phone</label>
                            <input
                              type="text"
                              value={editCaregiverPhone}
                              onChange={(e) => setEditCaregiverPhone(e.target.value)}
                              className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[9px] font-bold text-slate-400 block">Residential Address</label>
                          <input
                            type="text"
                            value={editAddress}
                            onChange={(e) => setEditAddress(e.target.value)}
                            className="w-full p-1 border border-slate-350 rounded bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="text-[9px] font-bold text-slate-400 block">Companion Notes</label>
                          <textarea
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="w-full p-1 border border-slate-350 rounded bg-white text-[11px] h-12 resize-none"
                          />
                        </div>

                        <div className="flex gap-1.5 justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingSeniorId(null)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-bold py-1 px-2.5 rounded transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(senior.id)}
                            className="bg-[#3BA99C] hover:bg-[#2c857b] text-white text-[10px] font-bold py-1 px-2.5 rounded transition-colors"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={senior.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-2 relative overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-extrabold text-[#0E4257] text-sm">{senior.name}</h4>
                          <span className="text-[10px] font-bold text-slate-400">Age {senior.age} • Patient ID: {senior.id}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="bg-[#1C6E8C]/10 text-[#1C6E8C] text-[9px] font-black py-0.5 px-2 rounded-full uppercase">
                            {senior.preferredService || 'Senior Profile'}
                          </span>
                        </div>
                      </div>

                      {/* Display Profile Tags */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        <span className={`text-[9px] font-black py-0.5 px-2 rounded-full uppercase border ${
                          senior.profileType === 'caregiver' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          senior.profileType === 'courier' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                          'bg-sky-50 text-sky-700 border-sky-100'
                        }`}>
                          👤 {senior.profileType || 'for myself'}
                        </span>
                        {senior.courierItemType && (
                          <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-[9px] font-black py-0.5 px-2 rounded-full uppercase">
                            📦 {senior.courierItemType}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-50 pt-2 mt-2">
                        <p><strong className="text-[#0E4257]">Physical Condition:</strong> {senior.condition}</p>
                        <p><strong className="text-slate-800">Primary Caregiver:</strong> {senior.caregiverName} ({senior.caregiverPhone})</p>
                        <p className="truncate"><strong className="text-slate-800">Address:</strong> {senior.address}</p>
                        <p className="bg-orange-50/50 p-2 rounded-lg border border-orange-100 text-[10px] text-orange-950 leading-relaxed font-medium mt-1">
                          <strong>Companion Notes:</strong> {senior.notes}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => handleStartEdit(senior)}
                        className="flex items-center gap-1 text-[10px] text-[#1C6E8C] hover:text-[#135066] font-extrabold cursor-pointer border border-[#1C6E8C]/20 hover:border-[#1C6E8C]/50 px-2 py-1 rounded-lg transition-all animate-fade-in"
                      >
                        <Edit2 size={10} />
                        <span>Edit Profile</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'b2b' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <h4 className="text-sm font-extrabold text-[#0E4257]">B2B Pharmacy & Clinic Partnership Contracts</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                OnRoute establishes strategic delivery handshake agreements with local Pasco pharmacies. Local stores request B2C drop-off dispatches directly through this portal for recurring flat billing.
              </p>
            </div>

            {/* Grid of contracts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {contracts.map((con) => (
                <div key={con.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[9px] font-bold text-[#3BA99C] uppercase">{con.type}</span>
                    <h4 className="font-extrabold text-[#0E4257] text-sm mt-1">{con.partnerName}</h4>
                    
                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Monthly Volume:</span>
                        <strong className="text-slate-800">{con.monthlyVolume} Dispatches</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Contract Rate:</span>
                        <strong className="text-slate-800">${con.ratePerTrip.toFixed(2)} / trip</strong>
                      </div>
                      <div className="flex justify-between text-indigo-900 font-bold mt-1.5 border-t border-slate-50 pt-1">
                        <span>Outstanding Billing:</span>
                        <span>${con.outstandingInvoice.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedContract(con)}
                    className="w-full bg-[#1C6E8C] hover:bg-[#135066] text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1 transition-colors"
                  >
                    <FileSpreadsheet size={12} />
                    <span>Generate invoice receipt</span>
                  </button>
                </div>
              ))}
            </div>

            {/* B2B invoice preview modal simulation */}
            {selectedContract && (
              <div className="bg-slate-900/60 backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl relative space-y-4">
                  <button
                    onClick={() => setSelectedContract(null)}
                    className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
                  >
                    <X size={18} />
                  </button>

                  <div className="text-center pb-2 border-b border-slate-200">
                    <h3 className="font-black text-[#0E4257] text-lg">OnRoute B2B Billing Receipt</h3>
                    <span className="text-[9px] uppercase tracking-widest font-bold text-[#F2785C]">Hudson Florida Division</span>
                  </div>

                  <div className="space-y-3 text-xs text-slate-700">
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-400">Partner Account:</span>
                      <strong className="text-[#0E4257]">{selectedContract.partnerName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-400">Statement Cycle:</span>
                      <span className="font-bold">June 1 - June 28, 2026</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-400">Trips Audited:</span>
                      <span className="font-bold">{selectedContract.monthlyVolume} Handshakes</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-400">NEMT Sedan Auditing Status:</span>
                      <span className="font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle size={10} /> Fully Cleared
                      </span>
                    </div>

                    <div className="border-t border-slate-200 pt-3 space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span>Base contract fee ({selectedContract.monthlyVolume} × ${selectedContract.ratePerTrip.toFixed(2)})</span>
                        <span>${selectedContract.outstandingInvoice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span>Hybrid sedan commercial fuel allowance</span>
                        <span className="text-emerald-600">INCLUDED</span>
                      </div>
                      <div className="flex justify-between text-base font-black text-[#0E4257] pt-2 border-t border-dashed border-slate-200">
                        <span>Total Due Invoice</span>
                        <span>${selectedContract.outstandingInvoice.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => alert(`Simulating download of XLS spreadsheet matching Pasco NEMT logs...`)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 rounded-xl"
                    >
                      Export Logs
                    </button>
                    <button
                      onClick={() => {
                        alert(`Invoice successfully transmitted to billing department at ${selectedContract.partnerName}!`);
                        setSelectedContract(null);
                      }}
                      className="flex-1 bg-[#3BA99C] hover:bg-[#2c857b] text-white text-xs font-bold py-2 rounded-xl"
                    >
                      Transmit Invoice
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
