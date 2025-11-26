import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { API_BASE_URL, ROUTE_REFRESH_INTERVAL_MS } from "../constants/config";
import { LatLng, RouteSegment, SafeRoutePayload } from "../types/route";

type UseSafeRouteArgs = {
  origin: LatLng | null;
  destination: LatLng | null;
};

export const useSafeRoute = ({ origin, destination }: UseSafeRouteArgs) => {
  const [segments, setSegments] = useState<RouteSegment[]>([]);
  const [etaMinutes, setEtaMinutes] = useState<number | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refreshTimer = useRef<NodeJS.Timeout>();

  const fetchRoute = useCallback(async () => {
    if (!origin || !destination) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.post<SafeRoutePayload>(
        `${API_BASE_URL}/routes/safe`,
        { origin, destination }
      );

      setSegments(response.data.segments);
      setEtaMinutes(response.data.etaMinutes);
      setDistanceKm(response.data.distanceKm);
    } catch (err) {
      console.error("Failed to load safe route", err);
      setError("Unable to load safe route at the moment");
    } finally {
      setIsLoading(false);
    }
  }, [origin, destination]);

  useEffect(() => {
    if (!origin || !destination) {
      setSegments([]);
      setEtaMinutes(null);
      setDistanceKm(null);
      return;
    }

    fetchRoute();
    if (refreshTimer.current) clearInterval(refreshTimer.current);
    refreshTimer.current = setInterval(fetchRoute, ROUTE_REFRESH_INTERVAL_MS);

    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
    };
  }, [origin, destination, fetchRoute]);

  return {
    segments,
    etaMinutes,
    distanceKm,
    isLoading,
    error,
    refresh: fetchRoute,
  };
};


