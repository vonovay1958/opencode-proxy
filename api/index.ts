const ROUTES: Record<string, string> = {
  // Основные провайдеры
  "/openai": "https://openai.com",
  "/anthropic": "https://anthropic.com",
  "/google": "https://googleapis.com",
  "/groq": "https://groq.com",
  "/huggingface": "https://huggingface.co",
  "/deepseek": "https://deepseek.com",
  "/qwen": "https://aliyuncs.com",
  "/mistral": "https://mistral.ai",
  "/zai": "https://z.ai",

  // Агрегаторы и роутеры из вашего списка
  "/openrouter": "https://openrouter.ai",
  "/iteracompute": "https://api.iteracompute.com",
  "/ofox": "https://api.ofox.ai",
  "/orcarouter": "https://api.orcarouter.ai",
  "/sandbase": "https://api.sandbase.ai",
  "/tokenharbor": "https://tokenharbor.ai",
  "/unorouter": "https://api.unorouter.com",
  "/freemodel": "https://freemodel.in",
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
