import axios from "axios";
import { TRUSTED_CONTACT_WEBHOOK } from "../config";
import { LatLng } from "../types";

type AlertPayload = {
  title: string;
  message: string;
  severity: "info" | "warning" | "danger";
  location?: LatLng;
};

export const pushAlertToContacts = async (payload: AlertPayload) => {
  if (!TRUSTED_CONTACT_WEBHOOK) {
    console.warn("Trusted contact webhook missing");
    return;
  }
  await axios.post(TRUSTED_CONTACT_WEBHOOK, payload);
};

