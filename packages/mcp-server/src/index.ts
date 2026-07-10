#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTools, registerResources, registerPrompts } from "./tools.js";

async function main() {
  const server = new McpServer({
    name: "finfreedom",
    version: "1.0.0",
  });

  registerTools(server);
  registerResources(server);
  registerPrompts(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("FinFreedom MCP Server running on stdio");
}

main().catch(console.error);
