import axios from "axios";

export function successResponse(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function errorResponse(message: string) {
  return {
    content: [
      {
        type: "text" as const,
        text: message,
      },
    ],
    isError: true,
  };
}

export function handleApiError(error: unknown) {
  if (axios.isAxiosError(error)) {
    return errorResponse(
      `API hatası: ${error.response?.status || ""} ${error.message}`.trim()
    );
  }

  const message =
    error instanceof Error ? error.message : "Bilinmeyen bir hata oluştu.";

  return errorResponse(`Sunucu hatası: ${message}`);
}