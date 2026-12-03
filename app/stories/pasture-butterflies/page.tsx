import { mergeMetadata } from "../../../lib/helpers";
import pkg from "../../../package.json" with { type: "json" };
import { NavigationLink } from "../../components/NavigationLink";
const { homepage } = pkg;

const NEWSLETTER = "/assets/newsletters/llp-newsletter51-autumn-2026.pdf";

export const metadata = mergeMetadata({
	title: "Pasture butterflies",
	description:
		"Donald Lyven on a hot summer that brought 20 butterfly species to Long Lane Pasture, including the first marbled whites to emerge there.",
	alternates: {
		canonical: `${homepage}/stories/pasture-butterflies/`,
	},
	openGraph: {
		images: [
			{
				url: `${homepage}/assets/stories/pasture-butterflies-marbled-white.webp`,
				alt: "A marbled white butterfly resting on a thistle leaf",
			},
		],
	},
});

export default () => (
	<article id="pasture-butterflies">
		<h2>Pasture butterflies</h2>
		<p className="tagline">
			By Donald Lyven. From the{" "}
			<a
				href={NEWSLETTER}
				target="_blank"
				aria-label="Read the full Long Lane Pasture Newsletter No. 51, Autumn 2026"
			>
				Long Lane Pasture Newsletter No. 51
			</a>
			, Autumn 2026
		</p>
		<figure className="feature-image">
			<img
				src="/assets/stories/pasture-butterflies-marbled-white.webp"
				alt="A marbled white butterfly resting on a thistle leaf"
				width={812}
				height={457}
			/>
			<figcaption>Marbled white. Photo by Donald Lyven.</figcaption>
		</figure>
		<p>
			The grassed areas of the Pasture turned straw colour early on as the high
			temperatures and lack of rain from May gripped the nation. One effect
			noted was that all the summer grassland butterfly species seemed to emerge
			around the same week in July! Usually there is a definite staggered
			emergence of the various species over June and July, but this year they
			all appeared together.
		</p>
		<p>
			For the first time, in the last 25 years I’ve been noting butterflies on
			the Pasture, marbled whites were emerging, rather than just a few seen
			passing through! The full list for the summer was: Peacock, red admiral,
			brimstone, orange tip, holly blue, green-veined white, comma, speckled
			wood, large white, small white, meadow brown, large skipper, ringlet,
			marbled white, small copper, small skipper, painted lady, Essex skipper,
			gate keeper, & common blue. That’s 20!
		</p>
		<figure className="feature-image">
			<img
				src="/assets/stories/pasture-butterflies-common-blue.webp"
				alt="A common blue butterfly with wings half open on a blade of grass"
				width={812}
				height={457}
				loading="lazy"
			/>
			<figcaption>Common blue. Photo by Donald Lyven.</figcaption>
		</figure>
		<p>
			It was concerning there were no small tortoiseshells seen. It does not
			mean there were none, it’s just that I didn’t see any where usually they
			are spotted. I also assume purple hairstreaks were about in the large
			climbing oak, as they were seen last year and would have laid eggs, so
			presumably they hatched this year, but as they live in the tops of the
			trees, none were seen, despite the many minutes I spent looking up
			whenever I passed by.
		</p>
		<figure className="feature-image">
			<img
				src="/assets/stories/pasture-butterflies-painted-lady.webp"
				alt="A painted lady butterfly with open orange and black wings on thistle buds"
				width={812}
				height={457}
				loading="lazy"
			/>
			<figcaption>Painted lady. Photo by Donald Lyven.</figcaption>
		</figure>
		<p>
			Seeing the spectacular painted lady butterflies on the Pasture was a
			bonus. It will be interesting to see what effect the hot summer will have
			on next year’s sightings. It could make for bumper year, or the opposite,
			if caterpillars struggled to find enough to eat with the desiccated flora
			on offer.
		</p>
		<p>
			Read more news from the Pasture in the{" "}
			<a href={NEWSLETTER} target="_blank">
				full Autumn 2026 newsletter
			</a>
			.
		</p>
		<p className="end">
			<i>
				<NavigationLink to="stories">More stories</NavigationLink>
			</i>
		</p>
	</article>
);
