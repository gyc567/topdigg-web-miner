/**
 * POST /api/checkout — creates a Dodo Payments checkout session.
 *
 * Vercel Node function (repo root `api/` directory).
 *
 * Security model:
 *   - The browser never receives the API key. It POSTs a plan slug only.
 *   - The slug is mapped to an allowlisted product id here, server-side.
 *     Accepting a product id from the browser is the documented mistake to
 *     avoid — see the guide's "Common mistakes".
 *   - A session is required. The checkout is attached to that user's Dodo
 *     customer (id when we have one, otherwise their account email, which
 *     Dodo uses to find the existing customer). A client-supplied email is
 *     ignored so a payment cannot be pinned to someone else's account.
 *   - Access is read from that customer's subscriptions, never from the
 *     return_url query parameters.
 *
 * Docs: https://docs.dodopayments.com/developer-resources/checkout-session
 */
import DodoPayments from "dodopayments";
import { fromNodeHeaders } from "better-auth/node";
import { isDodoPlan, type DodoPlan } from "../src/lib/dodo-plans.js";
import { auth } from "../src/lib/auth.js";
import { isGatedSection } from "../src/lib/membership/constants.js";

type CheckoutUser = {
  id: string;
  email: string;
  name?: string | null;
  dodoCustomerId?: string | null;
};

function environment(): "test_mode" | "live_mode" {
  return process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode";
}

function productIdFor(plan: DodoPlan): string {
  return process.env[`DODO_PRODUCT_${plan.toUpperCase()}`] ?? "";
}

function getClient() {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY;
  if (!bearerToken) {
    throw new Error("DODO_PAYMENTS_API_KEY is not set — add it to .env.local or Vercel env vars");
  }
  return new DodoPayments({ bearerToken, environment: environment() });
}

/** Absolute origin of the current request, used to build the return URL. */
function originOf(host?: string, proto?: string): string {
  const configured = process.env.SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const hostHeader = host ?? "localhost:8080";
  const protocol = proto ?? (hostHeader.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${hostHeader}`;
}

/**
 * Create a checkout session for a plan.
 * Returns the raw SDK session (snake_case fields: session_id, checkout_url).
 */
export async function createCheckoutSession(
  plan: DodoPlan,
  user: CheckoutUser,
  opts: { returnUrl?: string; slug?: string; section?: string } = {},
) {
  const productId = productIdFor(plan);
  if (!productId) {
    throw new Error(
      `No product id configured for plan "${plan}" (DODO_PRODUCT_${plan.toUpperCase()})`,
    );
  }

  // customer_id wins. Email is the fallback Dodo uses to find the customer
  // created at sign-up. always_create_new_customer stays false so a second
  // customer is not opened for the same email.
  const customer = user.dodoCustomerId
    ? { customer_id: user.dodoCustomerId }
    : { email: user.email, name: user.name || user.email };

  const client = getClient();
  return client.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    customer,
    always_create_new_customer: false,
    allow_customer_editing_email: false,
    metadata: {
      plan,
      user_id: user.id,
      ...(opts.slug ? { slug: opts.slug } : {}),
      ...(opts.section ? { section: opts.section } : {}),
    },
    ...(opts.returnUrl ? { return_url: opts.returnUrl } : {}),
  });
}

type CheckoutRequest = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
};

type CheckoutResponse = {
  status: (code: number) => CheckoutResponse;
  json: (payload: unknown) => void;
};

function readBody(body: unknown): unknown {
  if (typeof body !== "string") return body ?? {};
  return JSON.parse(body);
}

export default async function handler(req: CheckoutRequest, res: CheckoutResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  let raw: unknown;
  try {
    raw = readBody(req.body);
  } catch {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  try {
    const body = (raw ?? {}) as { plan?: unknown; slug?: unknown; section?: unknown };
    const plan = body.plan;
    if (!isDodoPlan(plan)) {
      res.status(400).json({ error: "Unknown plan" });
      return;
    }

    const slug = typeof body.slug === "string" ? body.slug : undefined;
    const section = typeof body.section === "string" ? body.section : undefined;
    if (plan === "single" && (slug || section) && (!slug || !isGatedSection(section))) {
      res.status(400).json({ error: "Single unlock requires slug and a gated section" });
      return;
    }

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers ?? {}),
    });
    const user = session?.user as CheckoutUser | undefined;
    if (!user?.id || !user.email) {
      res.status(401).json({ error: "You must be logged in to checkout" });
      return;
    }

    const host = req.headers?.host;
    const proto = req.headers?.["x-forwarded-proto"];
    const returnUrl = `${originOf(
      Array.isArray(host) ? host[0] : host,
      Array.isArray(proto) ? proto[0] : proto,
    )}/checkout`;
    const checkout = await createCheckoutSession(plan, user, { returnUrl, slug, section });

    res.status(200).json({
      checkoutUrl: checkout.checkout_url,
      sessionId: checkout.session_id,
      plan,
      environment: environment(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create checkout session";
    console.error("[api/checkout]", message);
    res.status(500).json({ error: message });
  }
}
