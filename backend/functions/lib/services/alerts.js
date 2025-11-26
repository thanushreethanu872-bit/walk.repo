"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pushAlertToContacts = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
const pushAlertToContacts = async (payload) => {
    if (!config_1.TRUSTED_CONTACT_WEBHOOK) {
        console.warn("Trusted contact webhook missing");
        return;
    }
    await axios_1.default.post(config_1.TRUSTED_CONTACT_WEBHOOK, payload);
};
exports.pushAlertToContacts = pushAlertToContacts;
