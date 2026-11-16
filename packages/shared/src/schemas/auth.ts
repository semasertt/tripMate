import { z } from "zod";

// Better Auth's default password limits are 8–128 characters.
const password = z.string().min(8, "At least 8 characters").max(128);
const email = z.email("Enter a valid email").trim().toLowerCase();

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(60),
  email,
  password,
  // Checkbox ("on") from web forms, boolean from the mobile app.
  acceptTerms: z.preprocess(
    (v) => v === "on" || v === true,
    z.literal(true, { error: "Please confirm you're 18+ and accept the terms" }),
  ),
});

export type SignUpInput = z.input<typeof signUpSchema>;

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Required"),
});

export type SignInInput = z.infer<typeof signInSchema>;

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match" });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Required"),
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match" });
