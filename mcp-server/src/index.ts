import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { server } from "./server.js";

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🛡️ Fraud Detection MCP Server çalışıyor...");
}

main().catch((error) => {
  console.error("MCP server başlatılırken hata oluştu:", error);
  process.exit(1);
});