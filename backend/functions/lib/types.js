"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.incidentSchema = exports.routeRequestSchema = exports.latLngSchema = void 0;
const zod_1 = require("zod");
exports.latLngSchema = zod_1.z.object({
    latitude: zod_1.z.number().min(-90).max(90),
    longitude: zod_1.z.number().min(-180).max(180),
});
exports.routeRequestSchema = zod_1.z.object({
    origin: exports.latLngSchema,
    destination: exports.latLngSchema,
});
exports.incidentSchema = zod_1.z.object({
    category: zod_1.z.enum([
        "suspicious_activity",
        "medical",
        "harassment",
        "roadblock",
        "other",
    ]),
    description: zod_1.z.string().max(500).optional(),
    location: exports.latLngSchema,
});
