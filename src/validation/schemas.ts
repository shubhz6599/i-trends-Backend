import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB identifier");
const email = z.string().trim().email().max(254);
const money = z.coerce.number().finite().nonnegative();

export const schemas = {
  signup: z
    .object({
      name: z.string().trim().min(1).max(100),
      email,
      password: z.string().min(8).max(128),
      dob: z.union([z.string(), z.coerce.date()]),
      mobile: z
        .string()
        .trim()
        .regex(/^[+]?[0-9]{7,15}$/),
    })
    .strict(),
  login: z
    .object({
      email,
      password: z.string().min(1).max(128),
      adminCode: z.string().max(128).optional(),
    })
    .strict(),
  emailOnly: z.object({ email }).strict(),
  resetPassword: z
    .object({
      token: z.string().min(1).max(256),
      newPassword: z.string().min(8).max(128),
    })
    .strict(),
  verifyOtp: z
    .object({
      email,
      otp: z.union([z.string().regex(/^\d{6}$/), z.number().int().min(100000).max(999999)]),
    })
    .strict(),
  resendOtp: z.object({ email }).strict(),
  refresh: z.object({ refreshToken: z.string().min(32).max(128).optional() }).strict(),
  updateUser: z
    .object({
      name: z.string().trim().min(1).max(100).optional(),
      dob: z.union([z.string(), z.coerce.date()]).optional(),
      mobile: z
        .string()
        .trim()
        .regex(/^[+]?[0-9]{7,15}$/)
        .optional(),
      street: z.string().trim().max(200).optional(),
      landmark: z.string().trim().max(200).optional(),
      city: z.string().trim().max(100).optional(),
      state: z.string().trim().max(100).optional(),
      pincode: z.string().trim().max(20).optional(),
    })
    .strict(),
  createOrder: z
    .object({
      items: z.array(z.record(z.unknown())).min(1).max(100),
      amount: money,
    })
    .strict(),
  verifyPayment: z
    .object({
      razorpay_order_id: z.string().min(1).max(255),
      razorpay_payment_id: z.string().min(1).max(255),
      razorpay_signature: z.string().min(1).max(255),
    })
    .strict(),
  cartAdd: z
    .object({
      userId: z.string().min(1).max(100).optional(),
      productId: z.string().min(1).max(255),
      productType: z.string().max(100).optional(),
      name: z.string().max(255).optional(),
      price: z.coerce.number().finite().nonnegative(),
      quantity: z.coerce.number().int().positive().max(999),
      imageUrl: z.string().max(2048).optional(),
      actualPrice: z.union([z.string(), z.number()]).optional(),
      discountedPrice: z.union([z.string(), z.number()]).optional(),
      ratings: z.union([z.string(), z.number()]).optional(),
      description: z.string().max(5000).optional(),
      userSelectionDetails: z.unknown().optional(),
    })
    .passthrough(),
  cartRemove: z
    .object({
      userId: z.string().min(1).max(100),
      productId: z.string().min(1).max(255),
    })
    .strict(),
  placeOrder: z
    .object({
      razorpay_order_id: z.string().min(1).max(255),
      paymentId: z.string().min(1).max(255),
    })
    .strict(),
  confirmOrder: z
    .object({
      paymentId: z.string().min(1).max(255),
      totalAmount: money,
      items: z.array(z.record(z.unknown())).min(1).max(100),
    })
    .strict(),
  orderParams: z.object({ orderId: z.union([objectId, z.literal("orders")]) }),
  trackParams: z.object({ orderId: objectId }),
  adminOrderParams: z.object({ orderId: objectId }),
  updateOrderStatus: z
    .object({
      orderId: objectId.optional(),
      status: z.enum(["processing", "confirmed", "shipped", "deliveryday", "complete"]),
    })
    .strict(),
  adminFilters: z
    .object({
      from: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}(?:T.*)?$/)
        .optional(),
      to: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}(?:T.*)?$/)
        .optional(),
      userId: objectId.optional(),
      email: z.string().email().optional(),
      mobile: z.string().optional(),
    })
    .strict(),
  feedback: z.record(z.unknown()),
};
