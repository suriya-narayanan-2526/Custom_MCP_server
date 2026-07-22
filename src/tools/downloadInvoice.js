import { z } from 'zod';
import { apiClient, sessionManager } from '../services/api.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { handleError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

const downloadInvoiceSchema = z.object({
  invoiceId: z.union([z.string(), z.number()], {
    errorMap: () => ({ message: "invoiceId must be a string or number" })
  }),
});

/**
 * download_invoice tool implementation.
 */
export const downloadInvoice = async (args) => {
  const startTime = Date.now();

  if (!sessionManager.isAuthenticated()) {
    return errorResponse("You must login before using this tool.");
  }

  try {
    // Validate inputs
    const { invoiceId } = downloadInvoiceSchema.parse(args);

    logger.info('Executing download_invoice tool', { invoiceId, endpoint: `GET /api/invoices/${invoiceId}/pdf` });

    // Fetch the PDF from the backend as binary data
    const response = await apiClient.get(`/api/invoices/${invoiceId}/pdf`, { responseType: 'arraybuffer' });

    logger.info('download_invoice tool execution successful', { duration: Date.now() - startTime });

    const base64Pdf = Buffer.from(response.data, 'binary').toString('base64');

    return successResponse("Invoice PDF downloaded successfully.", {
      filename: `invoice_${invoiceId}.pdf`,
      contentType: "application/pdf",
      data: base64Pdf
    });

  } catch (error) {
    logger.error('download_invoice tool execution failed', { duration: Date.now() - startTime });
    return handleError(error);
  }
};
