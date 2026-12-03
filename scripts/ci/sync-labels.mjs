import { readFile } from "node:fs/promises";
import { parse } from "yaml";

const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;

if (!token) {
	throw new Error("Missing GITHUB_TOKEN");
}

if (!repository || !repository.includes("/")) {
	throw new Error("Missing or invalid GITHUB_REPOSITORY");
}

const [owner, repo] = repository.split("/");

const request = async (path, options = {}) => {
	const response = await fetch(`https://api.github.com${path}`, {
		...options,
		headers: {
			Authorization: `Bearer ${token}`,
			Accept: "application/vnd.github+json",
			"X-GitHub-Api-Version": "2022-11-28",
			"Content-Type": "application/json",
			...(options.headers || {}),
		},
	});

	if (!response.ok) {
		const body = await response.text();
		throw new Error(`${response.status} ${response.statusText}: ${body}`);
	}

	if (response.status === 204) {
		return null;
	}

	return response.json();
};

const labels = parse(
	await readFile(new URL("../../.github/labels.yml", import.meta.url), "utf8"),
);

for (const { name, color, description } of labels) {
	// Quote colours in labels.yml: YAML reads an unquoted 5319e7 as a number.
	if (typeof color !== "string" || !/^[0-9a-f]{6}$/i.test(color)) {
		throw new Error(
			`Label "${name}" has color ${JSON.stringify(color)}; use a quoted 6-digit hex string, like "5319e7"`,
		);
	}

	try {
		await request(
			`/repos/${owner}/${repo}/labels/${encodeURIComponent(name)}`,
			{
				method: "PATCH",
				body: JSON.stringify({ new_name: name, color, description }),
			},
		);
		console.log(`Updated label "${name}"`);
	} catch (error) {
		if (!String(error.message).startsWith("404")) {
			throw error;
		}

		await request(`/repos/${owner}/${repo}/labels`, {
			method: "POST",
			body: JSON.stringify({ name, color, description }),
		});
		console.log(`Created label "${name}"`);
	}
}
