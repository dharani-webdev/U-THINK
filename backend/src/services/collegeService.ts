import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = "https://api.collegedb.in/v1/colleges";

export const fetchCollegesFromAPI = async (query: string, state?: string, type?: string, stream?: string) => {
  const apiKey = process.env.COLLEGEDB_API_KEY;

  if (!apiKey) {
    throw new Error("COLLEGEDB_API_KEY is missing. Add it to backend/.env");
  }

  const params: Record<string, string> = {};

  if (query) params.q = query;
  if (state && state !== "All States") params.state = state;
  if (type && type !== "All Types") params.type = type;
  if (stream && stream !== "All Streams") params.stream = stream;

  if (!params.q && !params.state && !params.type && !params.stream) {
    params.q = "IIT";
  }

  const response = await axios.get(`${BASE_URL}/search`, {
    params,
    headers: {
      "X-API-Key": apiKey,
      Authorization: "Bearer " + apiKey,
      Accept: "application/json",
    },
  });

  return response.data;
};
