const { z } = require('zod');

const authSignupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(64),
});

const authLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(64),
});

const generationSchema = z.object({
  requirement: z.string().min(20, 'Requirement must be at least 20 characters').max(5000),
  includeUnitTests: z.boolean().optional().default(false),
});

module.exports = {
  authSignupSchema,
  authLoginSchema,
  generationSchema,
};
