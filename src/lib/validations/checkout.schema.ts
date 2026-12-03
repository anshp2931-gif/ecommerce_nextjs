import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Valid email is required").optional().or(z.literal("")),
  phone: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be 10 digits"),
  address: z.string().min(5, "Street address must be at least 5 characters"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  postalCode: z
    .string()
    .regex(/^\d{6}$/, "Pincode must be 6 digits"),
  country: z.string().min(2, "Country is required"),
  paymentMethod: z.literal("COD"),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
