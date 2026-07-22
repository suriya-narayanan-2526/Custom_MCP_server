import { logger } from '../utils/logger.js';
import { errorResponse } from '../utils/response.js';
import { ZodError } from 'zod';

/**
 * Handles errors gracefully and returns a standardized MCP tool error response.
 * @param {Error} error - The error object
 * @returns {Object} Standardized failure response
 */
export const handleError = (error) => {
  if (error instanceof ZodError) {
    const formattedErrors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    logger.error('Validation error', { details: formattedErrors });
    return errorResponse(`Validation failed: ${formattedErrors}`);
  }

  if (error.response) {
    // Axios error from backend
    logger.error('Backend API error', {
      status: error.response.status,
      data: error.response.data
    });
    let backendMessage = error.response.data?.error || error.response.data?.message;
    if (!backendMessage && error.response.data?.errors && Array.isArray(error.response.data.errors)) {
      backendMessage = error.response.data.errors.map(e => e.msg || e.message || JSON.stringify(e)).join(', ');
    }
    backendMessage = backendMessage || 'Unknown backend error';
    return errorResponse(`Backend error: ${backendMessage}`);
  }

  if (error.request) {
    // Network failure / timeout
    logger.error('Network error', { message: error.message });
    return errorResponse('Failed to connect to the backend server. Please try again later.');
  }

  // Unexpected errors
  logger.error('Unexpected error', { message: error.message, stack: error.stack });
  return errorResponse(`Unexpected error: ${error.message}`);
};
