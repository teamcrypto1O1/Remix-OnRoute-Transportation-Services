import { ServiceType, CaregiverInfo, CareChecklist, TripRequest } from '../types';

export class Onboard {
  public baseRates: Record<ServiceType, number>;
  public perMileRate: number;
  public addOnPrices: {
    helpToDoor: number;
    carryInside: number;
    wellnessCheck: number;
    companionSeat: number;
  };

  constructor() {
    this.baseRates = {
      ride: 5.00,
      delivery: 12.00,
      grocery: 15.00,
    };
    this.perMileRate = 1.50;
    this.addOnPrices = {
      helpToDoor: 2.00,
      carryInside: 3.00,
      wellnessCheck: 5.00,
      companionSeat: 0.00, // free with ride
    };
  }

  /**
   * Calculates the estimated breakdown and total for a trip
   */
  public calculate(
    serviceType: ServiceType,
    miles: number,
    checklist: CareChecklist
  ) {
    const baseRate = this.baseRates[serviceType] || 5.00;
    const mileageFee = miles * this.perMileRate;

    let addOnFee = 0;
    if (checklist.helpToDoor) addOnFee += this.addOnPrices.helpToDoor;
    if (checklist.carryInside) addOnFee += this.addOnPrices.carryInside;
    if (checklist.wellnessCheck) addOnFee += this.addOnPrices.wellnessCheck;

    const totalFare = baseRate + mileageFee + addOnFee;

    return {
      baseRate,
      mileageFee,
      addOnFee,
      totalFare: Number(totalFare.toFixed(2)),
    };
  }

  /**
   * Instantiates a new structured TripRequest
   */
   public createTrip(params: {
    fromAddress: string;
    toAddress: string;
    serviceType: ServiceType;
    estimatedMiles: number;
    caregiver: CaregiverInfo;
    careChecklist: CareChecklist;
    customerName: string;
    customerPhone: string;
    notes?: string;
    customBaseRate?: number;
    customAddOnFee?: number;
    customTotalFare?: number;
  }): TripRequest {
    const calculated = this.calculate(
      params.serviceType,
      params.estimatedMiles,
      params.careChecklist
    );

    const baseRate = params.customBaseRate !== undefined ? params.customBaseRate : calculated.baseRate;
    const addOnFee = params.customAddOnFee !== undefined ? params.customAddOnFee : calculated.addOnFee;
    const totalFare = params.customTotalFare !== undefined ? params.customTotalFare : calculated.totalFare;

    return {
      id: `OR-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceType: params.serviceType,
      caregiver: params.caregiver,
      careChecklist: params.careChecklist,
      fromAddress: params.fromAddress,
      toAddress: params.toAddress,
      estimatedMiles: params.estimatedMiles,
      baseRate,
      mileageRate: this.perMileRate,
      addOnFee,
      totalFare,
      status: 'requested',
      driverId: null,
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      proofPhoto: null,
      signature: null,
      notes: params.notes || '',
    };
  }
}
