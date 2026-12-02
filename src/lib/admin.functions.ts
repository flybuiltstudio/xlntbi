import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createCouponSchema, testOrderSchema } from "./admin-schemas";


export const adminMyRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { myRole } = await import("./admin-gate.server");
    return { role: await myRole(context as any) };
  });

export const adminListOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listOrders } = await import("./admin.server");
    return { orders: await listOrders() };
  });

export const adminOrderStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({ includeTests: z.boolean().optional().default(false) })
      .parse(data ?? {}),
  )
  .handler(async ({ context, data }) => {
    const { gateStats } = await import("./admin-gate.server");
    const role = await gateStats(context as any);
    const { orderStats } = await import("./admin.server");
    // Only admins may include TESZT- orders; plain users always get the clean stats.
    return orderStats(role === "admin" ? data.includeTests : false, role === "admin");
  });

export const adminDemoStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gateStats } = await import("./admin-gate.server");
    await gateStats(context as any);
    const { demoStats } = await import("./admin.server");
    return demoStats();
  });

export const adminApproveTransfer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        orderId: z.string().uuid(),
        reference: z.string().trim().max(120).optional().default(""),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { approveTransfer } = await import("./admin.server");
    return approveTransfer(data.orderId, data.reference);
  });

export const adminResendDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { resendDownload } = await import("./admin.server");
    return resendDownload(data.orderId);
  });

export const adminSendLicense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        orderId: z.string().uuid(),
        licenseKey: z
          .string()
          .trim()
          .min(8, "A licenckód túl rövid.")
          .max(200, "A licenckód túl hosszú."),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { sendLicense } = await import("./admin.server");
    return sendLicense(data.orderId, data.licenseKey);
  });

export const adminRetryInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { retryInvoice } = await import("./admin.server");
    return retryInvoice(data.orderId);
  });

export const adminListInvoiceLogs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listInvoiceLogs } = await import("./admin.server");
    return { logs: await listInvoiceLogs() };
  });

export const adminInvoiceUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { invoiceDownloadUrl } = await import("./admin.server");
    return invoiceDownloadUrl(data.orderId);
  });

export const adminInvoiceSnapshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        orderId: z.string().uuid(),
        refresh: z.boolean().optional().default(false),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { invoiceSnapshotForOrder } = await import("./admin.server");
    return invoiceSnapshotForOrder(data.orderId, data.refresh);
  });



export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listUsers } = await import("./admin.server");
    return { users: await listUsers() };
  });

export const adminCreateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        email: z.string().trim().email().max(200),
        password: z.string().min(8).max(200),
        role: z.enum(["admin", "user"]),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { createUser } = await import("./admin.server");
    return createUser(data.email, data.password, data.role);
  });

export const adminDeleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ userId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { deleteUser } = await import("./admin.server");
    return deleteUser(data.userId, context.userId);
  });

export const adminUpdateUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        userId: z.string().uuid(),
        role: z.enum(["admin", "user"]),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { updateUserRole } = await import("./admin.server");
    return updateUserRole(data.userId, data.role, context.userId);
  });

export const adminCreateTestOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => testOrderSchema.parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { createTestOrder } = await import("./admin.server");
    return createTestOrder(data);
  });

export const adminListTestOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listTestOrders } = await import("./admin.server");
    return { orders: await listTestOrders() };
  });

export const adminDeleteTestOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { deleteTestOrder } = await import("./admin.server");
    return deleteTestOrder(data.orderId);
  });

/** Deletes a never-paid order completely (admin only, logged). */
export const adminDeleteUnpaidOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate, claimsEmail } = await import("./admin-gate.server");
    await gate(context as any);
    const { deleteUnpaidOrder } = await import("./admin.server");
    return deleteUnpaidOrder(data.orderId, {
      userId: (context as any).userId ?? null,
      email: claimsEmail(context as any) ?? null,
    });
  });


// ---------------------------------------------------------------------------
// "Friss verzió feltöltés" — product file swap + calculator overrides
// ---------------------------------------------------------------------------

export const adminListProductFiles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listProductFiles } = await import("./admin.server");
    return { files: await listProductFiles() };
  });

/** Returns a signed upload URL; the browser uploads straight to storage. */
export const adminCreateProductUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        slug: z.string().min(1),
        fileName: z.string().min(1),
        fileSize: z.number().int().nonnegative(),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { createProductUploadUrl } = await import("./admin.server");
    return createProductUploadUrl(data);
  });

/** Records the uploaded file's own name after a successful storage upload. */
export const adminRecordProductFileVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        slug: z.string().min(1),
        fileName: z.string().min(1),
        fileSize: z.number().int().nonnegative(),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { recordProductFileVersion } = await import("./admin.server");
    return recordProductFileVersion({ ...data, uploadedBy: context.userId });
  });

export const adminListCalculatorOverrides = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listCalculatorOverrides } = await import("./admin.server");
    return { overrides: await listCalculatorOverrides() };
  });

export const adminUploadCalculatorVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        key: z.string().min(1),
        fileName: z.string().min(1),
        content: z.string().min(1),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { uploadCalculatorVersion } = await import("./admin.server");
    return uploadCalculatorVersion({ ...data, updatedBy: context.userId });
  });

export const adminRegenerateCalculatorEnglish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ key: z.string().min(1) }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { regenerateEnglishCalculator } = await import("./admin.server");
    return regenerateEnglishCalculator({ huKey: data.key, updatedBy: context.userId });
  });

export const adminDeleteCalculatorOverride = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ key: z.string().min(1) }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { deleteCalculatorOverride } = await import("./admin.server");
    return deleteCalculatorOverride(data.key);
  });

export const adminListProductPlacements = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listProductPlacements } = await import("./admin.server");
    return { placements: await listProductPlacements() };
  });

export const adminSaveProductPlacements = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        items: z
          .array(
            z.object({
              slug: z.string().min(1).max(120),
              category: z.string().min(1).max(60),
              sortOrder: z.number().int().min(0).max(999),
            }),
          )
          .min(1)
          .max(500),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { saveProductPlacements } = await import("./admin.server");
    return saveProductPlacements(data.items, context.userId);
  });

export const adminResetProductPlacements = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { resetProductPlacements } = await import("./admin.server");
    return resetProductPlacements();
  });

export const adminListProductCategoryOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listProductCategoryOrder } = await import("./admin.server");
    return { categoryOrder: await listProductCategoryOrder() };
  });

export const adminSaveProductCategoryOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ keys: z.array(z.string().min(1).max(60)).min(1).max(50) }).parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { saveProductCategoryOrder } = await import("./admin.server");
    return saveProductCategoryOrder(data.keys, context.userId);
  });

export const adminBillingoWebhookState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { billingoWebhookState } = await import("./admin.server");
    return billingoWebhookState();
  });

export const adminSetBillingoWebhook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ enabled: z.boolean() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { setBillingoWebhookEnabled } = await import("./admin.server");
    return setBillingoWebhookEnabled(data.enabled, (context as any).userId);
  });

export const adminBillingoAudit = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { billingoInvoiceAudit } = await import("./admin.server");
    return billingoInvoiceAudit();
  });

// ---------------------------------------------------------------------------
// Full purchase self-test + live coupon guard
// ---------------------------------------------------------------------------

export const adminRunPurchaseTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        productSlug: z.string().trim().min(2).max(80),
        tierId: z.string().trim().min(1).max(80),
        email: z.string().trim().email().max(160),
        paymentMethod: z.enum(["card", "transfer"]),
        environment: z.enum(["sandbox", "live"]).optional().default("sandbox"),
        sendLicenseEmail: z.boolean().optional().default(false),
        cleanup: z.boolean().optional().default(true),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { runFullPurchaseTest } = await import("./purchase-test.server");
    return runFullPurchaseTest(data);
  });

export const adminCleanupTestOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ orderNumber: z.string().trim().min(2).max(40) }).parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { cleanupTestOrder } = await import("./purchase-test.server");
    return cleanupTestOrder(data.orderNumber);
  });

export const adminCouponGuardState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { couponGuardState } = await import("./coupon-guard.server");
    return couponGuardState();
  });

export const adminSweepLiveCoupons = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { sweepLivePromotionCodes } = await import("./coupon-guard.server");
    return sweepLivePromotionCodes();
  });

export const adminPurgeTestOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ orderNumbers: z.array(z.string()).optional() }).parse(data ?? {}),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { purgeTestOrders } = await import("./admin.server");
    return purgeTestOrders(data.orderNumbers);
  });

/** Order ids with a failed Billingo storno that has not succeeded since. */
export const adminListCancelFailedOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listCancelFailedOrderIds } = await import("./admin.server");
    return { orderIds: await listCancelFailedOrderIds() };
  });

/** Retries the Billingo storno of an order whose earlier cancellation failed. */
export const adminRetryCancellation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { retryCancellation } = await import("./admin.server");
    return retryCancellation(data.orderId);
  });

/** Removes an order from the purge preview permanently (keep list). */
export const adminKeepTestOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderNumber: z.string().min(3) }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { keepTestOrder } = await import("./admin.server");
    return keepTestOrder(data.orderNumber);
  });


export const adminPreviewTestOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listTestOrdersPreview } = await import("./admin.server");
    return listTestOrdersPreview();
  });

/** Product detail / service subpage view counters (statistics readers). */
export const adminPageViewStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gateStats } = await import("./admin-gate.server");
    await gateStats(context as any);
    const { listPageViews } = await import("./page-views.server");
    return { rows: await listPageViews() };
  });

/** Coupon usage history (which code, when, how much, which order).
 *  Read-only: both `admin` and `user` roles may view. */
export const adminListCouponUsage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ environment: z.enum(["sandbox", "live"]) }).parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gateStats } = await import("./admin-gate.server");
    await gateStats(context as any);
    const { listCouponUsage } = await import("./coupon-usage.server");
    return listCouponUsage(data.environment);
  });

/** Failed coupon attempts (expired / invalid / used up / below minimum).
 *  Read-only: both `admin` and `user` roles may view. */
export const adminListCouponAttempts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gateStats } = await import("./admin-gate.server");
    await gateStats(context as any);
    const { listCouponAttempts } = await import("./coupon-attempts.server");
    return { rows: await listCouponAttempts() };
  });

// ---------------------------------------------------------------------------
// Coupon management: list / create / disable Stripe promotion codes
// ---------------------------------------------------------------------------

export const adminListCoupons = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ environment: z.enum(["sandbox", "live"]) }).parse(data ?? {}),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listAdminCoupons } = await import("./coupons-admin.server");
    return { coupons: await listAdminCoupons(data.environment) };
  });

export const adminCreateCoupon = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => createCouponSchema.parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { createAdminCoupon } = await import("./coupons-admin.server");
    try {
      return {
        ok: true,
        coupon: await createAdminCoupon({ ...data, createdBy: context.userId }),
      };
    } catch (error: any) {
      return { ok: false, error: error?.message ?? "Ismeretlen hiba a kupon létrehozásakor." };
    }
  });

export const adminDisableCoupon = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        code: z.string().trim().min(1).max(40),
        environment: z.enum(["sandbox", "live"]),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { disableAdminCoupon } = await import("./coupons-admin.server");
    return disableAdminCoupon(data.code, data.environment);
  });

export const adminCouponSyncStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ environment: z.enum(["sandbox", "live"]) }).parse(data ?? {}),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { couponSyncStatus } = await import("./coupons-admin.server");
    return { report: await couponSyncStatus(data.environment) };
  });

// --- DEMO requests (separate flow, only surfaced on the orders page) ---------

export const adminListDemoRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listDemoRequests } = await import("./admin.server");
    return { demos: await listDemoRequests() };
  });

export const adminResendDemoDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ demoId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { resendDemoDownload } = await import("./admin.server");
    return resendDemoDownload(data.demoId);
  });

export const adminSendDemoLicense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        demoId: z.string().uuid(),
        licenseKey: z
          .string()
          .trim()
          .min(8, "A licenckód túl rövid.")
          .max(200, "A licenckód túl hosszú."),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { sendDemoLicense } = await import("./admin.server");
    return sendDemoLicense(data.demoId, data.licenseKey);
  });

export const adminCloseDemoRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ demoId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { closeDemoRequest } = await import("./admin.server");
    return closeDemoRequest(data.demoId);
  });

export const adminListFollowups = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { listFollowupSentAt } = await import("./admin.server");
    return { sentAt: await listFollowupSentAt() };
  });

export const adminSendDemoFeedback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ demoId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { sendDemoFeedbackRequest } = await import("./admin.server");
    return sendDemoFeedbackRequest(data.demoId);
  });

export const adminSendPaymentReminder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { gate } = await import("./admin-gate.server");
    await gate(context as any);
    const { sendPaymentReminder } = await import("./admin.server");
    return sendPaymentReminder(data.orderId);
  });
