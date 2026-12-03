import type { Application, ApplicationInput } from "./types";

export class ApiError extends Error {
  fields: Record<string, string[]>;
  constructor(message: string, fields: Record<string, string[]> = {}) {
    super(message);
    this.fields = fields;
  }
}
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Check that the backend is running, then try again.",
    );
  }
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(
      error.message || "Something went wrong. Please try again.",
      error.errors,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
export const api = {
  list: async () =>
    (await request<{ data: Application[] }>("/applications")).data,
  save: async (input: ApplicationInput, id?: number) =>
    (
      await request<{ data: Application }>(
        `/applications${id ? `/${id}` : ""}`,
        { method: id ? "PUT" : "POST", body: JSON.stringify(input) },
      )
    ).data,
  remove: (id: number) =>
    request<void>(`/applications/${id}`, { method: "DELETE" }),
};
