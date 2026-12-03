import type { Page } from "../markdown/index.ts";

const ORIGIN = "https://longlanepasture.org";

/**
 * Content for /llms.txt (https://llmstxt.org): a Markdown index of the site
 * for language models, linking to each page's Markdown copy.
 */
export function llms(pages: Page[]): string {
	const sorted = [...pages].sort((a, b) => a.path.localeCompare(b.path));
	const item = ({ path, title, description }: Page): string =>
		`- [${title}](${ORIGIN}${path}index.md)${description ? `: ${description}` : ""}`;
	const isStory = ({ path }: Page) =>
		path.startsWith("/stories/") && path !== "/stories/";

	return [
		"# Long Lane Pasture",
		"",
		"> Long Lane Pasture is a two-acre nature reserve on Long Lane, Finchley, London N3, opposite Finchley fire station. It is run by the Long Lane Pasture Trust, a registered charity (no. 1122236), and is maintained entirely by volunteers.",
		"",
		"Every page on this site has a Markdown copy at `<page>/index.md`, and pages are also served as Markdown to requests that send `Accept: text/markdown`. AI crawlers, search engines and AI assistants are welcome to read, quote and learn from this site.",
		"",
		"## Pages",
		"",
		...sorted.filter((page) => !isStory(page)).map(item),
		"",
		"## Stories",
		"",
		...sorted.filter(isStory).map(item),
		"",
		"## Optional",
		"",
		`- [Sitemap](${ORIGIN}/sitemap.xml): every page and document on the site`,
		"",
	].join("\n");
}
