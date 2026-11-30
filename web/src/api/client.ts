import type { ApiErrorBody, Health, Pair, Powertrain, Segment } from "./types";

const BASE = import.meta.env.VITE_API_BASE ?? "";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, body?.error.code ?? "HTTP_ERROR", body?.error.message ?? res.statusText);
  }
  return (await res.json()) as T;
}

export const api = {
  health: () => get<Health>("/health"),
  segments: () => get<Segment[]>("/api/v1/taxonomy/segments"),
  powertrains: () => get<Powertrain[]>("/api/v1/taxonomy/powertrains"),
  pairs: () => get<Pair[]>("/api/v1/taxonomy/pairs"),
};
