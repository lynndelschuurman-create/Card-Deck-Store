import serverless from "serverless-http";

type NetlifyRuntime = typeof globalThis & {
  Netlify?: { env?: { get(name: string): string | undefined } };
};

type LambdaResponse = {
  statusCode: number;
  headers?: Record<string, string | number | string[]>;
  multiValueHeaders?: Record<string, string[]>;
  body?: string;
  isBase64Encoded?: boolean;
};

let expressHandler: Promise<ReturnType<typeof serverless>> | undefined;

function getHandler() {
  // The hosted bundle does not include the local development log formatter.
  process.env.NODE_ENV = "production";
  // The native Functions runtime can expose the branch connection on Netlify.env.
  // Load Express after the runtime is ready because its database pool is created on import.
  const databaseUrl = (globalThis as NetlifyRuntime).Netlify?.env?.get("NETLIFY_DB_URL");
  if (databaseUrl) process.env.NETLIFY_DB_URL = databaseUrl;

  // Bundle the workspace's TypeScript dependencies into a portable CommonJS app at build time.
  expressHandler ??= import("../dist/netlify-app.cjs").then(({ default: bundle }) =>
    serverless(bundle.default),
  );
  return expressHandler;
}

export default async function deckApi(request: Request, context: { ip?: string }) {
  const url = new URL(request.url);
  const internalPath = "/.netlify/functions/deck-api";
  const path = url.pathname === internalPath
    ? "/api"
    : url.pathname.startsWith(internalPath + "/")
      ? "/api" + url.pathname.slice(internalPath.length)
      : url.pathname;
  const query: Record<string, string[]> = Object.create(null);
  for (const [name, value] of url.searchParams) (query[name] ??= []).push(value);

  try {
    const handler = await getHandler();
    // Forward the exact bytes; parsing Stripe's JSON here would invalidate its signature.
    const body = request.body === null ? undefined : Buffer.from(await request.arrayBuffer());
    const result = await handler({
      path,
      httpMethod: request.method,
      headers: Object.fromEntries(request.headers),
      multiValueQueryStringParameters: query,
      body: body?.toString("base64") ?? "",
      isBase64Encoded: body !== undefined,
      requestContext: { identity: { sourceIp: context.ip ?? "127.0.0.1" } },
    }, {}) as LambdaResponse;

    const headers = new Headers();
    for (const [name, value] of Object.entries(result.headers ?? {})) {
      for (const entry of Array.isArray(value) ? value : [value]) {
        headers.append(name, String(entry));
      }
    }
    for (const [name, values] of Object.entries(result.multiValueHeaders ?? {})) {
      headers.delete(name);
      for (const entry of values) headers.append(name, entry);
    }

    // Purchase lookups are dynamic and must not be cached.
    headers.set("cache-control", "no-store");
    const noBody = request.method === "HEAD" || [204, 205, 304].includes(result.statusCode);
    const responseBody = noBody ? null
      : result.isBase64Encoded ? Uint8Array.from(Buffer.from(result.body ?? "", "base64"))
      : result.body ?? "";
    return new Response(responseBody, { status: result.statusCode, headers });
  } catch (error) {
    const category = error instanceof Error && error.message.startsWith("No database is configured")
      ? "database-not-configured"
      : "runtime-error";
    console.error("Deck service unavailable:", category);
    return Response.json({ error: "Deck service unavailable" }, { status: 503 });
  }
}
