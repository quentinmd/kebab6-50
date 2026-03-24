import { z } from "zod";

const MAX_PRICE = 6.5;

export const kebabSchema = z.object({
  name: z.string().min(2).max(80),
  address: z.string().min(6).max(200),
  city: z.string().min(2).max(80),
  region: z.string().max(80).optional(),
  price: z.number().positive().max(25),
  imageUrl: z
    .string()
    .url()
    .max(600)
    .optional()
    .or(z.literal(""))
    .transform((value) => value || undefined),
  description: z.string().min(8).max(600),
  userName: z.string().min(2).max(50),
  honeypot: z.string().max(0).optional(),
});

export const kebabUpdateSchema = z.object({
  name: z.string().min(2).max(80),
  address: z.string().min(6).max(200),
  city: z.string().min(2).max(80),
  region: z.string().max(80).optional(),
  price: z.number().positive().max(25),
  imageUrl: z
    .string()
    .url()
    .max(600)
    .optional()
    .or(z.literal(""))
    .transform((value) => value || undefined),
  description: z.string().min(8).max(600),
  honeypot: z.string().max(0).optional(),
});

export const reviewSchema = z.object({
  userName: z.string().min(2).max(50),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(3).max(400),
  honeypot: z.string().max(0).optional(),
});

export const reportSchema = z.object({
  targetType: z.enum(["KEBAB", "REVIEW"]),
  kebabId: z.string().cuid().optional(),
  reviewId: z.string().cuid().optional(),
  reason: z.string().min(5).max(300),
  honeypot: z.string().max(0).optional(),
});

export const kebabFilterSchema = z.object({
  maxPrice: z.coerce.number().positive().max(25).optional(),
  city: z.string().max(80).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  search: z.string().max(80).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(1).max(200).optional(),
  validatedOnly: z.boolean().optional(),
  maxAffordablePrice: z.literal(MAX_PRICE).optional(),
});

export const geocodeQuerySchema = z.object({
  q: z.string().min(5).max(220),
});

export const adminModerationSchema = z.object({
  id: z.string().cuid(),
  action: z.enum(["approve", "reject", "unflag"]),
});

export const affordablePrice = MAX_PRICE;
