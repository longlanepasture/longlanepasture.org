import { audioNewsletters, newsletters } from "../../dynamic/newsletters";
import { mergeMetadata, URLify } from "../../lib/helpers";
import pkg from "../../package.json" with { type: "json" };
import { ContactUsLink } from "../components/ContactUsLink";
import { NavigationLink } from "../components/NavigationLink";
const { homepage } = pkg;

export const metadata = mergeMetadata({
	title: "Long Lane Pasture newsletters",
	description:
		"Every issue of the Long Lane Pasture newsletter since 2004: news from the Pasture, its wildlife and the volunteers who care for it.",
	alternates: {
		canonical: `${homepage}/newsletters/`,
	},
	openGraph: {
		images: [
			{
				url: `${homepage}/assets/newsletters-hero.webp`,
				alt: "Evening sun on the trees beside the meadow path and gate at Long Lane Pasture",
			},
		],
	},
});

/** "Autumn_winter 2014" → "Autumn/winter 2014" */
const formatDate = (date = ""): string => date.replace(/_/g, "/");

/** Year of the oldest issue, e.g. "2004" */
const firstYear = newsletters
	.map(({ date }) => date?.match(/\d{4}/)?.[0])
	.filter(Boolean)
	.sort()[0];

const audioFor = (issue?: string) =>
	audioNewsletters.find((audio) => audio.issue === issue);

export default () => (
	<article id="newsletters">
		<figure className="hero">
			<img
				src="/assets/newsletters-hero.webp"
				alt="Evening sun on the trees beside the meadow path and gate at Long Lane Pasture"
			/>
			<figcaption>
				<h2>
					Newsletters
					<a href="#newsletters" aria-label="Anchor link to Newsletters"></a>
				</h2>
			</figcaption>
		</figure>
		<p>
			News from the Pasture, its wildlife and the volunteers who care for it.
			Every issue since {firstYear} is here to read or download.
		</p>
		<p>
			To receive the newsletter by email, please <ContactUsLink />.
		</p>
		<ul className="link-list">
			{newsletters.map(({ issue, url, date }) => {
				const audio = audioFor(issue);
				return (
					<li key={url}>
						<a href={URLify(url)} target="_blank">
							{issue ? `Issue № ${issue}` : "Newsletter"}: {formatDate(date)}
						</a>
						{audio && (
							<audio
								src={audio.url}
								controls
								preload="none"
								style={{
									display: "block",
									height: 24,
									margin: ".5rem 0.75rem",
								}}
								aria-label={`Audio version of newsletter issue ${issue}`}
							/>
						)}
					</li>
				);
			})}
		</ul>
		<p>
			Read more about the{" "}
			<NavigationLink to="/history">history of the Pasture</NavigationLink>
		</p>
	</article>
);
