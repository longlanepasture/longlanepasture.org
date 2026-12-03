import { glob } from "glob";
import { NodeHtmlMarkdown } from "node-html-markdown";
import { parse } from "node-html-parser";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { navigation } from "../../../dynamic/navigation/index.ts";

const ORIGIN = "https://longlanepasture.org";

/**
 * Elements that mean nothing as text: scripts, decoration, controls and embeds.
 */
const REMOVE = [
	"script",
	"style",
	"noscript",
	"template",
	"svg",
	"iframe",
	"form",
	"button",
	"[aria-hidden='true']",
	"a[aria-label^='Anchor link']",
].join(",");

/**
 * The site's header and footer pages, as links to their Markdown copies.
 * The copy holds only <main>, so without this an agent that lands on one page
 * has no way to the rest of the site.
 */
function navigationSection(current: string): string {
	const links = navigation
		.filter(({ nav, footer }) => nav || footer)
		.filter(({ path }) => path.startsWith("/") && path !== current)
		.map(({ name, path }) => `- [${name}](${ORIGIN}${path}index.md)`);
	return [
		"## Navigation",
		"",
		...links,
		"",
		`Full index of the site: ${ORIGIN}/llms.txt`,
	].join("\n");
}

const markdown = new NodeHtmlMarkdown({
	maxConsecutiveNewlines: 2,
	useLinkReferenceDefinitions: false,
});

/**
 * Write a Markdown copy of every page (out/<page>/index.md), for agents that
 * ask for text/markdown, and point to it from the page's <head>.
 * The middleware in functions/_middleware.js serves it.
 */
export type Page = { path: string; title: string; description: string };

export async function markdownPages(out: string): Promise<Page[]> {
	const pages = await glob("**/index.html", {
		cwd: out,
		// out/404 is removed by the postbuild.
		ignore: ["404/**"],
	});
	const converted = await Promise.all(pages.map((page) => convert(out, page)));
	return converted.filter((page): page is Page => page !== null);
}

async function convert(out: string, page: string): Promise<Page | null> {
	const file = join(out, page);
	const html = await readFile(file, "utf8");
	const document = parse(html);
	const main = document.querySelector("main");
	if (!main) {
		return null;
	}

	const path = `/${relative(out, dirname(file))}/`.replace(/\/+/g, "/");
	const title = document.querySelector("title")?.text.trim() ?? "";
	const description =
		document
			.querySelector("meta[name='description']")
			?.getAttribute("content")
			?.trim() ?? "";

	main.querySelectorAll(REMOVE).forEach((element) => element.remove());
	// A table's caption becomes a paragraph above it: Markdown tables have none.
	main.querySelectorAll("table").forEach((table) => {
		const caption = table.querySelector("caption");
		if (caption) {
			table.insertAdjacentHTML("beforebegin", `<p>${caption.innerHTML}</p>`);
			caption.remove();
		}
	});
	// Absolute links, so the Markdown still works away from the site.
	main.querySelectorAll("[href],[src]").forEach((element) => {
		for (const name of ["href", "src"]) {
			const value = element.getAttribute(name);
			if (value?.startsWith("/") && !value.startsWith("//")) {
				element.setAttribute(name, ORIGIN + value);
			} else if (value?.startsWith("#")) {
				element.setAttribute(name, ORIGIN + path + value);
			}
		}
	});

	const frontMatter = [
		"---",
		`title: ${JSON.stringify(title)}`,
		description && `description: ${JSON.stringify(description)}`,
		`url: ${ORIGIN}${path}`,
		"---",
	]
		.filter(Boolean)
		.join("\n");
	const body = markdown.translate(main.innerHTML).trim();
	await writeFile(
		join(dirname(file), "index.md"),
		`${frontMatter}\n\n${body}\n\n---\n\n${navigationSection(path)}\n`,
	);

	const link = `<link rel="alternate" type="text/markdown" href="${path}index.md"/>`;
	if (!html.includes(link)) {
		await writeFile(file, html.replace("</head>", `${link}</head>`));
	}
	return { path, title, description };
}
