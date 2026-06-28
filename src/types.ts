export type ServiceType = 'ride' | 'delivery' | 'grocery';

export type TripStatus =
  | 'idle'
  | 'requested'
  | 'accepted'
  | 'enroute'
  | 'arrived_pickup'
  | 'started'
  | 'arrived_dest'
  | 'completed'
  | 'cancelled';

export interface CaregiverInfo {
  enabled: boolean;
  patientName: string;
  caregiverPhone: string;
  relationship: string;
  specialNotes: string;
}

export interface CareChecklist {
  helpToDoor: boolean;
  carryInside: boolean;
  wellnessCheck: boolean;
  companionSeat: boolean;
}

export interface TripRequest {
  id: string;
  serviceType: ServiceType;
  caregiver: CaregiverInfo;
  careChecklist: CareChecklist;
  fromAddress: string;
  toAddress: string;
  estimatedMiles: number;
  baseRate: number;
  mileageRate: number;
  addOnFee: number;
  totalFare: number;
  status: TripStatus;
  driverId: string | null;
  customerName: string;
  customerPhone: string;
  createdAt: string;
  proofPhoto: string | null;
  signature: string | null;
  notes: string;
}

export interface Driver {
  id: string;
  name: string;
  avatar: string;
  status: 'offline' | 'online' | 'busy' | 'paused';
  vehicleType: string;
  licensePlate: string;
  isNemtCertified: boolean;
  rating: number;
  todayEarnings: number;
  todayTrips: number;
}

export interface SeniorProfile {
  id: string;
  name: string;
  age: number;
  condition: string;
  notes: string;
  caregiverName: string;
  caregiverPhone: string;
  address: string;
  preferredService: string;
  profileType?: string;
  courierItemType?: string;
}

export interface B2BContract {
  id: string;
  partnerName: string;
  type: string;
  monthlyVolume: number;
  ratePerTrip: number;
  outstandingInvoice: number;
}
