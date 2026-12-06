import serverless from "serverless-http";
import app from "../src/app";

// Keep the request body untouched so Express can verify Stripe's signature.
export const handler = serverless(app);
