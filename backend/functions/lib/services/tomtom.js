"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchTomTomRoutes = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
const fetchTomTomRoutes = async (origin, destination) => {
    const originStr = `${origin.latitude},${origin.longitude}`;
    const destinationStr = `${destination.latitude},${destination.longitude}`;
    const url = `https://api.tomtom.com/routing/1/calculateRoute/${originStr}:${destinationStr}/json`;
    const params = {
        key: config_1.TOMTOM_API_KEY,
        alternatives: 2,
        computeBestOrder: true,
        sectionType: "traffic",
        travelMode: "pedestrian",
    };
    const { data } = await axios_1.default.get(url, { params });
    return data.routes;
};
exports.fetchTomTomRoutes = fetchTomTomRoutes;
