import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { createAuthMiddleware, isAPIError } from "better-auth/api";
import { dash } from "@better-auth/infra";
import { expo } from "@better-auth/expo";
import { emailOTP, admin } from "better-auth/plugins";
import { sendPasswordResetOTP, sendVerificationOTP, sendDeleteAccountEmail } from "@/services/email-service";
import { purgeUserData } from "@/services/account-deletion-service";
import { DATABASE_NAME } from "@/lib/mongodb";
import { reportError } from "@/lib/report-error";

const client = new MongoClient(process.env.MONGODB_CLUSTER_URL as string);
const db = client.db(DATABASE_NAME);


export const auth = betterAuth({
  appName: "Mom Stories",
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [
    process.env.BETTER_AUTH_URL as string,
    "momstoriesmobile://",
    "momstoriesmobile-dev://",
    "exp://*",
  ],
  database: mongodbAdapter(db, {
    client
  }),
  onAPIError: {
    // Replaces Better Auth's own logging, so server errors are logged here too.
    onError: (error) => {
      const status = isAPIError(error) ? error.statusCode : 500;
      if (status < 500) return; // Expected, such as a wrong password or an expired code
      console.error("Auth API Error:", error);
      reportError(error, { status });
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
  },
  socialProviders: {
    google: {
      // Better Auth runtime accepts a client ID array for native + web, but current typings are string-only.
      clientId: [
        process.env.GOOGLE_WEB_CLIENT_ID,
        process.env.GOOGLE_IOS_CLIENT_ID,
        process.env.GOOGLE_ANDROID_CLIENT_ID,
      ].filter((id): id is string => Boolean(id)) as unknown as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }
  },
  user: {
    additionalFields: {
      phase: {
        type: "string",
        required: true,
      },
      childrenIds: {
        type: "string[]",
        required: false,
      },
      pregnancyId: {
        type: "string",
        required: false,
      }
    },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, token }) => {
        const confirmUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/delete-account/confirm?token=${token}`;
        await sendDeleteAccountEmail(user.email, confirmUrl);
      },
      beforeDelete: async (user) => {
        await purgeUserData(user.id);
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const validPhases = ["preparation", "pregnancy", "post_delivery"];
      
      if (ctx.body && typeof ctx.body === "object" && "phase" in ctx.body) {
        const phase = (ctx.body as Record<string, unknown>).phase;
        if (phase && !validPhases.includes(String(phase))) {
          return {
            status: 400,
            body: {
              error: "Invalid phase. Must be one of: preparation, pregnancy, post_delivery"
            }
          };
        }
      }
    }),
  },
  plugins: [
    dash(),
    expo(),
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "forget-password") {
          await sendPasswordResetOTP(email, otp, 10);
        } else if (type === "email-verification") {
          await sendVerificationOTP(email, otp, 10);
        } else {
          // Default: send verification OTP
          await sendVerificationOTP(email, otp, 10);
        }
      },
      otpLength: 6,
      expiresIn: 600, // 10 minutes in seconds
    })
  ]
  // disabledPaths: ["/sign-up/email", "/sign-in/email"],
});