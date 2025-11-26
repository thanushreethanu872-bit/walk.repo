import axios from "axios";
import { TOMTOM_API_KEY } from "../config";
import { LatLng } from "../types";

type TomTomSection = {
  id: string;
  lengthInMeters: number;
  travelTimeInSeconds: number;
  polyline: string;
};

type TomTomRoute = {
  summary: { lengthInMeters: number; travelTimeInSeconds: number };
  legs: Array<{
    points: Array<{ latitude: number; longitude: number }>;
    lengthInMeters: number;
    travelTimeInSeconds: number;
  }>;
  sections?: TomTomSection[];
};

type TomTomResponse = {
  routes: TomTomRoute[];
};

export const fetchTomTomRoutes = async (origin: LatLng, destination: LatLng) => {
  const originStr = `${origin.latitude},${origin.longitude}`;
  const destinationStr = `${destination.latitude},${destination.longitude}`;
  const url = `https://api.tomtom.com/routing/1/calculateRoute/${originStr}:${destinationStr}/json`;
  const params = {
    key: TOMTOM_API_KEY,
    alternatives: 2,
    computeBestOrder: true,
    sectionType: "traffic",
    travelMode: "pedestrian",
  };

  const { data } = await axios.get<TomTomResponse>(url, { params });
  return data.routes;
};

