import { apiClient, sessionManager } from '../services/api.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { handleError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

/**
 * get_clients tool implementation.
 * Retrieves all clients.
 */
export const getClients = async (args) => {
  const startTime = Date.now();
  
  if (!sessionManager.isAuthenticated()) {
    return errorResponse("You must login before using this tool.");
  }

  try {
    logger.info('Executing get_clients tool', { endpoint: 'GET /api/clients' });

    const response = await apiClient.get('/api/clients');
    
    const clientsData = response.data?.data || response.data || [];
    sessionManager.setClients(clientsData);
    
    logger.info('get_clients tool execution successful', { duration: Date.now() - startTime });

    return successResponse("Successfully retrieved clients.", response.data);

  } catch (error) {
    logger.error('get_clients tool execution failed', { duration: Date.now() - startTime });
    return handleError(error);
  }
};
