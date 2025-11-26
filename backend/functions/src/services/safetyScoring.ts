import { LatLng, RouteSegment } from "../types";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const riskBuckets: Array<{ min: number; max: number; label: RouteSegment["riskLevel"] }> = [
  { min: 0.8, max: 1, label: "safe" },
  { min: 0.5, max: 0.79, label: "caution" },
  { min: 0, max: 0.49, label: "unsafe" },
];

export const scoreSegment = (segment: RouteSegment): RouteSegment => {
  const normalized = clamp(segment.score, 0, 1);
  const bucket =
    riskBuckets.find((range) => normalized >= range.min && normalized <= range.max) ??
    riskBuckets[riskBuckets.length - 1];
  return {
    ...segment,
    riskLevel: bucket.label,
  };
};

export const buildSegmentsFromPoints = (
  idPrefix: string,
  points: LatLng[],
  totalDistance: number,
  totalDuration: number
): RouteSegment[] => {
  if (points.length < 2) return [];
  const segments: RouteSegment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const segmentPoints = [points[i], points[i + 1]];
    const segmentDistance = totalDistance / points.length;
    const segmentDuration = totalDuration / points.length;
    const baseScore = Math.random() * 0.5 + 0.5; // placeholder for SSE output
    segments.push(
      scoreSegment({
        id: `${idPrefix}-${i}`,
        coordinates: segmentPoints,
        distanceMeters: segmentDistance,
        durationSeconds: segmentDuration,
        score: baseScore,
        riskLevel: "safe",
      })
    );
  }
  return segments;
};

