import priceEstimates from '@/data/priceEstimates.json';
import { getTransportOptions } from './transportOptions';

/**
 * Clean numeric input so invalid or negative numbers become 0 (Section 5.2.5)
 */
export function cleanNumber(val, fallback = 0) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

export function getDefaultAssumptions(budgetLevel = 'Standard') {
  const level = ['Budget', 'Standard', 'Luxury'].includes(budgetLevel) ? budgetLevel : 'Standard';
  const stayBand = priceEstimates.stayBands[level];

  const defaultTransportId =
    level === 'Budget' ? 'train_sleeper' : level === 'Standard' ? 'bus_ordinary' : 'bus_ac';
  const defaultLocalRideId =
    level === 'Budget' ? 'bike_taxi' : level === 'Standard' ? 'auto' : 'cab';

  return {
    ownVehicleType: 'car', // 'car' | 'bike'
    carMileage: priceEstimates.vehicleDefaults.carMileageKmPerL,
    bikeMileage: priceEstimates.vehicleDefaults.bikeMileageKmPerL,
    fuelPrice: priceEstimates.vehicleDefaults.petrolPricePerL,
    tollPerKm: priceEstimates.vehicleDefaults.carTollPerKm,
    ownLocalKmPerDay: priceEstimates.localKmPerDay.ownVehicle,
    publicLocalKmPerDay: priceEstimates.localKmPerDay.publicTransport,
    roomPrice: stayBand.default,
    foodPerPersonPerDay: priceEstimates.foodPerPersonPerDay[level],
    ticketPerPersonPerDay: priceEstimates.entryTicketsPerPersonPerDay[level],
    miscPercent: priceEstimates.miscellaneousPercentage,
    transportOptionId: defaultTransportId,
    localRideId: defaultLocalRideId,
    rentScooter: false,
    scooterDailyRent: 500,
  };
}

/**
 * Exact budget calculation matching Tables 5.3, 5.4, and 5.5 of TripWise AI Project Report
 */
export function calculateTripBudget({
  distanceKm,
  days,
  travellers,
  budgetLevel = 'Standard',
  assumptions: customAssumptions = {},
}) {
  const safeDistance = Math.max(0, cleanNumber(distanceKm, 0));
  const safeDays = Math.max(1, Math.min(30, Math.round(cleanNumber(days, 1))));
  const safeTravellers = Math.max(1, Math.min(20, Math.round(cleanNumber(travellers, 1))));

  const defaults = getDefaultAssumptions(budgetLevel);
  const a = { ...defaults, ...customAssumptions };

  // Shared costs (Table 5.3)
  const nights = Math.max(0, safeDays - 1);
  const rooms = Math.max(1, Math.ceil(safeTravellers / 2));
  const stayCost = Math.round(rooms * nights * cleanNumber(a.roomPrice));
  const foodCost = Math.round(safeTravellers * safeDays * cleanNumber(a.foodPerPersonPerDay));
  const entryTicketCost = Math.round(safeTravellers * safeDays * cleanNumber(a.ticketPerPersonPerDay));
  const sharedTotal = stayCost + foodCost + entryTicketCost;

  // Own vehicle costs (Table 5.4)
  const isBike = a.ownVehicleType === 'bike';
  const seats = isBike
    ? priceEstimates.vehicleDefaults.bikeSeats
    : priceEstimates.vehicleDefaults.carSeats;
  const ownVehicles = Math.max(1, Math.ceil(safeTravellers / seats));
  const roundTripDistance = safeDistance * 2;
  const ownLocalKm = cleanNumber(a.ownLocalKmPerDay) * safeDays;
  const ownTotalKm = roundTripDistance + ownLocalKm;
  const mileage = Math.max(1, cleanNumber(isBike ? a.bikeMileage : a.carMileage, 15));
  const fuelPrice = cleanNumber(a.fuelPrice);
  const ownFuelCost = Math.round((ownTotalKm / mileage) * fuelPrice * ownVehicles);
  const tollRate = isBike ? 0 : cleanNumber(a.tollPerKm);
  const ownTollCost = Math.round(roundTripDistance * tollRate * ownVehicles);

  const ownSubtotal = ownFuelCost + ownTollCost + sharedTotal;
  const miscRate = cleanNumber(a.miscPercent) / 100;
  const ownMiscCost = Math.round(ownSubtotal * miscRate);
  const ownTotal = ownSubtotal + ownMiscCost;
  const ownPerPerson = Math.round(ownTotal / safeTravellers);

  // Public transport costs (Table 5.5)
  const transportInfo = getTransportOptions(safeDistance);
  const chosenTransport =
    transportInfo.intercity.find((t) => t.id === a.transportOptionId) ||
    transportInfo.intercity[0];
  const chosenLocalRide =
    transportInfo.localRides.find((r) => r.id === a.localRideId) ||
    transportInfo.localRides[0];

  const ticketCost = Math.round(chosenTransport.oneWayAvgFare * 2 * safeTravellers);
  const publicLocalKm = cleanNumber(a.publicLocalKmPerDay) * safeDays;

  let publicLocalCost = 0;
  let scootersCount = 0;
  if (a.rentScooter) {
    scootersCount = Math.max(1, Math.ceil(safeTravellers / 2));
    const scooterRent = scootersCount * safeDays * cleanNumber(a.scooterDailyRent, 500);
    const scooterFuel = Math.round(((publicLocalKm / 45) * fuelPrice) * scootersCount);
    publicLocalCost = Math.round(scooterRent + scooterFuel);
  } else {
    const rideVehicles = Math.max(1, Math.ceil(safeTravellers / chosenLocalRide.peoplePerRide));
    publicLocalCost = Math.round(rideVehicles * publicLocalKm * chosenLocalRide.avgRatePerKm);
  }

  const publicSubtotal = ticketCost + publicLocalCost + sharedTotal;
  const publicMiscCost = Math.round(publicSubtotal * miscRate);
  const publicTotal = publicSubtotal + publicMiscCost;
  const publicPerPerson = Math.round(publicTotal / safeTravellers);

  const difference = Math.abs(ownTotal - publicTotal);
  const cheaperMode = ownTotal < publicTotal ? 'own' : publicTotal < ownTotal ? 'public' : 'equal';

  return {
    meta: {
      distanceKm: safeDistance,
      roundTripDistance,
      days: safeDays,
      nights,
      travellers: safeTravellers,
      rooms,
      budgetLevel,
    },
    shared: {
      stayCost,
      foodCost,
      entryTicketCost,
      sharedTotal,
    },
    ownVehicle: {
      vehicleType: isBike ? 'Bike' : 'Car',
      vehicles: ownVehicles,
      totalKm: Math.round(ownTotalKm),
      fuelCost: ownFuelCost,
      tollCost: ownTollCost,
      stayCost,
      foodCost,
      entryTicketCost,
      miscCost: ownMiscCost,
      subtotal: ownSubtotal,
      total: ownTotal,
      perPerson: ownPerPerson,
    },
    publicTransport: {
      chosenOption: chosenTransport,
      chosenLocalRide,
      rentScooter: Boolean(a.rentScooter),
      scootersCount,
      ticketCost,
      localKm: Math.round(publicLocalKm),
      localCost: publicLocalCost,
      stayCost,
      foodCost,
      entryTicketCost,
      miscCost: publicMiscCost,
      subtotal: publicSubtotal,
      total: publicTotal,
      perPerson: publicPerPerson,
    },
    comparison: {
      cheaperMode,
      savings: difference,
    },
  };
}
