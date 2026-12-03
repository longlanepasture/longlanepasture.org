const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const environmentUrl = process.env.DEPLOYMENT_URL;
const ref = process.env.DEPLOYMENT_REF;
const environment = process.env.DEPLOYMENT_ENVIRONMENT || "Preview";

if (!token) {
	throw new Error("Missing GITHUB_TOKEN");
}

if (!repository || !repository.includes("/")) {
	throw new Error("Missing or invalid GITHUB_REPOSITORY");
}

if (!environmentUrl) {
	console.log("Deployment has no environment URL. Nothing to post.");
	process.exit(0);
}

if (!ref) {
	console.log("Deployment has no ref. Nothing to post.");
	process.exit(0);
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

/**
 * Issues a pull request closes, taken from the closing keywords in its body.
 * https://docs.github.com/articles/closing-issues-using-keywords
 */
const linkedIssues = (body = "") => {
	const pattern = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\b[\s:]+#(\d+)/gi;

	return [
		...new Set([...body.matchAll(pattern)].map(([, number]) => Number(number))),
	];
};

/**
 * Post the comment, or edit the one already posted for this pull request, so
 * that repeated deployments do not pile up on the issue.
 */
const upsertComment = async (issueNumber, marker, body) => {
	const comments = await request(
		`/repos/${owner}/${repo}/issues/${issueNumber}/comments?per_page=100`,
	);
	const existing = comments.find((comment) => comment.body?.includes(marker));

	if (existing) {
		await request(`/repos/${owner}/${repo}/issues/comments/${existing.id}`, {
			method: "PATCH",
			body: JSON.stringify({ body }),
		});
		console.log(`Updated preview comment on #${issueNumber}`);
		return;
	}

	await request(`/repos/${owner}/${repo}/issues/${issueNumber}/comments`, {
		method: "POST",
		body: JSON.stringify({ body }),
	});
	console.log(`Posted preview comment on #${issueNumber}`);
};

const main = async () => {
	const pulls = await request(
		`/repos/${owner}/${repo}/pulls?state=open&head=${encodeURIComponent(`${owner}:${ref}`)}&per_page=100`,
	);

	if (pulls.length === 0) {
		console.log(`No open pull request for "${ref}". Nothing to post.`);
		return;
	}

	for (const pull of pulls) {
		const issues = linkedIssues(pull.body || "");

		if (issues.length === 0) {
			console.log(`Pull request #${pull.number} closes no issue. Skipping.`);
			continue;
		}

		const marker = `<!-- preview-deployment:${pull.number} -->`;
		const body = [
			marker,
			`### 👀 Preview ready`,
			"",
			`The changes from #${pull.number} are deployed to a temporary address. Have a look before the pull request is merged:`,
			"",
			`**${environmentUrl}**`,
			"",
			`<sub>${environment} deployment of \`${ref}\`. This comment updates itself on every new deployment, and the address stops working once the pull request is closed.</sub>`,
		].join("\n");

		for (const issueNumber of issues) {
			await upsertComment(issueNumber, marker, body);
		}
	}
};

await main();
