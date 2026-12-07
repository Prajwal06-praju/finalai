import transportData from '@/data/transport.json';

/**
 * Round fare to nearest 10 rupees with a minimum of Rs. 20 (per Section 5.2.4 of report)
 */
export function roundFare(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return 20;
  return Math.max(20, Math.round(amount / 10) * 10);
}

export function formatDurationHours(hours) {
  if (!Number.isFinite(hours) || hours <= 0) return 'N/A';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

export function getTransportOptions(distanceKm) {
  const dist = Math.max(1, Number(distanceKm) || 0);

  const intercity = transportData.intercityOptions.map((opt) => {
    const minFare = roundFare(dist * opt.minRatePerKm);
    const maxFare = roundFare(dist * opt.maxRatePerKm);
    const avgRate = (opt.minRatePerKm + opt.maxRatePerKm) / 2;
    const avgFare = roundFare(dist * avgRate);
    const estHours = dist / opt.avgSpeedKmph;

    return {
      ...opt,
      oneWayMinFare: minFare,
      oneWayMaxFare: maxFare,
      oneWayAvgFare: avgFare,
      roundTripAvgFare: avgFare * 2,
      estimatedTime: formatDurationHours(estHours),
      isEstimate: true,
    };
  });

  const localRides = transportData.localRides.map((ride) => {
    const avgRate = (ride.minRatePerKm + ride.maxRatePerKm) / 2;
    const sample5KmMin = roundFare(5 * ride.minRatePerKm);
    const sample5KmMax = roundFare(5 * ride.maxRatePerKm);

    return {
      ...ride,
      avgRatePerKm: avgRate,
      sample5KmText: `₹${sample5KmMin} – ₹${sample5KmMax} (est. 5 km)`,
      isEstimate: true,
    };
  });

  const rentals = transportData.rentals.map((r) => ({
    ...r,
    isEstimate: true,
  }));

  return {
    distanceKm: Math.round(dist * 10) / 10,
    intercity,
    localRides,
    rentals,
  };
}
