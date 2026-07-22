/**
 * Formats success responses for MCP tools.
 * @param {string} message - Success message
 * @param {Object} data - Result data
 * @returns {Object} MCP formatted tool response
 */
export const successResponse = (message, data = {}) => {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          success: true,
          message,
          data
        }, null, 2)
      }
    ]
  };
};

/**
 * Formats failure responses for MCP tools.
 * @param {string} error - Error message
 * @param {boolean} isError - Marks the tool execution as failed
 * @returns {Object} MCP formatted tool response
 */
export const errorResponse = (error, isError = true) => {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          success: false,
          error
        }, null, 2)
      }
    ],
    isError
  };
};
