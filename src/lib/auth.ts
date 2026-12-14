import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

// All secrets come from environment variables — never hardcode them.
// Copy .env.example to .env.local and fill in your own values.
const dbUri = process.env.BETTER_AUTH_DB_URI
if (!dbUri) {
    console.warn(
        "BETTER_AUTH_DB_URI is not set — auth will fail until .env.local is configured (see .env.example)."
    )
}

const client = new MongoClient(dbUri ?? "mongodb://127.0.0.1:27017/pizzahubdb")
const db = client.db("pizzahubdb")

// A stale localhost BETTER_AUTH_URL copied into Vercel makes every
// browser sign-in fail with INVALID_ORIGIN, so on Vercel the real
// production host wins over whatever is in the env var.
const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null
const envBaseUrl = process.env.BETTER_AUTH_URL
const isLocalhostUrl =
    envBaseUrl?.includes("localhost") || envBaseUrl?.includes("127.0.0.1")
const baseURL =
    productionUrl ??
    (process.env.VERCEL && isLocalhostUrl ? undefined : envBaseUrl)
const trustedOrigins = productionUrl
    ? [productionUrl, "http://localhost:3000"]
    : undefined

export const auth = betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins,

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
        maxPasswordLength: 128,
        // No email provider yet, so just log the reset link for now.
        sendResetPassword: async ({ user, url }) => {
            console.log(`Password reset link for ${user.email}: ${url}`)
        },
    },

    user: {
        additionalFields: {
            // Public signup may only pick vendor/customer. "admin" is
            // intentionally NOT in this enum — an admin account is
            // promoted directly in MongoDB, never through the signup form.
            role: {
                type: ["vendor", "customer"],
                input: true,
                defaultValue: "customer",
            },
            businessName: {
                type: "string",
                input: true,
                required: false,
            },
            // Only the server (Stripe webhook) may change these —
            // input: false blocks clients from setting them at signup.
            subscriptionPlan: {
                type: ["free", "premium"],
                input: false,
                defaultValue: "free",
            },
            subscriptionExpiresAt: {
                type: "date",
                input: false,
                required: false,
            },
            isBlocked: {
                type: "boolean",
                input: false,
                defaultValue: false,
            },
        },
    },

    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },

    database: mongodbAdapter(db, {
        client,
    }),
})
