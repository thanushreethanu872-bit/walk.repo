import { LatLng, RouteSegment, SafeRouteResponse } from "../types";
import { fetchTomTomRoutes } from "./tomtom";
import { buildSegmentsFromPoints } from "./safetyScoring";

export const calculateSafeRoute = async (
  origin: LatLng,
  destination: LatLng
): Promise<SafeRouteResponse> => {
  const routes = await fetchTomTomRoutes(origin, destination);
  if (!routes.length) {
    throw new Error("No routes returned by TomTom");
  }

  const scoredRoutes = routes.map((route, idx) => {
    const firstLeg = route.legs[0];
    const segments = buildSegmentsFromPoints(
      `route-${idx}`,
      firstLeg.points.map((p) => ({ latitude: p.latitude, longitude: p.longitude })),
      route.summary.lengthInMeters,
      route.summary.travelTimeInSeconds
    );
    const aggregateScore =
      segments.reduce((sum, segment) => sum + segment.score, 0) / segments.length;
    return {
      route,
      segments,
      aggregateScore,
    };
  });

  // Highest score considered safest
  const bestRoute = scoredRoutes.sort((a, b) => b.aggregateScore - a.aggregateScore)[0];
  const etaMinutes = bestRoute.route.summary.travelTimeInSeconds / 60;
  const distanceKm = bestRoute.route.summary.lengthInMeters / 1000;

  return {
    origin,
    destination,
    segments: bestRoute.segments as RouteSegment[],
    etaMinutes,
    distanceKm,
  };
};

