import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { registerTools, registerResources, registerPrompts } from "./tools.js";

const app = express();
app.use(express.json());

app.get("/.well-known/oauth-protected-resource", (_req, res) => {
  res.json({
    resource: process.env.FINFREEDOM_API_URL || "http://localhost:3001",
    authorization_servers: [process.env.FINFREEDOM_API_URL || "http://localhost:3000"],
    scopes_supported: ["finance:read", "finance:write", "finance:admin"],
    bearer_methods_supported: ["header"],
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "finfreedom-mcp" });
});

app.all("/mcp", async (req, res) => {
  const server = new McpServer({ name: "finfreedom", version: "1.0.0" });
  registerTools(server);
  registerResources(server);
  registerPrompts(server);

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => crypto.randomUUID(),
  });

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`FinFreedom MCP HTTP server on port ${PORT}`);
});
