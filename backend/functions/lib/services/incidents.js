"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.persistIncident = void 0;
const firestore_1 = require("firebase-admin/firestore");
const config_1 = require("../config");
const persistIncident = async (payload) => {
    const db = (0, firestore_1.getFirestore)();
    await db.collection(config_1.INCIDENT_COLLECTION).add({
        ...payload,
        createdAt: new Date().toISOString(),
    });
};
exports.persistIncident = persistIncident;
