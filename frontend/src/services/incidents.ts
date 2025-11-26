import axios from "axios";
import { API_BASE_URL } from "../constants/config";
import { IncidentReport } from "../types/route";

export const submitIncident = async (payload: IncidentReport) => {
  const response = await axios.post(`${API_BASE_URL}/incidents`, payload);
  return response.data;
};


