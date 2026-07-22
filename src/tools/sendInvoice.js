import { z } from 'zod';
import { Resend } from 'resend';
import { apiClient, sessionManager } from '../services/api.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { handleError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

const sendInvoiceSchema = z.object({
  invoiceId: z.union([z.string(), z.number()], {
    errorMap: () => ({ message: "invoiceId must be a string or number" })
  }),
  toEmail: z.string().email("Valid email address is required for the recipient"),
  subject: z.string().optional().default("Your Invoice"),
  bodyText: z.string().optional().default("Please find your invoice attached.")
});

/**
 * send_invoice tool implementation.
 */
export const sendInvoice = async (args) => {
  const startTime = Date.now();

  if (!sessionManager.isAuthenticated()) {
    return errorResponse("You must login before using this tool.");
  }

  if (!process.env.RESEND_API_KEY) {
    return errorResponse("RESEND_API_KEY is not configured in the environment variables.");
  }

  try {
    const { invoiceId, toEmail, subject, bodyText } = sendInvoiceSchema.parse(args);

    logger.info('Executing send_invoice tool', { invoiceId, toEmail });

    // 1. Download the PDF
    const pdfResponse = await apiClient.get(`/api/invoices/${invoiceId}/pdf`, { responseType: 'arraybuffer' });
    const pdfBuffer = Buffer.from(pdfResponse.data, 'binary');

    // 2. Send the email using Resend
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    // Using your custom domain for production
    const data = await resend.emails.send({
      from: 'invoices@suriyainvoicegenerator.in',
      to: [toEmail],
      subject: subject,
      text: bodyText,
      attachments: [
        {
          filename: `invoice_${invoiceId}.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    if (data.error) {
      throw new Error(`Resend API Error: ${data.error.message}`);
    }

    logger.info('send_invoice tool execution successful', { duration: Date.now() - startTime });

    return successResponse("Invoice sent successfully via email.", data);

  } catch (error) {
    logger.error('send_invoice tool execution failed', { duration: Date.now() - startTime });
    return handleError(error);
  }
};
