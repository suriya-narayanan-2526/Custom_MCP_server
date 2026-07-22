import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables from .env file
dotenv.config();

// Define schema for environment variables
const envSchema = z.object({
  API_BASE_URL: z.string().url("API_BASE_URL must be a valid URL").default("https://invoice-generator-1-v4c2.onrender.com"),
});

// Validate environment variables
const envValidation = envSchema.safeParse(process.env);

if (!envValidation.success) {
  console.error('Invalid environment variables:', envValidation.error.format());
  process.exit(1);
}

export const env = envValidation.data;
