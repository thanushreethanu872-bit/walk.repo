import { getFirestore } from "firebase-admin/firestore";
import { IncidentPayload } from "../types";
import { INCIDENT_COLLECTION } from "../config";

export const persistIncident = async (payload: IncidentPayload) => {
  const db = getFirestore();
  await db.collection(INCIDENT_COLLECTION).add({
    ...payload,
    createdAt: new Date().toISOString(),
  });
};

