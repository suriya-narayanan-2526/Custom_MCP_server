import { z } from 'zod';
import { apiClient, sessionManager } from '../services/api.js';
import { successResponse } from '../utils/response.js';
import { handleError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

/**
 * Login tool implementation.
 * Authenticates the user and stores the JWT in memory.
 */
export const login = async (args) => {
  const startTime = Date.now();
  
  try {
    // Validate inputs
    const { email, password } = loginSchema.parse(args);

    logger.info('Executing login tool', { email, endpoint: 'POST /api/auth/login' });

    // Call backend API
    const response = await apiClient.post('/api/auth/login', { email, password });
    
    const { token, user } = response.data;
    
    if (!token) {
      throw new Error(`No token returned from backend. Response data: ${JSON.stringify(response.data)}`);
    }

    // Store JWT in session
    sessionManager.setToken(token);

    logger.info('Login tool execution successful', { duration: Date.now() - startTime });

    return successResponse("Successfully logged in.", {
      user: {
        id: user?.id,
        email: user?.email
      }
    });

  } catch (error) {
    logger.error('Login tool execution failed', { duration: Date.now() - startTime });
    return handleError(error);
  }
};
