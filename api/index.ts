const u = (sub: string, host: string) => `https://${sub ? sub + "." : ""}${host}`;

const ROUTES: Record<string, string> = {
  // Основные провайдеры
  "/openai": u("api", "openai.com"),
  "/anthropic": u("api", "anthropic.com"),
  "/google": u("generativelanguage", "googleapis.com"),
  "/groq": u("api", "groq.com"),
  "/huggingface": u("router", "huggingface.co"),
  "/deepseek": u("api", "deepseek.com"),
  "/qwen": u("dashscope-intl", "aliyuncs.com"),
  "/mistral": u("api", "mistral.ai"),
  "/zai": u("api", "z.ai"),

  // Агрегаторы и роутеры из вашего списка
  "/openrouter": u("", "openrouter.ai"),
  "/iteracompute": u("api", "iteracompute.com"),
  "/ofox": u("api", "ofox.ai"),
  "/orcarouter": u("api", "orcarouter.ai"),
  "/sandbase": u("api", "sandbase.ai"),
  "/tokenharbor": u("", "tokenharbor.ai"),
  "/unorouter": u("api", "unorouter.com"),
  "/freemodel": u("", "freemodel.in"),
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
