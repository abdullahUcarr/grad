export type AppConfig = {
  serverName: string;
  serverVersion: string;
  apiBaseUrl: string;
};

export const config: AppConfig = {
  serverName: "fraud-detection-mcp",
  serverVersion: "1.0.0",
  apiBaseUrl: process.env.API_BASE_URL || "http://localhost:8081/api/queries",
};