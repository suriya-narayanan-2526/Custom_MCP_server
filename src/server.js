import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { login } from "./tools/login.js";
import { createInvoice } from "./tools/createInvoice.js";
import { downloadInvoice } from "./tools/downloadInvoice.js";
import { getClients } from "./tools/getClients.js";
import { getClient } from "./tools/getClient.js";
import { sendInvoice } from "./tools/sendInvoice.js";
import { logger } from "./utils/logger.js";
import { errorResponse } from "./utils/response.js";

export const createServer = () => {
  const server = new Server(
    {
      name: "invoice-mcp-server",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Register tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "login",
          description: "Authenticate against the backend. You must call this before using other tools.",
          inputSchema: {
            type: "object",
            properties: {
              email: { type: "string", description: "user@example.com" },
              password: { type: "string", description: "password" }
            },
            required: ["email", "password"]
          }
        },
        {
          name: "create_invoice",
          description: "Create a new invoice for a client.",
          inputSchema: {
            type: "object",
            properties: {
              clientName: { type: "string", description: "Name of the client to search for" },
              invoiceDate: { type: "string", description: "Invoice date (ISO string)" },
              dueDate: { type: "string", description: "Due date (ISO string)" },
              items: {
                type: "array",
                description: "List of invoice items",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                    quantity: { type: "number" },
                    rate: { type: "number" }
                  },
                  required: ["name", "quantity", "rate"]
                }
              },
              notes: { type: "string" },
              terms_conditions: { type: "string" },
              confirm: { type: "boolean", description: "Set to true to confirm and actually create the invoice. If false or omitted, returns the payload for user review." }
            },
            required: ["clientName", "invoiceDate", "dueDate", "items"]
          }
        },
        {
          name: "download_invoice",
          description: "Get the download URL or PDF stream for a specific invoice.",
          inputSchema: {
            type: "object",
            properties: {
              invoiceId: { type: "string", description: "ID of the invoice to download" }
            },
            required: ["invoiceId"]
          }
        },
        {
          name: "send_invoice",
          description: "Download an invoice PDF and send it to a client via email.",
          inputSchema: {
            type: "object",
            properties: {
              invoiceId: { type: "string", description: "ID of the invoice to send" },
              toEmail: { type: "string", description: "Email address of the client" },
              subject: { type: "string", description: "Subject of the email" },
              bodyText: { type: "string", description: "Body text of the email" }
            },
            required: ["invoiceId", "toEmail"]
          }
        },
        {
          name: "get_clients",
          description: "Get a list of all clients.",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "get_client",
          description: "Get a specific client by their ID.",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID of the client to retrieve" }
            },
            required: ["id"]
          }
        }
      ]
    };
  });

  // Handle tool execution
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case "login":
          return await login(args);
        case "create_invoice":
          return await createInvoice(args);
        case "download_invoice":
          return await downloadInvoice(args);
        case "get_clients":
          return await getClients(args);
        case "get_client":
          return await getClient(args);
        case "send_invoice":
          return await sendInvoice(args);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      logger.error(`Error handling tool call: ${name}`, { message: error.message });
      return errorResponse(error.message);
    }
  });

  return server;
};
