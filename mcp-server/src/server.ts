import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { config } from "./config.js";
import { handleCheckUserStatus } from "./handlers/checkUserStatus.js";
import { handleGetRecentFrauds } from "./handlers/getRecentFrauds.js";
import { tools } from "./tools.js";
import { errorResponse, handleApiError } from "./utils/mcpResponses.js";

const server = new Server(
  {
    name: config.serverName,
    version: config.serverVersion,
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const toolName = request.params.name;
  const args = (request.params.arguments ?? {}) as Record<string, unknown>;

  try {
    switch (toolName) {
      case "check_user_status":
        return await handleCheckUserStatus(args);

      case "get_recent_frauds":
        return await handleGetRecentFrauds(args);

      default:
        return errorResponse(`Bilinmeyen araç çağrısı: ${toolName}`);
    }
  } catch (error: unknown) {
    return handleApiError(error);
  }
});

export { server };