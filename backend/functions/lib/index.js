"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.liveSharePing = exports.reportIncident = exports.safeRoute = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const types_1 = require("./types");
const routing_1 = require("./services/routing");
const incidents_1 = require("./services/incidents");
const alerts_1 = require("./services/alerts");
admin.initializeApp();
exports.safeRoute = functions.https.onRequest(async (req, res) => {
    if (req.method !== "POST") {
        res.status(405).send("Method Not Allowed");
        return;
    }
    try {
        const payload = types_1.routeRequestSchema.parse(req.body);
        const route = await (0, routing_1.calculateSafeRoute)(payload.origin, payload.destination);
        res.json(route);
    }
    catch (error) {
        console.error("safeRoute error", error);
        res.status(400).json({ message: error.message });
    }
});
exports.reportIncident = functions.https.onRequest(async (req, res) => {
    if (req.method !== "POST") {
        res.status(405).send("Method Not Allowed");
        return;
    }
    try {
        const payload = types_1.incidentSchema.parse(req.body);
        await (0, incidents_1.persistIncident)(payload);
        await (0, alerts_1.pushAlertToContacts)({
            title: "New Incident",
            message: `${payload.category} reported`,
            severity: "warning",
            location: payload.location,
        });
        res.json({ status: "ok" });
    }
    catch (error) {
        console.error("reportIncident error", error);
        res.status(400).json({ message: error.message });
    }
});
exports.liveSharePing = functions.https.onRequest(async (req, res) => {
    if (req.method !== "POST") {
        res.status(405).send("Method Not Allowed");
        return;
    }
    const { latitude, longitude } = req.body ?? {};
    if (typeof latitude !== "number" || typeof longitude !== "number") {
        res.status(400).json({ message: "Invalid payload" });
        return;
    }
    await (0, alerts_1.pushAlertToContacts)({
        title: "Live Location Update",
        message: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
        severity: "info",
        location: { latitude, longitude },
    });
    res.json({ status: "ok" });
});
