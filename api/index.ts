const ROUTES: Record<string, string> = {
  "/openai": "https://openai.com",
  "/groq": "https://groq.com",
  "/huggingface": "https://huggingface.co",
  "/openrouter": "https://openrouter.ai",
  "/anthropic": "https://anthropic.com",
  "/google": "https://googleapis.com",
  "/zai": "https://z.ai",
};

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "*",
          "Access-Control-Allow-Headers": "*",
        },
      });
    }

    const url = new URL(request.url);
    const prefix = Object.keys(ROUTES).find((p) => url.pathname.startsWith(p));

    if (!prefix) {
      return new Response("Unknown provider prefix", { status: 404 });
    }

    const targetUrl = ROUTES[prefix] + url.pathname.slice(prefix.length) + url.search;
    const headers = new Headers(request.headers);
    headers.delete("host");

    const init: RequestInit & { duplex?: string } = {
      method: request.method,
      headers,
    };

    if (request.body && request.method !== "GET" && request.method !== "HEAD") {
      init.body = request.body;
      init.duplex = "half";
    }

    const res = await fetch(targetUrl, init);
    const resHeaders = new Headers(res.headers);
    resHeaders.set("Access-Control-Allow-Origin", "*");

    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: resHeaders,
    });
  },
};
