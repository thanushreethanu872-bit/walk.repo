export type LatLng = {
  latitude: number;
  longitude: number;
};

export type RouteSegment = {
  id: string;
  coordinates: LatLng[];
  riskLevel: "safe" | "caution" | "unsafe";
};

export type SafeRoutePayload = {
  origin: LatLng;
  destination: LatLng;
  segments: RouteSegment[];
  etaMinutes: number;
  distanceKm: number;
};

export type IncidentCategory =
  | "suspicious_activity"
  | "medical"
  | "harassment"
  | "roadblock"
  | "other";

export type IncidentReport = {
  id?: string;
  category: IncidentCategory;
  description?: string;
  location: LatLng;
  mediaUri?: string;
  createdAt?: string;
};


