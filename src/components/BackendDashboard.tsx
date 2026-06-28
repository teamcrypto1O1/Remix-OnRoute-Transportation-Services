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
  Activity
} from 'lucide-react';
import { TripRequest, Driver, SeniorProfile, B2BContract, ServiceType } from '../types';
import { INITIAL_SENIORS, INITIAL_CONTRACTS } from '../lib/mockData';

interface BackendDashboardProps {
  trips: TripRequest[];
  drivers: Driver[];
  onManualDispatch: (tripId: string, driverId: string) => void;
  onCancelTripAdmin: (tripId: string) => void;
  onInjectMockTrip: (type: ServiceType) => void;
}

export const BackendDashboard: React.FC<BackendDashboardProps> = ({
  trips,
  drivers,
  onManualDispatch,
  onCancelTripAdmin,
  onInjectMockTrip,
}) => {
  const [activeTab, setActiveTab] = useState<'ops' | 'crm' | 'b2b' | 'compliance'>('ops');
  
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
  });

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
    });
    setShowAddSenior(false);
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
          { id: 'compliance', label: 'NEMT Compliance', icon: ShieldCheck },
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

              <div className="flex flex-row gap-2 w-full sm:w-auto">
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
              </div>
            </div>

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
              {filteredSeniors.map((senior) => (
                <div key={senior.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-2 relative overflow-hidden">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-[#0E4257] text-sm">{senior.name}</h4>
                      <span className="text-[10px] font-bold text-slate-400">Age {senior.age} • Patient ID: {senior.id}</span>
                    </div>
                    <span className="bg-[#1C6E8C]/10 text-[#1C6E8C] text-[9px] font-black py-0.5 px-2 rounded-full uppercase">
                      Senior Profile
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-50 pt-2">
                    <p><strong className="text-[#0E4257]">Physical Condition:</strong> {senior.condition}</p>
                    <p><strong className="text-slate-800">Primary Caregiver:</strong> {senior.caregiverName} ({senior.caregiverPhone})</p>
                    <p className="truncate"><strong className="text-slate-800">Address:</strong> {senior.address}</p>
                    <p className="bg-orange-50/50 p-2 rounded-lg border border-orange-100 text-[10px] text-orange-950 leading-relaxed font-medium mt-1">
                      <strong>Companion Notes:</strong> {senior.notes}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'b2b' && (
          <div className="space-y-4">
            {/* Overview description */}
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

        {activeTab === 'compliance' && (
          <div className="space-y-4">
            {/* Compliance card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <ShieldCheck size={20} className="text-[#3BA99C]" />
                <h4 className="text-sm font-extrabold text-[#0E4257]">NEMT Florida Regulatory Compliance Registry</h4>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Non-Emergency Medical Transportation (NEMT) in Florida requires stringent auditing to operate Medicaid and pharmacy broker networks. Below is the active credential check for OnRoute assets.
              </p>

              {/* Grid checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  {
                    title: 'Florida Commercial Auto Insurance Policy',
                    meta: 'NEMT endorsement coverage verified up to $1,000,000',
                    checked: true,
                  },
                  {
                    title: 'Hybrid Battery & Emissions Safety Diagnostics',
                    meta: 'Inspected by Pasco Fleet Safety Services on June 12, 2026',
                    checked: true,
                  },
                  {
                    title: 'Driver Level 2 Background Screenings',
                    meta: 'FDLE clearance certificates on file for Scott, Maria & Marcus',
                    checked: true,
                  },
                  {
                    title: 'Elderly Escort & Door-Step Handshake Standards',
                    meta: '100% of driver partners completed specialized senior assistance certification',
                    checked: true,
                  },
                ].map((item, i) => (
                  <div key={i} className="p-3 bg-[#F1F6F7] rounded-xl border border-slate-200/50 flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle size={12} />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-[#0E4257]">{item.title}</h5>
                      <span className="text-[10px] text-slate-500 leading-normal block mt-0.5">{item.meta}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Vehicle mechanical diagnostics */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Wrench size={16} className="text-[#F2785C]" />
                <h4 className="text-xs font-extrabold text-[#0E4257] uppercase tracking-wider">Fleet Mechanical Audit Registry</h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { plate: 'FL-ONRT1', model: 'Honda Accord 2026 Hybrid (Sedan)', ramp: 'N/A (Comfort Sedan)', inspect: 'Passed (06/15/26)' },
                  { plate: 'FL-ONRT2', model: 'Honda Civic 2026 Hybrid (Sedan)', ramp: 'N/A (Comfort Sedan)', inspect: 'Passed (05/22/26)' },
                  { plate: 'FL-ONRT3', model: 'Toyota Camry 2026 Hybrid (Sedan)', ramp: 'N/A (Comfort Sedan)', inspect: 'Passed (06/18/26)' },
                ].map((veh, idx) => (
                  <div key={idx} className="p-3 border border-slate-100 rounded-xl bg-slate-50 text-[11px] space-y-1">
                    <span className="font-mono font-black text-slate-700 bg-slate-200 px-1.5 py-0.5 rounded text-[10px]">
                      {veh.plate}
                    </span>
                    <p className="font-bold text-[#0E4257] mt-1">{veh.model}</p>
                    <p className="text-slate-500">Ramp status: {veh.ramp}</p>
                    <p className="text-[#3BA99C] font-semibold">Inspected: {veh.inspect}</p>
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
