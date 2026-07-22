import { z } from 'zod';
import { apiClient, sessionManager } from '../services/api.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { handleError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

const invoiceItemSchema = z.object({
  name: z.string().min(1, "Item name is required"),
  description: z.string().min(1, "Item description is required"),
  quantity: z.number().positive("Quantity must be positive"),
  rate: z.number().nonnegative("Rate must be non-negative"),
});

const createInvoiceSchema = z.object({
  clientName: z.string().min(1, "Client name is required to search for client ID"),
  invoiceDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid invoiceDate format (should be ISO string)",
  }),
  dueDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid dueDate format (should be ISO string)",
  }),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  notes: z.string().optional(),
  terms_conditions: z.string().optional(),
  confirm: z.boolean().optional(),
});

/**
 * create_invoice tool implementation.
 */
export const createInvoice = async (args) => {
  const startTime = Date.now();
  
  if (!sessionManager.isAuthenticated()) {
    return errorResponse("You must login before using this tool.");
  }

  try {
    // Validate inputs
    const { clientName, invoiceDate, dueDate, items, notes, terms_conditions, confirm } = createInvoiceSchema.parse(args);

    logger.info('Executing create_invoice tool', { endpoint: 'POST /api/invoices' });

    // Find client by name from cached clients
    let clients = sessionManager.getClients();
    
    // If not cached, fetch them
    if (!clients || clients.length === 0) {
      const clientsResponse = await apiClient.get('/api/clients');
      clients = clientsResponse.data?.data || clientsResponse.data || [];
      sessionManager.setClients(clients);
    }
    
    // Case-insensitive search
    const matchedClients = clients.filter(c => 
      c.name && c.name.toLowerCase().includes(clientName.toLowerCase())
    );

    if (matchedClients.length === 0) {
      return errorResponse(`No clients found matching the name "${clientName}". Please add the client first or check the name.`);
    }

    if (matchedClients.length > 1) {
      const clientNames = matchedClients.map(c => c.name).join(', ');
      return errorResponse(`Multiple clients found matching "${clientName}": [${clientNames}]. Please provide a more specific name.`);
    }

    const clientId = matchedClients[0].id;

    // Build payload
    const payload = {
      clientId,
      invoiceDate,
      dueDate,
      items,
      notes: notes || "Thank you for your business.",
      terms_conditions: terms_conditions || "Payment is due within 7days."
    };

    if (!confirm) {
      return successResponse("Please ask the user to confirm the invoice details before creation. If approved, call this tool again with confirm: true.", {
        actionRequired: "confirm",
        payload
      });
    }

    // Create invoice
    const createResponse = await apiClient.post('/api/invoices', payload);

    logger.info('create_invoice tool execution successful', { duration: Date.now() - startTime });

    return successResponse("Invoice successfully created.", createResponse.data);

  } catch (error) {
    logger.error('create_invoice tool execution failed', { duration: Date.now() - startTime });
    return handleError(error);
  }
};
