import { z } from "zod";

// Better Auth's default password limits are 8–128 characters.
const password = z.string().min(8, "At least 8 characters").max(128);

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(60),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password,
});

export type SignUpInput = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Required"),
});

export type SignInInput = z.infer<typeof signInSchema>;
