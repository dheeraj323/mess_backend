import "dotenv/config";

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 3000),
  HOST: process.env.HOST ?? "0.0.0.0",
  DATABASE_URL: process.env.DATABASE_URL!,
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "*",
  AUTH_SECRET_TOKEN: process.env.AUTH_SECRET_TOKEN ?? "default-secret-token",
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID ?? "rzp_test_dummykeyid",
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET ?? "rzp_test_dummykeysecret",
};