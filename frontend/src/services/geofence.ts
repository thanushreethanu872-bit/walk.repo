import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { LatLng } from "../types/route";
import * as Notifications from "expo-notifications";

const GEOFENCE_TASK = "geofence-alert-task";

type Geofence = {
  id: string;
  center: LatLng;
  radius: number;
  message: string;
  severity: "info" | "warning" | "danger";
};

TaskManager.defineTask(GEOFENCE_TASK, ({ data, error }) => {
  if (error) {
    console.error("Geofence task error", error);
    return;
  }

  const event = data as Location.LocationRegionState | undefined;
  if (!event?.region?.identifier) return;

  Notifications.scheduleNotificationAsync({
    content: {
      title: "Safety Alert",
      body: event.state === "inside"
        ? `Approaching ${event.region.identifier}`
        : `Leaving ${event.region.identifier}`,
    },
    trigger: null,
  });
});

export const registerGeofences = async (geofences: Geofence[]) => {
  if (!geofences.length) return;
  await Location.startGeofencingAsync(
    GEOFENCE_TASK,
    geofences.map((item) => ({
      identifier: item.id,
      latitude: item.center.latitude,
      longitude: item.center.longitude,
      radius: item.radius,
      notifyOnEnter: true,
      notifyOnExit: true,
    }))
  );
};

export const clearGeofences = async () => {
  await Location.stopGeofencingAsync(GEOFENCE_TASK);
};


