import { apiClient } from "../api/client.js";
import { errorResponse, successResponse } from "../utils/mcpResponses.js";

export async function handleCheckUserStatus(args: Record<string, unknown>) {
  const userId = args.userId;

  if (!userId || typeof userId !== "string") {
    return errorResponse("Geçersiz userId. userId string olmalıdır.");
  }

  const response = await apiClient.get(`/user/${encodeURIComponent(userId)}`, {
    params: {
      startTime: 1,
      endTime: Date.now(),
      page: 0,
      size: 10,
    },
  });

  return successResponse(response.data);
}