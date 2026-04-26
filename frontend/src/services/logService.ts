export interface LogItem {
  _id?: string;
  level: string;
  message: string;
  resourceId: string;
  timestamp: string;
  traceId: string;
  spanId: string;
  commit: string;
  metadata?: {
    parentResourceId?: string;
    [key: string]: unknown;
  };
}

export interface SearchLogsRequest {
  level?: string;
  message?: string;
  resourceId?: string;
  traceId?: string;
  spanId?: string;
  commit?: string;
  parentResourceId?: string;
  startTime?: string;
  endTime?: string;
  page: number;
  limit: number;
}

export interface SearchLogsResponse {
  success: boolean;
  data: LogItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

const appendIfPresent = (params: URLSearchParams, key: string, value: unknown): void => {
  if (typeof value === "string" && value.trim().length > 0) {
    params.append(key, value.trim());
    return;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    params.append(key, String(value));
  }

  if (typeof value === "boolean") {
    params.append(key, String(value));
  }
};

export const searchLogs = async (request: SearchLogsRequest): Promise<SearchLogsResponse> => {
  const params = new URLSearchParams();

  appendIfPresent(params, "level", request.level);
  appendIfPresent(params, "message", request.message);
  appendIfPresent(params, "resourceId", request.resourceId);
  appendIfPresent(params, "traceId", request.traceId);
  appendIfPresent(params, "spanId", request.spanId);
  appendIfPresent(params, "commit", request.commit);
  appendIfPresent(params, "parentResourceId", request.parentResourceId);
  appendIfPresent(params, "startTime", request.startTime);
  appendIfPresent(params, "endTime", request.endTime);
  appendIfPresent(params, "page", request.page);
  appendIfPresent(params, "limit", request.limit);

  const response = await fetch(`${API_BASE_URL}/search?${params.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "x-role": import.meta.env.VITE_SEARCH_ROLE ?? "user"
    }
  });

  if (!response.ok) {
    let message = "Search request failed.";

    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) {
        message = payload.message;
      }
    } catch {
      // Keep fallback message when response body is not JSON.
    }

    throw new Error(message);
  }

  return (await response.json()) as SearchLogsResponse;
};
