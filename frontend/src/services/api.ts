import axios, { AxiosError } from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const api = axios.create({
  baseURL: baseURL ?? "http://localhost:8000/api/v1",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

interface ValidationIssue {
  loc: (string | number)[];
  msg: string;
}

/** Convert any thrown value into a readable message for the UI. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<{ detail?: string | ValidationIssue[] }>;
    if (!err.response) return "Cannot reach the server. Is the backend running?";
    const detail = err.response.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((d) => `${d.loc.slice(1).join(".")}: ${d.msg}`).join("; ");
    }
    return `Request failed (${err.response.status})`;
  }
  return error instanceof Error ? error.message : "Something went wrong";
}
