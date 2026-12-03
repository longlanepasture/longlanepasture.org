/**
 * Content negotiation: a request that prefers text/markdown to text/html
 * (as AI agents send) gets the page's Markdown copy, written at build time
 * next to its HTML (scripts/postbuild/markdown). Everyone else gets HTML.
 * Pages vary by Accept either way, so caches keep the two apart.
 */
export async function onRequest({ request, next, env }) {
	const url = new URL(request.url);
	const { pathname } = url;
	const isPage = pathname.endsWith("/") || !/\.[a-z0-9]+$/i.test(pathname);

	if (
		isPage &&
		["GET", "HEAD"].includes(request.method) &&
		!pathname.startsWith("/api/") &&
		prefersMarkdown(request.headers.get("Accept"))
	) {
		const markdown = await env.ASSETS.fetch(
			new URL(`${pathname.replace(/\/?$/, "/")}index.md`, url),
		);
		if (markdown.ok) {
			return new Response(request.method === "HEAD" ? null : markdown.body, {
				status: 200,
				headers: {
					"Content-Type": "text/markdown; charset=utf-8",
					"Cache-Control": "public, max-age=600",
					Vary: "Accept",
					Link: `<${url.origin}${pathname.replace(/\/?$/, "/")}>; rel="canonical"`,
				},
			});
		}
	}

	const response = await next();
	const type = response.headers.get("Content-Type") ?? "";
	if (pathname.endsWith(".md") && response.ok) {
		const headers = new Headers(response.headers);
		headers.set("Content-Type", "text/markdown; charset=utf-8");
		return new Response(response.body, { status: response.status, headers });
	}
	if (type.startsWith("text/html")) {
		const headers = new Headers(response.headers);
		headers.append("Vary", "Accept");
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers,
		});
	}
	return response;
}

/**
 * Whether the Accept header ranks text/markdown above text/html: by q-value,
 * and on a tie by which comes first. "text/markdown",
 * "text/markdown, text/html" and "text/markdown, text/html;q=0.9" say yes;
 * a browser's "text/html,...,*\/*;q=0.8" says no.
 */
export function prefersMarkdown(accept) {
	if (!accept) {
		return false;
	}
	const ranks = new Map();
	accept.split(",").forEach((part, index) => {
		const [type, ...params] = part.trim().toLowerCase().split(";");
		const q = params
			.map((param) => param.trim())
			.find((param) => param.startsWith("q="));
		const weight = q ? Number(q.slice(2)) || 0 : 1;
		if (!ranks.has(type.trim())) {
			ranks.set(type.trim(), { weight, index });
		}
	});
	const markdown = ranks.get("text/markdown");
	if (!markdown || markdown.weight <= 0) {
		return false;
	}
	const html =
		ranks.get("text/html") ?? ranks.get("text/*") ?? ranks.get("*/*");
	if (!html) {
		return true;
	}
	return (
		markdown.weight > html.weight ||
		(markdown.weight === html.weight && markdown.index < html.index)
	);
}
