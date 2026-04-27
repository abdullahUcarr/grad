export const tools = [
  {
    name: "check_user_status",
    description:
      "Belirli bir kullanıcının işlem geçmişi ve mevcut risk durumunu getirir. Kullanıcının fraud açısından durumunu incelemek için kullanılır.",
    inputSchema: {
      type: "object",
      properties: {
        userId: {
          type: "string",
          description: "İncelenecek kullanıcının ID'si (örnek: user_1)",
        },
      },
      required: ["userId"],
      additionalProperties: false,
    },
  },
  {
    name: "get_recent_frauds",
    description:
      "Belirli bir zaman aralığında tespit edilen şüpheli işlemleri getirir.",
    inputSchema: {
      type: "object",
      properties: {
        startTime: {
          type: "number",
          description: "Başlangıç zamanı (milisaniye cinsinden timestamp)",
        },
        endTime: {
          type: "number",
          description: "Bitiş zamanı (milisaniye cinsinden timestamp)",
        },
      },
      required: ["startTime", "endTime"],
      additionalProperties: false,
    },
  },
];