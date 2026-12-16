import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  createUnverifiedAccount,
  sendVerificationFor,
  resolveOrigin,
  verifyActivation,
  type CreateAccountResult,
  type DeliveryResult,
} from "./verification.server";

const emailSchema = z.string().trim().toLowerCase().email().max(254);

/**
 * Creates the Cloud Auth account (unconfirmed) and delivers a verification
 * link. Returns which channel actually sent the message.
 */
export const createApplicantAccount = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        email: emailSchema,
        password: z.string().min(12).max(200),
        name: z.string().trim().min(1).max(150),
        country: z.string().trim().min(1).max(100),
        organization: z.string().trim().min(1).max(200),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<CreateAccountResult> => {
    return createUnverifiedAccount(data, resolveOrigin());
  });

/**
 * Resends the verification link for an existing unconfirmed account.
 */
export const sendVerificationLink = createServerFn({ method: "POST" })
  .validator((d) => z.object({ email: emailSchema }).parse(d))
  .handler(async ({ data }): Promise<DeliveryResult> => {
    return sendVerificationFor(data.email, resolveOrigin());
  });

export const verifyApplicantEmail = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .union([
        z.object({
          email: emailSchema,
          code: z
            .string()
            .trim()
            .regex(/^\d{6,10}$/),
        }),
        z.object({ tokenHash: z.string().trim().min(16).max(512) }),
      ])
      .parse(d),
  )
  .handler(async ({ data }) => verifyActivation(data));
