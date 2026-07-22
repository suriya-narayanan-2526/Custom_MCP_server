import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";
import { logger } from "./utils/logger.js";
import './config/env.js'; // Ensure env is loaded before anything else

async function run() {
  try {
    const server = createServer();
    const transport = new StdioServerTransport();
    
    await server.connect(transport);
    
    // Using stderr for logging since stdout is used by StdioServerTransport for MCP communication
    console.error("Invoice MCP Server started and listening on stdio");
  } catch (error) {
    logger.error("Failed to start MCP server", { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

// Global unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', { promise, reason });
});

run();
