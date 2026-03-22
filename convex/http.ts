import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { Webhook } from "svix";

function getWebhookSecret(): string {
  const secret =
    process.env.CLERK_WEBHOOK_SIGNING_SECRET ??
    process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error(
      "CLERK_WEBHOOK_SIGNING_SECRET must be set on the Convex Dashboard (Settings → Environment Variables). Copy the Signing Secret from Clerk Dashboard → Webhooks → your endpoint.",
    );
  }
  return secret;
}

type ClerkUserPayload = {
  id: string;
  primary_email_address_id?: string;
  email_addresses?: Array<{ id: string; email_address: string }>;
  first_name?: string;
  last_name?: string;
  image_url?: string;
};

function getPrimaryEmail(data: ClerkUserPayload): string {
  const primaryId = data.primary_email_address_id;
  const addresses = data.email_addresses ?? [];
  if (primaryId) {
    const primary = addresses.find((e) => e.id === primaryId);
    if (primary) return primary.email_address;
  }
  return addresses[0]?.email_address ?? "";
}

const handleClerkWebhook = httpAction(async (ctx, request) => {
  console.log("[Clerk Webhook] Request received", request.method, request.url);

  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const payload = await request.text();
  const svixId = request.headers.get("svix-id") ?? request.headers.get("Svix-Id");
  const svixTimestamp = request.headers.get("svix-timestamp") ?? request.headers.get("Svix-Timestamp");
  const svixSignature = request.headers.get("svix-signature") ?? request.headers.get("Svix-Signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    console.warn(
      "[Clerk Webhook] Missing Svix headers. svix-id:",
      !!svixId,
      "svix-timestamp:",
      !!svixTimestamp,
      "svix-signature:",
      !!svixSignature,
    );
    return new Response("Missing Svix headers", { status: 400 });
  }

  const wh = new Webhook(getWebhookSecret());
  let evt: { type: string; data: ClerkUserPayload } | null = null;

  try {
    evt = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as { type: string; data: ClerkUserPayload };
  } catch (err) {
    console.error("Clerk webhook verification failed:", err);
    return new Response("Webhook verification failed", { status: 400 });
  }

  console.log("Clerk webhook received:", evt.type, "clerkId:", evt.data.id);

  switch (evt.type) {
    case "user.created":
    case "user.updated": {
      const email = getPrimaryEmail(evt.data);
      if (!email) {
        console.error("Clerk webhook: user has no email", evt.data.id);
        return new Response("User has no email", { status: 400 });
      }
      const userId = await ctx.runMutation(internal.user.createOrUpdateUser, {
        clerkId: evt.data.id,
        email,
        firstName: evt.data.first_name ?? undefined,
        lastName: evt.data.last_name ?? undefined,
        imageUrl: evt.data.image_url ?? undefined,
      });
      console.log("Clerk user synced:", evt.type, "clerkId:", evt.data.id, "-> Convex userId:", userId);
      break;
    }
    case "user.deleted": {
      await ctx.runMutation(internal.user.deleteUser, {
        clerkId: evt.data.id,
      });
      console.log("Clerk user deleted:", evt.data.id);
      break;
    }
    default:
      console.log("Clerk webhook ignored:", evt.type);
      break;
  }

  return new Response(null, { status: 200 });
});

const http = httpRouter();
http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: handleClerkWebhook,
});

export default http;
