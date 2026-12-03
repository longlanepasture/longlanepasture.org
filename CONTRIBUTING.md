# Contributing

This project is open to contributions. Please read the following guidelines and the [Code of Conduct](./CODE_OF_CONDUCT.md) before contributing.

## Report an Issue

Report bugs or request features via the [Issues tab](https://github.com/longlanepasture/longlanepasture.org/issues/new/choose). Please include as much detail as possible. We will review it and respond as soon as possible.

There are four templates to choose from:

| Template               | Use it for                                                          |
| ---------------------- | ------------------------------------------------------------------- |
| 🐛 Bug report          | Something on the website is broken or looks wrong                   |
| 📝 Content update      | Text, photos, opening times, newsletters and other content          |
| 💡 Idea or improvement | A new feature or a change worth discussing first                    |
| 🤖 AI-assisted change  | A small, self-contained change you would like handled automatically |

## AI-assisted changes

An issue opened with the 🤖 **AI-assisted change** template is picked up by an automated assistant. It reads the issue, and either asks clarifying questions as a comment on the issue, or makes the change on a side branch and opens a pull request that closes the issue. Answering its questions in a comment starts it again.

Once Cloudflare Pages has built the branch, a second automation posts the preview address back on the issue, so the change can be reviewed in a browser before it is merged.

A few things worth knowing:

- Only people with write access to the repository can start the assistant. Labelling an existing issue `ai-task` also starts it.
- Every run waits for a maintainer to approve it in the repository's Actions tab. Read the issue and all of its comments before approving: the assistant acts on everything written there, including comments from people outside the project.
- It only ever opens a pull request. A human still reviews, approves and merges.
- Keep the requests small. Anything larger is better raised as an 💡 Idea and discussed first.
- It runs in the `ai-task` environment, which must have required reviewers set. Store `ANTHROPIC_API_KEY` as a secret of that environment, not as a repository secret.

## Knowledge Prerequisites

This project uses [Next.js](https://nextjs.org/) as a static build. Please refer to the Next.js documentation for more information.

## Prepare the environment

To get started, clone the repository and instal dependencies

```bash
npm i
```

During your work you can use the following commands:

| Command            | Description                      |
| ------------------ | -------------------------------- |
| `npm run dev`      | Start the development server     |
| `npm run build` †  | Build the static website         |
| `npm start`        | Serve the static website locally |
| `npm run format` † | Format the code.                 |

> † This process is also automated in the CI pipeline.

## Create Changes

- Refer to the [structure of this repository](#structure-of-this-repository) to add structured content.
- We don't observe any specific coding standards, but please ensure your code is readable and maintainable. Try to use best practices.
- Test your changes locally.
- Before committing, run `npm run build` to ensure the static build works without errors.
- If you make any style changes, please check in different rendering contexts (e.g. mobile, desktop) and different rendering conditions (e.g. light, dark mode).

## Submit a PR

- Create a new branch for your changes.
- Commit descriptive messages and submit a Pull Request (PR).
- Clearly describe your changes and ensure the PR is ready for review. Screenshots are welcome.

## Deploy Changes

The deployment process is automated. Side branches are deployed to dedicated preview environments. Once the PR is merged, the changes are deployed to the production environment.

---

## Structure of this repository

We try to use out-of-the-box Next.js features as much as possible. The structure of this repository is as follows:

- **app**: Contains the Next.js application.
- **src**: Contains the source data for some lists needed in the application.
- **dynamic**: Contains dynamically built modules. Dynamically built files are excluded from source control.
- **public**: Contains static files (some are dynamically built).
- **scripts**: Contains scripts for building the dynamic assets and scripts.

### Directories used for some automated build include:

These directories are used for automated build of modules later consumed by the application. Naming conventions are important, as they are used in the build scripts. Please adhere to the naming conventions.

- `assets/newsletters`: `llp-newsletter<NUMBER>-<MONTH>-<YEAR>.pdf`
- `assets/volunteers`: `<NAME>.jpg`
- Other `assets/*` files and directories are not structured in any specific way.

### Sitemap

Sitemap is generated automatically and includes all pages in "app" directory, as well as all PDF files under "public/assets/" directory.
