export const TOMTOM_API_KEY = process.env.TOMTOM_API_KEY ?? "";
export const TRUSTED_CONTACT_WEBHOOK =
  process.env.TRUSTED_CONTACT_WEBHOOK ?? "";
export const INCIDENT_COLLECTION = "incidents";

if (!TOMTOM_API_KEY) {
  console.warn("TOMTOM_API_KEY is not set. Routing will fail without it.");
}

if (!TRUSTED_CONTACT_WEBHOOK) {
  console.warn(
    "TRUSTED_CONTACT_WEBHOOK is not set. Trusted contact pings will be disabled."
  );
}

