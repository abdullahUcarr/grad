import { apiClient } from "../api/client.js";
import { errorResponse, successResponse } from "../utils/mcpResponses.js";

export async function handleGetRecentFrauds(args: Record<string, unknown>) {
  const startTime = args.startTime;
  const endTime = args.endTime;

  if (
    typeof startTime !== "number" ||
    typeof endTime !== "number" ||
    startTime >= endTime
  ) {
    return errorResponse(
      "Geçersiz zaman aralığı. startTime ve endTime number olmalı, startTime < endTime olmalıdır."
    );
  }

  const response = await apiClient.get("/frauds", {
    params: { startTime, endTime },
  });

  return successResponse(response.data);
}