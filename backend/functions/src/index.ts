import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { routeRequestSchema, incidentSchema } from "./types";
import { calculateSafeRoute } from "./services/routing";
import { persistIncident } from "./services/incidents";
import { pushAlertToContacts } from "./services/alerts";

admin.initializeApp();

export const safeRoute = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).send("Method Not Allowed");
    return;
  }
  try {
    const payload = routeRequestSchema.parse(req.body);
    const route = await calculateSafeRoute(payload.origin, payload.destination);
    res.json(route);
  } catch (error) {
    console.error("safeRoute error", error);
    res.status(400).json({ message: (error as Error).message });
  }
});

export const reportIncident = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).send("Method Not Allowed");
    return;
  }
  try {
    const payload = incidentSchema.parse(req.body);
    await persistIncident(payload);
    await pushAlertToContacts({
      title: "New Incident",
      message: `${payload.category} reported`,
      severity: "warning",
      location: payload.location,
    });
    res.json({ status: "ok" });
  } catch (error) {
    console.error("reportIncident error", error);
    res.status(400).json({ message: (error as Error).message });
  }
});

export const liveSharePing = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).send("Method Not Allowed");
    return;
  }
  const { latitude, longitude } = req.body ?? {};
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    res.status(400).json({ message: "Invalid payload" });
    return;
  }
  await pushAlertToContacts({
    title: "Live Location Update",
    message: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
    severity: "info",
    location: { latitude, longitude },
  });
  res.json({ status: "ok" });
});

