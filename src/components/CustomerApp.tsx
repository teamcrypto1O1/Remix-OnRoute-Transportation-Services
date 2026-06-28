import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone,
  Shield,
  MapPin,
  Clock,
  User,
  Heart,
  ChevronRight,
  Sparkles,
  AlertCircle,
  Accessibility,
  CheckCircle,
  Star,
  DollarSign,
  Map,
  Eye,
  EyeOff
} from 'lucide-react';
import { ServiceType, CaregiverInfo, CareChecklist, TripRequest, Driver } from '../types';
import { Onboard } from '../lib/onboard';
import { MOCK_LOCATIONS } from '../lib/mockData';

interface CustomerAppProps {
  onboardEngine: Onboard;
  activeTrip: TripRequest | null;
  drivers: Driver[];
  onRequestTrip: (trip: TripRequest) => void;
  onCancelTrip: () => void;
}

export const CustomerApp: React.FC<CustomerAppProps> = ({
  onboardEngine,
  activeTrip,
  drivers,
  onRequestTrip,
  onCancelTrip,
}) => {
  // Booking Form State
  const [serviceType, setServiceType] = useState<ServiceType>('ride');
  const [fromAddress, setFromAddress] = useState(MOCK_LOCATIONS.pickups[0].address);
  const [toAddress, setToAddress] = useState(MOCK_LOCATIONS.dropoffs[1].address);
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [estimatedMiles, setEstimatedMiles] = useState(5.2);
  const [notes, setNotes] = useState('');

  // Placement Mode and Details State
  const [placementType, setPlacementType] = useState<'myself' | 'caregiver' | 'courier'>('myself');
  const caregiverEnabled = placementType === 'caregiver';

  // Caregiver Mode State
  const [patientName, setPatientName] = useState('');
  const [relationship, setRelationship] = useState('Daughter');
  const [caregiverPhone, setCaregiverPhone] = useState('');
  const [caregiverNotes, setCaregiverNotes] = useState('');

  // Courier Mode State
  const [recipientName, setRecipientName] = useState('');
  const [itemType, setItemType] = useState('Rx Medication');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [courierInstructions, setCourierInstructions] = useState('');

  // Care Checklist State
  const [checklist, setChecklist] = useState<CareChecklist>({
    helpToDoor: true,
    carryInside: false,
    wellnessCheck: false,
    companionSeat: false,
  });

  // Supporting modal simulation states
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportCallActive, setSupportCallActive] = useState(false);
  const [rating, setRating] = useState(5);
  const [rated, setRated] = useState(false);
  const [showChecklistDetails, setShowChecklistDetails] = useState(false);

  // For Myself Mode State
  const [myselfName, setMyselfName] = useState('Mary Jenkins');
  const [myselfPhone, setMyselfPhone] = useState('727-555-0143');
  const [myselfEmail, setMyselfEmail] = useState('mary.jenkins@gmail.com');

  // Pricing Overrides State
  const [overrideBaseRate, setOverrideBaseRate] = useState('');
  const [overrideMileageFee, setOverrideMileageFee] = useState('');
  const [overrideAddOnFee, setOverrideAddOnFee] = useState('');
  const [overrideTotalFare, setOverrideTotalFare] = useState('');

  // Auto calculation on form change
  const { baseRate, mileageFee, addOnFee, totalFare } = onboardEngine.calculate(
    serviceType,
    estimatedMiles,
    checklist
  );

  const finalBaseRate = overrideBaseRate !== '' ? parseFloat(overrideBaseRate) || 0 : baseRate;
  const finalMileageFee = overrideMileageFee !== '' ? parseFloat(overrideMileageFee) || 0 : mileageFee;
  const finalAddOnFee = overrideAddOnFee !== '' ? parseFloat(overrideAddOnFee) || 0 : addOnFee;
  const finalTotalFare = overrideTotalFare !== '' ? parseFloat(overrideTotalFare) || 0 : (finalBaseRate + finalMileageFee + finalAddOnFee);

  // Sync predefined location selects
  const handleFromSelect = (addr: string) => {
    if (addr === 'custom') {
      setFromAddress('');
    } else {
      setFromAddress(addr);
    }
  };

  const handleToSelect = (addr: string) => {
    if (addr === 'custom') {
      setToAddress('');
    } else {
      setToAddress(addr);
    }
  };

  const finalFrom = fromAddress || customFrom || '12410 Hudson Ave, Hudson FL';
  const finalTo = toAddress || customTo || 'Bayfront Health Clinic, Hudson FL';

  const handleBook = () => {
    const caregiverInfo: CaregiverInfo = {
      enabled: placementType === 'caregiver',
      patientName: placementType === 'caregiver'
        ? patientName
        : (placementType === 'courier' ? `Recipient: ${recipientName}` : `${myselfName} (Self)`),
      caregiverPhone: placementType === 'caregiver'
        ? caregiverPhone
        : (placementType === 'courier' ? recipientPhone : myselfPhone),
      relationship: placementType === 'caregiver'
        ? relationship
        : (placementType === 'courier' ? 'Courier Delivery' : 'Self'),
      specialNotes: placementType === 'caregiver'
        ? caregiverNotes
        : (placementType === 'courier' ? `${itemType} - ${courierInstructions}` : ''),
    };

    const trip = onboardEngine.createTrip({
      fromAddress: finalFrom,
      toAddress: finalTo,
      serviceType,
      estimatedMiles,
      caregiver: caregiverInfo,
      careChecklist: checklist,
      customerName: placementType === 'caregiver'
        ? patientName
        : (placementType === 'courier' ? `Courier: ${itemType}` : myselfName),
      customerPhone: placementType === 'caregiver' ? caregiverPhone : myselfPhone,
      notes: placementType === 'courier' ? `Courier Service (${itemType}). Recipient: ${recipientName}. Note: ${courierInstructions}` : notes,
      customBaseRate: overrideBaseRate !== '' ? parseFloat(overrideBaseRate) || 0 : undefined,
      customAddOnFee: overrideAddOnFee !== '' ? parseFloat(overrideAddOnFee) || 0 : undefined,
      customTotalFare: overrideTotalFare !== '' ? parseFloat(overrideTotalFare) || 0 : undefined,
    });

    onRequestTrip(trip);
    setRated(false);
  };

  // Get active driver object if assigned
  const activeDriver = drivers.find((d) => d.id === activeTrip?.driverId);

  return (
    <div className="relative flex flex-col h-[780px] w-full bg-[#F1F6F7] rounded-[32px] overflow-hidden border-8 border-slate-900 shadow-2xl font-sans">
      
      {/* PHONE NOTCH / STATUS BAR */}
      <div className="absolute top-0 inset-x-0 h-10 bg-[#0E4257] z-30 flex justify-between items-center px-6 text-xs text-slate-200">
        <span className="font-semibold font-mono">09:41 AM</span>
        <div className="w-24 h-5 bg-black rounded-b-xl mx-auto absolute left-1/2 -translate-x-1/2 top-0" />
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          <span>LTE</span>
        </div>
      </div>

      {/* APP TOP HEADER */}
      <div className="pt-12 pb-4 px-4 bg-gradient-to-r from-[#0E4257] to-[#1C6E8C] text-white flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <img 
            className="w-10 h-10 object-contain rounded-full bg-transparent border-none" 
            src="https://hyperagent.com/api/files/usergenerated/threads/cmqw07hol05fb07adcbpp0b75/images/119cfee4-58f0-4208-a997-f970e81336eb.png" 
            alt="OnRoute Emblem" 
          />
          <div>
            <h1 className="text-lg font-extrabold tracking-tight leading-none text-white">on route</h1>
            <span className="text-[10px] uppercase font-bold tracking-wider text-coral text-[#F2785C]">
              Compassion First Transport
            </span>
          </div>
        </div>

        <button 
          onClick={() => setShowSupportModal(true)}
          className="flex items-center gap-1 bg-[#F2785C] hover:bg-[#d6654b] transition-colors text-white text-xs font-bold py-1.5 px-3 rounded-full shadow-md"
        >
          <Phone size={12} />
          <span>Support</span>
        </button>
      </div>

      {/* SCREEN CONTAINER */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
        
        <AnimatePresence mode="wait">
          {!activeTrip ? (
            /* IDLE/BOOKING FLOW VIEW */
            <motion.div
              key="booking-flow"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              {/* Senior Welcome & Hero */}
              <div 
                className="relative h-28 rounded-2xl overflow-hidden bg-cover bg-center shadow-md"
                style={{ backgroundImage: `url('https://images.unsplash.com/photo-1581578731522-5b176614f059?auto=format&fit=crop&q=80&w=400')` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#0E4257]/90 to-[#1C6E8C]/60 p-4 flex flex-col justify-end">
                  <span className="text-white text-xs font-semibold tracking-wide uppercase opacity-90">HUDSON, FL DIVISION</span>
                  <h3 className="text-white text-lg font-extrabold tracking-tight">
                    Need a Hand, {placementType === 'myself' ? myselfName.split(' ')[0] : placementType === 'caregiver' && patientName ? patientName.split(' ')[0] : 'there'}?
                  </h3>
                </div>
              </div>

              {/* Step 1: Caregiver Mode Toggle */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Heart className="text-[#F2785C]" size={18} />
                    <h4 className="font-bold text-[#0E4257] text-sm">Order Placement</h4>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    placementType === 'caregiver'
                      ? 'text-[#3BA99C] bg-[#e6f6f4]'
                      : placementType === 'courier'
                        ? 'text-indigo-600 bg-indigo-50 border border-indigo-100'
                        : 'text-slate-500 bg-slate-100'
                  }`}>
                    {placementType === 'caregiver' ? 'Caregiver Mode' : placementType === 'courier' ? 'Courier Service' : 'Direct Booking'}
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-1.5 mt-3">
                  <button
                    onClick={() => setPlacementType('myself')}
                    className={`py-2 px-1 rounded-xl font-bold text-[10px] sm:text-xs border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      placementType === 'myself'
                        ? 'bg-[#1C6E8C] text-white border-transparent shadow'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>🧑‍🦽</span>
                    <span className="truncate w-full text-center">For Myself</span>
                  </button>
                  <button
                    onClick={() => setPlacementType('caregiver')}
                    className={`py-2 px-1 rounded-xl font-bold text-[10px] sm:text-xs border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      placementType === 'caregiver'
                        ? 'bg-[#1C6E8C] text-white border-transparent shadow'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>🤝</span>
                    <span className="truncate w-full text-center">Caregiver</span>
                  </button>
                  <button
                    onClick={() => setPlacementType('courier')}
                    id="btn-placement-courier"
                    className={`py-2 px-1 rounded-xl font-bold text-[10px] sm:text-xs border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      placementType === 'courier'
                        ? 'bg-[#1C6E8C] text-white border-transparent shadow'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>📦</span>
                    <span className="truncate w-full text-center">Courier</span>
                  </button>
                </div>

                {placementType === 'myself' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-left"
                  >
                    <div>
                      <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Passenger Full Name</label>
                      <input
                        type="text"
                        value={myselfName}
                        onChange={(e) => setMyselfName(e.target.value)}
                        placeholder="Mary Jenkins"
                        className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1C6E8C] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Your Phone</label>
                        <input
                          type="tel"
                          value={myselfPhone}
                          onChange={(e) => setMyselfPhone(e.target.value)}
                          placeholder="727-555-0143"
                          className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Your Email</label>
                        <input
                          type="email"
                          value={myselfEmail}
                          onChange={(e) => setMyselfEmail(e.target.value)}
                          placeholder="mary.jenkins@gmail.com"
                          className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {caregiverEnabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 space-y-2 border-t border-slate-100 pt-3"
                  >
                    <div>
                      <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Patient Full Name</label>
                      <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="e.g. Mary Jenkins"
                        className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-[#1C6E8C] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Your Relationship</label>
                        <select
                          value={relationship}
                          onChange={(e) => setRelationship(e.target.value)}
                          className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:outline-none"
                        >
                          <option value="Daughter">Daughter</option>
                          <option value="Son">Son</option>
                          <option value="Spouse">Spouse</option>
                          <option value="Nurse/Aide">Nurse / Aide</option>
                          <option value="Friend">Neighbor / Friend</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Your Callback Phone</label>
                        <input
                          type="tel"
                          value={caregiverPhone}
                          onChange={(e) => setCaregiverPhone(e.target.value)}
                          placeholder="727-555-0143"
                          className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Special Patient Instructions</label>
                      <input
                        type="text"
                        value={caregiverNotes}
                        onChange={(e) => setCaregiverNotes(e.target.value)}
                        placeholder="e.g. Hard of hearing, bring walker to car"
                        className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:outline-none"
                      />
                    </div>
                  </motion.div>
                )}

                {placementType === 'courier' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-left"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Recipient Name</label>
                        <input
                          type="text"
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          placeholder="e.g. Dr. Aris Clinic"
                          className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-[#1C6E8C] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Item Type</label>
                        <select
                          value={itemType}
                          onChange={(e) => setItemType(e.target.value)}
                          className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-[#1C6E8C] focus:outline-none"
                        >
                          {/* Medical Deliveries */}
                          <option value="Rx Medication">💊 Rx Medication Pickup</option>
                          <option value="Medical Documents">📄 Medical Documents &amp; HIPAA Records</option>
                          <option value="Lab Specimens / Blood">🧪 Lab Specimens &amp; Blood Samples</option>
                          <option value="Medical Equipment">🏥 Medical Equipment &amp; Devices</option>
                          <option value="Vaccines / Cold-Chain">❄️ Vaccines &amp; Temp-Controlled Goods</option>
                          <option value="Patient Discharge Items">🎒 Patient Discharge Belongings</option>
                          
                          {/* Luggage Deliveries */}
                          <option value="Airport Luggage">🧳 Airport Luggage &amp; Baggage</option>
                          <option value="Hotel Luggage Transfer">🏨 Hotel Luggage Transfer</option>
                          <option value="Mobility Aids / Walkers">♿ Mobility Aids &amp; Folded Walkers</option>
                          
                          {/* Courier Services */}
                          <option value="Legal & Escrow Docs">⚖️ Legal &amp; Escrow Courier</option>
                          <option value="Auto Parts & Keys">🔑 Urgent Keys &amp; Auto Parts</option>
                          <option value="Office Mail & Parcels">📨 Corporate Office Mail &amp; Parcels</option>
                          <option value="Pet Meds & Vet Supplies">🐾 Pet Food &amp; Vet Medications</option>
                          <option value="General Box / Package">📦 General Courier Box &amp; Packages</option>
                          <option value="Grocery / Nutrition">🛒 Grocery &amp; Nutrition Support</option>
                          <option value="Special Supplies">⚙️ Special Custom Supplies</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Recipient Phone Number</label>
                      <input
                        type="text"
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder="e.g. 727-555-0199"
                        className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-[#1C6E8C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Courier Delivery Instructions</label>
                      <textarea
                        value={courierInstructions}
                        onChange={(e) => setCourierInstructions(e.target.value)}
                        placeholder="e.g. Leave with reception desk, ask for signature confirmation upon arrival."
                        rows={2}
                        className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-[#1C6E8C] focus:outline-none resize-none"
                      />
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Step 2: Trip Estimator & Route */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
                <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                  <MapPin className="text-[#3BA99C]" size={18} />
                  <h4 className="font-bold text-[#0E4257] text-sm">Trip Route & Estimator</h4>
                </div>

                {/* Service type icons row */}
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C] mb-1.5 block">Select Service Type</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'ride', label: 'Ride', icon: '🚗' },
                      { id: 'delivery', label: 'Rx Pick', icon: '💊' },
                      { id: 'grocery', label: 'Grocer', icon: '🛒' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setServiceType(item.id as ServiceType)}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                          serviceType === item.id
                            ? 'bg-[#e6f6f4] border-[#3BA99C] text-[#0E4257] font-bold'
                            : 'bg-white border-slate-200 text-slate-500'
                        }`}
                      >
                        <span className="text-lg mb-0.5">{item.icon}</span>
                        <span className="text-[10px] tracking-tight">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pickup and Dropoff Address selection */}
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Pickup Address</label>
                    <select
                      value={MOCK_LOCATIONS.pickups.some(p => p.address === fromAddress) ? fromAddress : 'custom'}
                      onChange={(e) => handleFromSelect(e.target.value)}
                      className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
                    >
                      {MOCK_LOCATIONS.pickups.map((loc, i) => (
                        <option key={i} value={loc.address}>{loc.label}</option>
                      ))}
                      <option value="custom">-- Custom / Editable Address --</option>
                    </select>
                    <input
                      type="text"
                      value={fromAddress}
                      onChange={(e) => setFromAddress(e.target.value)}
                      placeholder="Enter pickup address"
                      className="w-full mt-1.5 p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#3BA99C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Drop-Off Address</label>
                    <select
                      value={MOCK_LOCATIONS.dropoffs.some(d => d.address === toAddress) ? toAddress : 'custom'}
                      onChange={(e) => handleToSelect(e.target.value)}
                      className="w-full mt-1 p-2 bg-[#F1F6F7] border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
                    >
                      {MOCK_LOCATIONS.dropoffs.map((loc, i) => (
                        <option key={i} value={loc.address}>{loc.label}</option>
                      ))}
                      <option value="custom">-- Custom / Editable Address --</option>
                    </select>
                    <input
                      type="text"
                      value={toAddress}
                      onChange={(e) => setToAddress(e.target.value)}
                      placeholder="Enter drop-off address"
                      className="w-full mt-1.5 p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#3BA99C] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Miles slider */}
                <div>
                  <div className="flex justify-between items-center text-xs">
                    <label className="text-[10px] font-extrabold uppercase text-[#1C6E8C]">Estimated Distance</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={estimatedMiles}
                        onChange={(e) => setEstimatedMiles(parseFloat(e.target.value) || 0)}
                        className="w-16 p-1 bg-[#F1F6F7] border border-slate-200 rounded text-center text-xs font-bold text-[#0E4257]"
                      />
                      <span className="font-bold text-[#0E4257]">Miles</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="25"
                    step="0.1"
                    value={estimatedMiles}
                    onChange={(e) => setEstimatedMiles(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3BA99C] mt-1"
                  />
                </div>
              </div>

              {/* Step 3: Care Checklist Add-ons */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 mb-2">
                  <div className="flex items-center gap-2">
                    <Accessibility className="text-[#3BA99C]" size={18} />
                    <h4 className="font-bold text-[#0E4257] text-sm">Compassion-Care Checklist</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowChecklistDetails(!showChecklistDetails)}
                    className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-[#F1F6F7] hover:bg-[#1C6E8C]/10 text-[#1C6E8C] text-xs font-bold transition-all cursor-pointer"
                  >
                    {showChecklistDetails ? (
                      <>
                        <EyeOff size={14} />
                        <span>Hide Details</span>
                      </>
                    ) : (
                      <>
                        <Eye size={14} />
                        <span>Show Details</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mb-2">
                  Our drivers go beyond transport. Select any specialized door-through-door services.
                </p>

                {!showChecklistDetails && (
                  <div className="bg-[#F1F6F7]/50 p-2.5 rounded-xl border border-dashed border-slate-200 text-xs text-[#0E4257]/80 flex items-center justify-between transition-all">
                    <span>
                      {Object.values(checklist).filter(Boolean).length > 0 ? (
                        <span className="font-semibold text-[#1C6E8C]">
                          {Object.values(checklist).filter(Boolean).length} Add-on(s) Selected
                        </span>
                      ) : (
                        <span>No specialized care selected</span>
                      )}
                    </span>
                    <span className="font-bold text-[#F2785C]">${addOnFee.toFixed(2)}</span>
                  </div>
                )}

                {showChecklistDetails && (
                  <div className="space-y-2 mt-2">
                    {[
                      {
                        id: 'helpToDoor',
                        label: 'Assisted Door-Through-Door Escort',
                        price: '+$2.00',
                        desc: 'Driver physically supports senior walking to/from vehicle and threshold.',
                      },
                      {
                        id: 'carryInside',
                        label: 'Carry-In Assistance & Sorting',
                        price: '+$3.00',
                        desc: 'Driver carries grocery bags inside and can place medications on countertop.',
                      },
                      {
                        id: 'wellnessCheck',
                        label: 'Wellness Check & Digital Report',
                        price: '+$5.00',
                        desc: 'Driver conducts a 5-step wellness inquiry and texts report to caregiver.',
                      },
                      {
                        id: 'companionSeat',
                        label: 'Front Passenger Companion Seat',
                        price: 'FREE',
                        desc: 'One caregiver or spouse rides along at no extra charge.',
                      },
                    ].map((item) => (
                      <label
                        key={item.id}
                        className={`flex items-start gap-2.5 p-2 rounded-xl border transition-all cursor-pointer ${
                          checklist[item.id as keyof CareChecklist]
                            ? 'bg-[#fbf4f1] border-[#F2785C]/40'
                            : 'bg-[#F1F6F7]/50 border-transparent hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checklist[item.id as keyof CareChecklist]}
                          onChange={(e) =>
                            setChecklist({
                              ...checklist,
                              [item.id]: e.target.checked,
                            })
                          }
                          className="mt-0.5 rounded border-slate-300 text-[#F2785C] focus:ring-[#F2785C] h-3.5 w-3.5"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-[#0E4257]">{item.label}</span>
                            <span className="text-[10px] font-black text-[#F2785C]">{item.price}</span>
                          </div>
                          <p className="text-[9px] text-slate-500 mt-0.5 leading-snug">{item.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Step 4: Fare Summary & Confirm Button */}
              <div className="bg-[#0E4257] text-white rounded-2xl p-4 shadow-md space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-extrabold uppercase text-slate-300 tracking-wider">Fare Price Breakdown</h4>
                </div>
                
                <div className="space-y-2 text-xs text-slate-200">
                  <div className="flex items-center justify-between">
                    <span>Base Service Fare</span>
                    <span className="font-bold text-white font-mono">${baseRate.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Mileage Fee ({estimatedMiles} mi)</span>
                    <span className="font-bold text-white font-mono">${mileageFee.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Care Checklist Add-ons</span>
                    <span className="font-bold text-white font-mono">${addOnFee.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-600/50 my-2 pt-2 flex items-center justify-between font-extrabold text-white text-base">
                    <span>Guaranteed Price</span>
                    <span className="font-black text-[#3BA99C] text-lg font-mono">${totalFare.toFixed(2)}</span>
                  </div>
                </div>

                {/* TRIP NOTES & SPECIAL DISPATCH INSTRUCTIONS */}
                <div className="pt-2 border-t border-slate-700/50">
                  <label className="text-[10px] font-extrabold uppercase text-slate-300">Dispatch Notes / Special Instructions</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter notes that will show up directly in the Live Dispatch and Driver Feed..."
                    rows={2}
                    className="w-full mt-1 p-2 bg-[#194E64] border border-slate-500 rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#3BA99C] resize-none font-medium"
                  />
                </div>

                <div className="flex items-center gap-1 bg-[#1C6E8C]/50 p-2 rounded-xl text-[10px] text-slate-200">
                  <Shield size={12} className="text-[#3BA99C] shrink-0" />
                  <span>OnRoute guarantees fixed-pricing. No surge rates, ever.</span>
                </div>

                <button
                  onClick={handleBook}
                  className="w-full bg-[#F2785C] hover:bg-[#e0684c] text-white font-extrabold py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-98 cursor-pointer"
                >
                  <Sparkles size={16} />
                  <span>Request OnRoute Now</span>
                </button>
              </div>
            </motion.div>
          ) : (
            /* ACTIVE TRIP VIEW (SEARCHING, ACCEPTED, ENROUTE, ETC) */
            <motion.div
              key="active-trip"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              {/* Trip Header Status */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Order ID: {activeTrip.id}
                  </span>
                  <h3 className="text-[#0E4257] font-extrabold text-base capitalize mt-0.5">
                    {activeTrip.status === 'requested' && 'Finding Companion Driver...'}
                    {activeTrip.status === 'accepted' && 'Driver Partner Confirmed!'}
                    {activeTrip.status === 'enroute' && 'Scott is on the way!'}
                    {activeTrip.status === 'arrived_pickup' && 'Scott has Arrived Outside!'}
                    {activeTrip.status === 'started' && 'Active Trip In Progress 🚗'}
                    {activeTrip.status === 'arrived_dest' && 'Arrived at Destination'}
                    {activeTrip.status === 'completed' && 'Completed!'}
                  </h3>
                </div>

                {activeTrip.status === 'requested' ? (
                  <div className="w-8 h-8 rounded-full border-4 border-[#F2785C] border-t-transparent animate-spin" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle size={20} />
                  </div>
                )}
              </div>

              {/* Micro-map simulator */}
              <div className="h-44 bg-[#E2ECEF] rounded-2xl relative overflow-hidden shadow-inner border border-slate-200">
                {/* Visual grid representing streets */}
                <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#1C6E8C_1px,transparent_1px)] [background-size:16px_16px]" />
                
                {/* Street Lines */}
                <div className="absolute top-1/2 left-0 right-0 h-4 bg-white -translate-y-1/2 flex items-center justify-center text-[8px] text-slate-400 font-mono tracking-widest font-bold">HUDSON AVE</div>
                <div className="absolute top-0 bottom-0 left-1/3 w-4 bg-white flex items-center justify-center text-[8px] text-slate-400 font-mono tracking-widest font-bold rotate-90">US-19 NORTH</div>
                <div className="absolute top-0 bottom-0 left-2/3 w-4 bg-white flex items-center justify-center text-[8px] text-slate-400 font-mono tracking-widest font-bold rotate-90">FIVAY RD</div>

                {/* Pickup pin */}
                <div className="absolute top-1/2 left-12 -translate-y-1/2 flex flex-col items-center">
                  <div className="bg-[#1C6E8C] text-white font-extrabold text-[8px] px-1 py-0.5 rounded shadow">PICKUP</div>
                  <div className="w-3 h-3 rounded-full bg-[#1C6E8C] border-2 border-white" />
                </div>

                {/* Dropoff pin */}
                <div className="absolute top-1/3 left-[78%] -translate-y-1/2 flex flex-col items-center">
                  <div className="bg-[#F2785C] text-white font-extrabold text-[8px] px-1 py-0.5 rounded shadow">DESTINATION</div>
                  <div className="w-3 h-3 rounded-full bg-[#F2785C] border-2 border-white" />
                </div>

                {/* Car simulation */}
                <motion.div
                  className="absolute p-1 bg-[#3BA99C] rounded-full border-2 border-white shadow-md z-10"
                  animate={
                    activeTrip.status === 'requested'
                      ? { left: '15%', top: '48%' }
                      : activeTrip.status === 'accepted' || activeTrip.status === 'enroute'
                      ? { left: ['10%', '30%'], top: ['30%', '48%'] }
                      : activeTrip.status === 'arrived_pickup'
                      ? { left: '33%', top: '48%' }
                      : activeTrip.status === 'started'
                      ? { left: ['33%', '65%'], top: ['48%', '33%'] }
                      : { left: '78%', top: '33%' }
                  }
                  transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
                >
                  <span className="text-xs">🚗</span>
                </motion.div>

                {/* Digital HUD HUDSON METRO */}
                <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur text-white text-[9px] px-2 py-1 rounded font-mono flex items-center gap-1.5 shadow-md">
                  <Map size={10} className="text-[#3BA99C]" />
                  <span>Real-time GPS Simulator</span>
                </div>
              </div>

              {/* Progress Stepper Visual indicator */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-tight mb-2">
                  <span>Booking Steps</span>
                  <span className="text-[#3BA99C] font-extrabold">Active</span>
                </div>

                <div className="grid grid-cols-4 gap-1 text-center">
                  {[
                    { key: 'requested', label: 'Match' },
                    { key: 'accepted', label: 'Enroute' },
                    { key: 'started', label: 'Active' },
                    { key: 'completed', label: 'Arrived' },
                  ].map((step, idx) => {
                    const stepsOrdered = ['requested', 'accepted', 'started', 'completed'];
                    const currentIdx = stepsOrdered.indexOf(activeTrip.status);
                    const stepIdx = stepsOrdered.indexOf(step.key);
                    const isCompleted = currentIdx >= stepIdx;
                    const isActive = activeTrip.status === step.key || (step.key === 'accepted' && ['accepted', 'enroute', 'arrived_pickup'].includes(activeTrip.status));

                    return (
                      <div key={idx} className="flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isCompleted || isActive
                              ? 'bg-[#3BA99C] text-white'
                              : 'bg-slate-100 text-slate-400'
                          } ${isActive ? 'ring-2 ring-[#3BA99C] ring-offset-2 animate-pulse' : ''}`}
                        >
                          {isCompleted ? '✓' : idx + 1}
                        </div>
                        <span className={`text-[10px] font-bold mt-1 ${isCompleted || isActive ? 'text-[#0E4257]' : 'text-slate-400'}`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Assigned Driver Panel (If any) */}
              {activeDriver ? (
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-[#1C6E8C] uppercase tracking-wide">Your Companion Driver</span>
                    <span className="bg-[#3BA99C]/10 text-[#3BA99C] text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                      Comfort Sedan
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={activeDriver.avatar}
                      alt={activeDriver.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-[#1C6E8C]"
                    />
                    <div className="flex-1">
                      <h4 className="font-extrabold text-[#0E4257] text-sm">{activeDriver.name}</h4>
                      <p className="text-[11px] text-slate-500 font-medium">{activeDriver.vehicleType}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-slate-100 text-slate-700 font-mono text-[9px] font-extrabold py-0.5 px-1.5 rounded">
                          {activeDriver.licensePlate}
                        </span>
                        <div className="flex items-center text-amber-500 font-bold text-[10px]">
                          <Star size={10} className="fill-current mr-0.5" />
                          {activeDriver.rating} Rating
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => alert(`Simulating continuous check-in voice call with Scott...`)}
                      className="flex-1 bg-[#1C6E8C] hover:bg-[#135066] text-white text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Phone size={13} />
                      <span>Call Scott</span>
                    </button>
                    <button 
                      onClick={() => alert(`Care Check Status: Scott is notified to bring companion seat & walker assistance.`)}
                      className="flex-1 bg-[#e6f6f4] hover:bg-[#d0f0eb] text-[#0E4257] text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 border border-[#3BA99C]/20"
                    >
                      <Heart size={13} className="text-[#3BA99C]" />
                      <span>Care checklist active</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <User size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-700 text-xs">Waiting to assign companion driver</h4>
                    <p className="text-[10px] text-slate-400">We prioritize high-empathy drivers with comfortable hybrid sedans.</p>
                  </div>
                </div>
              )}

              {/* Trip details overview */}
              <div className="bg-[#0E4257] text-white rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-center mb-2 pb-1 border-b border-slate-700">
                  <span className="text-[10px] font-bold text-slate-300 uppercase">Service Summary</span>
                  <span className="font-extrabold text-white text-sm">${activeTrip.totalFare.toFixed(2)}</span>
                </div>
                
                <div className="space-y-1.5 text-[11px] text-slate-200">
                  <div className="flex justify-between">
                    <span className="opacity-80">Patient</span>
                    <span className="font-bold">{activeTrip.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-80">Route</span>
                    <span className="font-bold truncate max-w-[180px] text-right">{activeTrip.toAddress}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-80">Special Add-ons</span>
                    <span className="text-[#3BA99C] font-bold">
                      {Object.entries(activeTrip.careChecklist)
                        .filter(([_, val]) => val)
                        .map(([key]) => (key === 'helpToDoor' ? 'Escort' : key === 'carryInside' ? 'Carry In' : key === 'wellnessCheck' ? 'Wellness Report' : 'Companion'))
                        .join(', ') || 'Standard Lift'}
                    </span>
                  </div>
                </div>
              </div>

              {/* COMPLETED FEEDBACK MODAL VIEW */}
              {activeTrip.status === 'completed' && (
                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle className="shrink-0" size={18} />
                    <h4 className="font-extrabold text-sm">Trip Safely Finished!</h4>
                  </div>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    Scott has completed Mary's journey. Care Checklist items (Escort & Carry items) were verified.
                  </p>

                  {activeTrip.proofPhoto && (
                    <div className="p-2 bg-white rounded-xl border border-slate-100 flex items-center gap-2">
                      <div className="w-10 h-10 rounded bg-slate-100 overflow-hidden shrink-0">
                        <img src={activeTrip.proofPhoto} alt="Proof" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Proof of Delivery</span>
                        <span className="text-[11px] font-bold text-slate-700">Doorbell drop-off photo verified</span>
                      </div>
                    </div>
                  )}

                  {!rated ? (
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-center space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Rate Your Experience</span>
                      <div className="flex justify-center gap-2 text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setRating(star)}
                            className="focus:outline-none transition-transform active:scale-125"
                          >
                            <Star size={24} className={star <= rating ? 'fill-current text-amber-400' : 'text-slate-300'} />
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setRated(true)}
                        className="bg-[#3BA99C] hover:bg-[#2e8a7f] text-white text-xs font-bold py-1.5 px-4 rounded-lg w-full"
                      >
                        Submit Rating & End Trip
                      </button>
                    </div>
                  ) : (
                    <div className="text-center p-2 text-xs text-slate-500 font-medium">
                      Thank you! Feedback has been registered in the database.
                    </div>
                  )}

                  <button
                    onClick={onCancelTrip}
                    className="w-full bg-[#0E4257] hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-xl text-xs transition-colors"
                  >
                    Return to Main Screen
                  </button>
                </div>
              )}

              {/* CANCEL TRIP OPTION (ONLY BEFORE TRIP STARTED) */}
              {['requested', 'accepted', 'enroute', 'arrived_pickup'].includes(activeTrip.status) && (
                <button
                  onClick={onCancelTrip}
                  className="w-full border border-rose-300 hover:bg-rose-50 text-rose-600 font-bold py-2 px-4 rounded-xl text-xs transition-colors"
                >
                  Cancel OnRoute Request
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FIXED FLOATING 911 / ASSIST BUTTON */}
      <div className="absolute bottom-4 right-4 z-40">
        <button
          onClick={() => {
            alert(`🚨 SOS EMERGENCY ALERT INITIATED!\nIn a real crisis, this triggers immediate 911 & dispatch tracking alerts to adult children Sarah Jenkins.`);
          }}
          className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all animate-pulse"
          title="SOS Emergency Assistance"
        >
          <AlertCircle size={22} />
        </button>
      </div>

      {/* SUPPORT MODAL DIALOG */}
      {showSupportModal && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-5 max-w-xs w-full shadow-2xl space-y-4 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-orange-100 text-[#F2785C] flex items-center justify-center mx-auto">
              <Phone size={24} />
            </div>

            {supportCallActive ? (
              <div className="space-y-3">
                <span className="text-xs uppercase font-extrabold text-[#3BA99C] tracking-widest animate-pulse block">Connected</span>
                <p className="text-sm font-bold text-[#0E4257]">OnRoute Operator is online</p>
                <p className="text-xs text-slate-500">"Hello Mary! I see your scheduled trip to Bayfront Health. How can I help you today?"</p>
                <div className="w-32 h-1 bg-[#3BA99C] rounded-full mx-auto overflow-hidden">
                  <div className="bg-[#1C6E8C] h-full w-1/2 animate-[shimmer_1.5s_infinite]" />
                </div>
                <button
                  onClick={() => {
                    setSupportCallActive(false);
                    setShowSupportModal(false);
                  }}
                  className="w-full bg-rose-600 text-white text-xs font-bold py-2 rounded-lg"
                >
                  End Support Call
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <h4 className="font-extrabold text-[#0E4257] text-base">Direct Concierge Support</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Call our live, Hudson-based dispatch team. Seniors who prefer booking over the phone can call us 24/7.
                </p>
                <button
                  onClick={() => setSupportCallActive(true)}
                  className="w-full bg-[#1C6E8C] text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5"
                >
                  <Phone size={14} />
                  <span>Call HUDSON dispatch</span>
                </button>
                <button
                  onClick={() => setShowSupportModal(false)}
                  className="w-full border border-slate-200 text-slate-500 text-xs py-1.5 rounded-lg"
                >
                  Go Back
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};
