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

export const auth = betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
        maxPasswordLength: 128,
        // No SMTP is configured yet, so the reset link is logged on the
        // server (visible in the dev terminal). Wire a real email
        // provider here before production.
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
