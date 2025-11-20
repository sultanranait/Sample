import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const registrationSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(100, "Email is too long"),
  phone: z.string()
    .min(1, "Phone number is required")
    .regex(
      /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,7}$/,
      "Please enter a valid phone number (e.g., +1234567890 or 123-456-7890)"
    ),
  country: z.string().optional(),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[!@#$%^&*(),.?":{}|<>]/, "Must contain at least one special character"),
  confirmPassword: z.string()
    .min(1, "Please confirm your password")
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ['confirmPassword']
});

export const phoneNumberSchema = z.object({
  phone: z.string()
    .regex(/^[0-9]{10}$/, 'Phone number must be 10 digits')
});

export const otpSchema = z.object({
  otp: z.string()
    .regex(/^[0-9]{6}$/, 'OTP must be 6 digits')
});

export type RegistrationForm = z.infer<typeof registrationSchema>;
