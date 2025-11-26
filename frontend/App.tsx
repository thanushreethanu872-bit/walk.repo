import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Location from "expo-location";
import SafeRouteMap from "./src/components/SafeRouteMap";
import DestinationPicker from "./src/components/DestinationPicker";
import IncidentSheet from "./src/components/IncidentSheet";
import LiveShareToggle from "./src/components/LiveShareToggle";
import AlertsBanner from "./src/components/AlertsBanner";
import { LatLng } from "./src/types/route";
import { useSafeRoute } from "./src/hooks/useSafeRoute";
import { registerGeofences, clearGeofences } from "./src/services/geofence";
import { useLiveLocationShare } from "./src/hooks/useLiveLocationShare";

export default function App() {
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [destination, setDestination] = useState<LatLng | null>(null);
  const [destinationLabel, setDestinationLabel] = useState<string>("");
  const [incidentSheetVisible, setIncidentSheetVisible] = useState(false);
  const [alerts, setAlerts] = useState<
    { id: string; title: string; message: string; severity: "info" | "warning" | "danger" }[]
  >([]);

  const { segments, isLoading, etaMinutes, distanceKm, error } = useSafeRoute({
    origin: userLocation,
    destination,
  });

  const {
    isActive: liveShareEnabled,
    start: startLiveShare,
    stop: stopLiveShare,
    error: liveShareError,
  } = useLiveLocationShare();

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== Location.PermissionStatus.GRANTED) {
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 2000,
          distanceInterval: 5,
        },
        (update) => {
          setUserLocation({
            latitude: update.coords.latitude,
            longitude: update.coords.longitude,
          });
        }
      );
    })();
  }, []);

  useEffect(() => {
    if (!segments.length) return;
    const geofences = segments.map((segment) => ({
      id: segment.id,
      center: segment.coordinates[Math.floor(segment.coordinates.length / 2)],
      radius: segment.riskLevel === "unsafe" ? 120 : 80,
      message:
        segment.riskLevel === "unsafe"
          ? "Unsafe zone ahead"
          : segment.riskLevel === "caution"
          ? "Exercise caution"
          : "Safe road",
      severity:
        segment.riskLevel === "unsafe"
          ? "danger"
          : segment.riskLevel === "caution"
          ? "warning"
          : "info",
    }));
    registerGeofences(geofences);
    setAlerts(
      geofences
        .filter((g) => g.severity !== "info")
        .map((g) => ({
          id: g.id,
          title: g.severity === "danger" ? "Unsafe Area" : "Caution Zone",
          message: g.message,
          severity: g.severity,
        }))
    );
    return () => {
      clearGeofences();
    };
  }, [segments]);

  const tripHeadline = useMemo(() => {
    if (!destinationLabel) return "Select your destination";
    if (etaMinutes && distanceKm) {
      return `${destinationLabel} • ${distanceKm.toFixed(1)} km • ${etaMinutes} min`;
    }
    return destinationLabel;
  }, [destinationLabel, etaMinutes, distanceKm]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.appName}>Guardian Path</Text>
          <Text style={styles.headline}>{tripHeadline}</Text>
        </View>
        <View style={styles.mapCard}>
          {userLocation ? (
            <SafeRouteMap
              userLocation={userLocation}
              destination={destination}
              segments={segments}
              onMapLongPress={(coordinate) => {
                setDestination(coordinate);
                setDestinationLabel("Pinned Destination");
              }}
            />
          ) : (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color="#1f6feb" />
              <Text style={styles.loaderLabel}>Fetching your location...</Text>
            </View>
          )}
          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
        <DestinationPicker
          onSelect={(coord, label) => {
            setDestination(coord);
            setDestinationLabel(label);
          }}
        />
        <AlertsBanner alerts={alerts} />
        <LiveShareToggle
          enabled={liveShareEnabled}
          error={liveShareError}
          onToggle={(value) => {
            if (value) startLiveShare();
            else stopLiveShare();
          }}
        />
        <View style={styles.actionsRow}>
          <View>
            <Text style={styles.metricLabel}>Route Status</Text>
            <Text style={styles.metricValue}>
              {isLoading ? "Fetching..." : segments.length ? "Locked In" : "Not started"}
            </Text>
          </View>
          <View>
            <Text style={styles.metricLabel}>Alerts</Text>
            <Text style={styles.metricValue}>{alerts.length}</Text>
          </View>
          <Text style={styles.reportLink} onPress={() => setIncidentSheetVisible(true)}>
            Report Incident
          </Text>
        </View>
      </View>
      <IncidentSheet
        visible={incidentSheetVisible}
        onClose={() => setIncidentSheetVisible(false)}
        userLocation={userLocation}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#020617",
  },
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  header: {
    gap: 4,
  },
  appName: {
    color: "white",
    fontSize: 20,
    fontWeight: "700",
  },
  headline: {
    color: "#94a3b8",
  },
  mapCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 24,
    padding: 8,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loaderLabel: {
    color: "#475467",
  },
  errorText: {
    color: "#f04438",
    textAlign: "center",
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
  },
  metricLabel: {
    fontSize: 12,
    color: "#475467",
  },
  metricValue: {
    fontWeight: "700",
    fontSize: 18,
  },
  reportLink: {
    color: "#d50000",
    fontWeight: "600",
  },
});


