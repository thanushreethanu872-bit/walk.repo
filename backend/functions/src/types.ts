import { z } from "zod";

export const latLngSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type LatLng = z.infer<typeof latLngSchema>;

export const routeRequestSchema = z.object({
  origin: latLngSchema,
  destination: latLngSchema,
});

export type RouteRequestPayload = z.infer<typeof routeRequestSchema>;

export const incidentSchema = z.object({
  category: z.enum([
    "suspicious_activity",
    "medical",
    "harassment",
    "roadblock",
    "other",
  ]),
  description: z.string().max(500).optional(),
  location: latLngSchema,
});

export type IncidentPayload = z.infer<typeof incidentSchema>;

export type RouteSegment = {
  id: string;
  coordinates: LatLng[];
  distanceMeters: number;
  durationSeconds: number;
  score: number;
  riskLevel: "safe" | "caution" | "unsafe";
};

export type SafeRouteResponse = {
  origin: LatLng;
  destination: LatLng;
  segments: RouteSegment[];
  etaMinutes: number;
  distanceKm: number;
};

