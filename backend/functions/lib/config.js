"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INCIDENT_COLLECTION = exports.TRUSTED_CONTACT_WEBHOOK = exports.TOMTOM_API_KEY = void 0;
exports.TOMTOM_API_KEY = process.env.TOMTOM_API_KEY ?? "";
exports.TRUSTED_CONTACT_WEBHOOK = process.env.TRUSTED_CONTACT_WEBHOOK ?? "";
exports.INCIDENT_COLLECTION = "incidents";
if (!exports.TOMTOM_API_KEY) {
    console.warn("TOMTOM_API_KEY is not set. Routing will fail without it.");
}
if (!exports.TRUSTED_CONTACT_WEBHOOK) {
    console.warn("TRUSTED_CONTACT_WEBHOOK is not set. Trusted contact pings will be disabled.");
}
