"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSegmentsFromPoints = exports.scoreSegment = void 0;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const riskBuckets = [
    { min: 0.8, max: 1, label: "safe" },
    { min: 0.5, max: 0.79, label: "caution" },
    { min: 0, max: 0.49, label: "unsafe" },
];
const scoreSegment = (segment) => {
    const normalized = clamp(segment.score, 0, 1);
    const bucket = riskBuckets.find((range) => normalized >= range.min && normalized <= range.max) ??
        riskBuckets[riskBuckets.length - 1];
    return {
        ...segment,
        riskLevel: bucket.label,
    };
};
exports.scoreSegment = scoreSegment;
const buildSegmentsFromPoints = (idPrefix, points, totalDistance, totalDuration) => {
    if (points.length < 2)
        return [];
    const segments = [];
    for (let i = 0; i < points.length - 1; i++) {
        const segmentPoints = [points[i], points[i + 1]];
        const segmentDistance = totalDistance / points.length;
        const segmentDuration = totalDuration / points.length;
        const baseScore = Math.random() * 0.5 + 0.5; // placeholder for SSE output
        segments.push((0, exports.scoreSegment)({
            id: `${idPrefix}-${i}`,
            coordinates: segmentPoints,
            distanceMeters: segmentDistance,
            durationSeconds: segmentDuration,
            score: baseScore,
            riskLevel: "safe",
        }));
    }
    return segments;
};
exports.buildSegmentsFromPoints = buildSegmentsFromPoints;
