import { z } from 'zod';
import { apiClient, sessionManager } from '../services/api.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { handleError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

const getClientSchema = z.object({
  id: z.string().min(1, "Client ID is required"),
});

/**
 * get_client tool implementation.
 * Retrieves a specific client by ID.
 */
export const getClient = async (args) => {
  const startTime = Date.now();
  
  if (!sessionManager.isAuthenticated()) {
    return errorResponse("You must login before using this tool.");
  }

  try {
    // Validate inputs
    const { id } = getClientSchema.parse(args);

    logger.info(`Executing get_client tool for id: ${id}`, { endpoint: `GET /api/clients/${id}` });

    const response = await apiClient.get(`/api/clients/${id}`);
    
    logger.info('get_client tool execution successful', { duration: Date.now() - startTime });

    return successResponse("Successfully retrieved client.", response.data);

  } catch (error) {
    logger.error('get_client tool execution failed', { duration: Date.now() - startTime });
    return handleError(error);
  }
};
