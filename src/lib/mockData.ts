import { Driver, SeniorProfile, B2BContract, TripRequest } from '../types';

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'drv-scott',
    name: 'Scott (Founder & Driver)',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120',
    status: 'online',
    vehicleType: 'Honda Accord 2026 Hybrid (Sedan)',
    licensePlate: 'FL-ONRT1',
    isNemtCertified: true,
    rating: 4.9,
    todayEarnings: 142.50,
    todayTrips: 6,
  },
  {
    id: 'drv-maria',
    name: 'Maria V.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    status: 'offline',
    vehicleType: 'Honda Civic 2026 Hybrid (Sedan)',
    licensePlate: 'FL-ONRT2',
    isNemtCertified: true,
    rating: 4.85,
    todayEarnings: 84.00,
    todayTrips: 4,
  },
  {
    id: 'drv-marcus',
    name: 'Marcus K.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    status: 'online',
    vehicleType: 'Toyota Camry 2026 Hybrid (Sedan)',
    licensePlate: 'FL-ONRT3',
    isNemtCertified: true,
    rating: 5.0,
    todayEarnings: 195.00,
    todayTrips: 8,
  }
];

export const INITIAL_SENIORS: SeniorProfile[] = [
  {
    id: 'snr-1',
    name: 'Mary Jenkins',
    age: 79,
    condition: 'Uses a folding walker, moderately hard of hearing',
    notes: 'Requires assistance stepping over doorsills. Always pick up prescriptions at the counter, not drive-thru.',
    caregiverName: 'Sarah Jenkins (Daughter)',
    caregiverPhone: '727-555-0143',
    address: '12410 Hudson Ave, Hudson, FL 34669',
    preferredService: 'Prescription Delivery',
    profileType: 'caregiver',
    courierItemType: 'Rx Medication'
  },
  {
    id: 'snr-2',
    name: 'Richard "Richie" Miller',
    age: 83,
    condition: 'Uses folding walker, mild cognitive impairment',
    notes: 'Requires door-to-door escort assistance. Confirms caregiver is home on drop-off. (Standard Sedan comfortable)',
    caregiverName: 'David Miller (Son)',
    caregiverPhone: '727-555-9281',
    address: '14105 Beach Blvd, Hudson, FL 34667',
    preferredService: 'Safe Ride',
    profileType: 'for myself',
    courierItemType: ''
  },
  {
    id: 'snr-3',
    name: 'Eleanor Vance',
    age: 88,
    condition: 'Severe arthritis, visually impaired',
    notes: 'Requires companion carrier support. Will need bags brought directly into the kitchen and items sorted.',
    caregiverName: 'Robert Vance (Husband)',
    caregiverPhone: '727-555-4819',
    address: '15830 Windward Dr, Hudson, FL 34667',
    preferredService: 'Grocery Errand',
    profileType: 'caregiver',
    courierItemType: 'Groceries'
  },
  {
    id: 'snr-4',
    name: 'James Carter',
    age: 72,
    condition: 'Post-op cardiac recovery, no lifting',
    notes: 'Vigorous, but cannot lift items over 5lbs. Friendly, loves chatting about his service in the Coast Guard.',
    caregiverName: 'Emily Carter (Wife)',
    caregiverPhone: '727-555-7733',
    address: '9420 Old Dixie Hwy, Hudson, FL 34669',
    preferredService: 'Safe Ride',
    profileType: 'courier',
    courierItemType: 'Documents'
  }
];

export const INITIAL_CONTRACTS: B2BContract[] = [
  {
    id: 'con-1',
    partnerName: 'Hudson Community Pharmacy',
    type: 'B2B Prescription Delivery Agreement',
    monthlyVolume: 120,
    ratePerTrip: 11.50,
    outstandingInvoice: 1380.00,
  },
  {
    id: 'con-2',
    partnerName: 'Bayfront Health Hudson Clinic',
    type: 'Patient Discharge Transport Service',
    monthlyVolume: 45,
    ratePerTrip: 24.00,
    outstandingInvoice: 1080.00,
  },
  {
    id: 'con-3',
    partnerName: 'Nature Coast Senior Living',
    type: 'Exclusive Weekly Grocery Outings',
    monthlyVolume: 60,
    ratePerTrip: 15.00,
    outstandingInvoice: 900.00,
  }
];

export const MOCK_LOCATIONS = {
  pickups: [
    { label: 'My Current Location (Hudson Home)', address: '12410 Hudson Ave, Hudson, FL 34669' },
    { label: 'CVS Pharmacy Hudson', address: '13839 US-19, Hudson, FL 34667' },
    { label: 'Walgreens Pharmacy New Port Richey', address: '9220 Little Rd, New Port Richey, FL 34654' },
    { label: 'Bayfront Health Medical Group', address: '14100 Fivay Rd, Hudson, FL 34667' },
    { label: 'Publix Super Market at Hudson Beach', address: '14851 US-19, Hudson, FL 34667' }
  ],
  dropoffs: [
    { label: 'My Current Location (Hudson Home)', address: '12410 Hudson Ave, Hudson, FL 34669' },
    { label: 'Bayfront Health Hospital', address: '14000 Fivay Rd, Hudson, FL 34667' },
    { label: 'Hudson Senior Community Center', address: '14205 Hicks Rd, Hudson, FL 34669' },
    { label: 'Dr. Sarah Miller (Cardiologist)', address: '14151 Medical Dr, Hudson, FL 34667' },
    { label: 'Publix Pharmacy Hudson', address: '14851 US-19, Hudson, FL 34667' }
  ]
};

export const INITIAL_TRIPS: TripRequest[] = [
  {
    id: 'trip-hist-1',
    serviceType: 'ride',
    customerName: 'Mary Jenkins',
    customerPhone: '727-555-4482',
    fromAddress: '12410 Hudson Ave, Hudson, FL',
    toAddress: 'Hudson Senior Community Center',
    estimatedMiles: 4.2,
    baseRate: 8.00,
    mileageRate: 1.50,
    addOnFee: 5.00,
    totalFare: 19.30,
    status: 'completed',
    driverId: 'drv-scott',
    createdAt: '2026-06-27T14:30:00-07:00',
    caregiver: {
      enabled: true,
      patientName: 'Mary Jenkins',
      caregiverPhone: '727-555-1234',
      relationship: 'Daughter',
      specialNotes: 'Needs help getting into sedan.'
    },
    careChecklist: {
      helpToDoor: true,
      carryInside: false,
      wellnessCheck: true,
      companionSeat: false
    },
    proofPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120',
    signature: 'Mary Jenkins',
    notes: 'Accompanied senior from door to sedan.'
  },
  {
    id: 'trip-hist-2',
    serviceType: 'delivery',
    customerName: 'Dorothy Gable',
    customerPhone: '727-555-2394',
    fromAddress: 'CVS Pharmacy Hudson Store #24',
    toAddress: '9420 Old Dixie Hwy, Hudson, FL',
    estimatedMiles: 3.5,
    baseRate: 12.00,
    mileageRate: 1.50,
    addOnFee: 2.00,
    totalFare: 19.25,
    status: 'completed',
    driverId: 'drv-scott',
    createdAt: '2026-06-27T16:15:00-07:00',
    caregiver: {
      enabled: false,
      patientName: 'Dorothy Gable',
      caregiverPhone: '',
      relationship: '',
      specialNotes: 'Leave medications on the kitchen counter.'
    },
    careChecklist: {
      helpToDoor: true,
      carryInside: true,
      wellnessCheck: true,
      companionSeat: false
    },
    proofPhoto: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=120',
    signature: 'Dorothy Gable',
    notes: 'Prescription delivered and double-checked countertop safety.'
  },
  {
    id: 'trip-hist-3',
    serviceType: 'grocery',
    customerName: 'Arthur Vance',
    customerPhone: '727-555-8822',
    fromAddress: 'Publix Super Market at Hudson Beach',
    toAddress: '14105 Beach Blvd, Hudson, FL',
    estimatedMiles: 2.8,
    baseRate: 15.00,
    mileageRate: 1.50,
    addOnFee: 3.00,
    totalFare: 22.20,
    status: 'completed',
    driverId: 'drv-maria',
    createdAt: '2026-06-27T11:00:00-07:00',
    caregiver: {
      enabled: true,
      patientName: 'Arthur Vance',
      caregiverPhone: '727-555-9281',
      relationship: 'Son',
      specialNotes: 'Folds walker and fits it into trunk.'
    },
    careChecklist: {
      helpToDoor: true,
      carryInside: true,
      wellnessCheck: true,
      companionSeat: false
    },
    proofPhoto: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=120',
    signature: 'Arthur Vance',
    notes: 'Assisted senior inside kitchen and put groceries away.'
  }
];

