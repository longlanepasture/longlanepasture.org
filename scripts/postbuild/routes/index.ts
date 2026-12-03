/**
 * Which requests run Pages Functions (functions/). Every page goes through
 * the Markdown middleware; static files skip it, so they cost no invocation.
 */
export async function routes(): Promise<string> {
	return JSON.stringify(
		{
			version: 1,
			include: ["/*"],
			exclude: [
				"/_next/*",
				"/assets/*",
				"/filing/*",
				"/favicon.ico",
				"/humans.txt",
				"/llms.txt",
				"/ai.txt",
				"/.well-known/*",
				"/robots.txt",
				"/sitemap.xml",
				"/site.webmanifest",
				"/horizontalline.svg",
			],
		},
		null,
		"\t",
	);
}
