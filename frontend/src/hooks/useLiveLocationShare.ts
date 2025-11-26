import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import {
  API_BASE_URL,
  LOCATION_SHARE_INTERVAL_MS,
} from "../constants/config";
import { LatLng } from "../types/route";

const LIVE_SHARE_TASK = "live-share-task";

TaskManager.defineTask(LIVE_SHARE_TASK, async ({ data, error }) => {
  if (error) {
    console.error("Live share task error", error);
    return;
  }
  const location = (data as Location.LocationUpdateEvent | undefined)
    ?.locations?.[0];
  if (!location) return;

  const payload: LatLng = {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };

  try {
    await axios.post(`${API_BASE_URL}/live-share/ping`, payload);
  } catch (err) {
    console.error("Failed to push live location", err);
  }
});

export const useLiveLocationShare = () => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout>();

  const start = useCallback(async () => {
    setError(null);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== Location.PermissionStatus.GRANTED) {
      setError("Location permission denied");
      return;
    }
    const bgStatus = await Location.requestBackgroundPermissionsAsync();
    if (bgStatus.status !== Location.PermissionStatus.GRANTED) {
      setError("Background location permission denied");
      return;
    }

    await Location.startLocationUpdatesAsync(LIVE_SHARE_TASK, {
      accuracy: Location.Accuracy.Highest,
      timeInterval: LOCATION_SHARE_INTERVAL_MS,
      showsBackgroundLocationIndicator: true,
      pausesUpdatesAutomatically: false,
    });

    setIsActive(true);
  }, []);

  const stop = useCallback(async () => {
    await Location.stopLocationUpdatesAsync(LIVE_SHARE_TASK);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsActive(false);
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { isActive, start, stop, error };
};


