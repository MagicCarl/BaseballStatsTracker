import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/layout/Footer";

const URL = "https://www.baseballstatstracker.com/learn/iscore-vs-baseball-stats-tracker";
const PUBLISHED = "2026-11-27";
const MODIFIED = "2026-11-27";

export const metadata: Metadata = {
  title: { absolute: "iScore vs Baseball Stats Tracker: Honest Comparison" },
  description:
    "iScore vs Baseball Stats Tracker: scorebook depth, pitching stats, exports, live viewing for family, and what each costs. Where each app wins.",
  keywords: [
    "iScore vs Baseball Stats Tracker",
    "iScore alternative",
    "iScore baseball review",
    "iScore vs GameChanger",
    "baseball scorebook app",
    "baseball stats app comparison",
  ],
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    url: URL,
    title: "iScore vs Baseball Stats Tracker: Honest Comparison",
    description:
      "Scorebook depth, pitching stats, exports and live family viewing, compared honestly. Where iScore wins and where a $39 browser app does.",
    images: ["/og-image.png"],
    publishedTime: PUBLISHED,
    modifiedTime: MODIFIED,
  },
  twitter: {
    card: "summary_large_image",
    title: "iScore vs Baseball Stats Tracker",
    description:
      "Scorebook depth, pitching stats, exports and live family viewing, compared honestly.",
    images: ["/og-image.png"],
  },
};

const faqs = [
  {
    q: "Is iScore better than Baseball Stats Tracker?",
    a: "For a dedicated scorekeeper who wants a traditional scorebook, pitch type and speed, and detailed exports, yes: iScore is deeper. Baseball Stats Tracker is simpler to score from a phone, runs in any browser, and lets family follow live with a free link. Pick iScore for depth and Baseball Stats Tracker for simplicity and free family viewing.",
  },
  {
    q: "Is iScore free?",
    a: "The iScore Baseball and Softball app is free to download on iPhone, iPad and Android. Some features are paid add-ons, such as a team website at $19.99 per team per year, and family members pay extra to follow games live on iScorecast. Baseball Stats Tracker is $39 once, and the live share link for family is free.",
  },
  {
    q: "Does Baseball Stats Tracker track pitching stats like iScore?",
    a: "Yes. Pick who's pitching while the other team bats, and Baseball Stats Tracker works out each pitcher's innings pitched, hits, runs, earned runs, walks, strikeouts and pitch count from the plays you score, with season ERA and WHIP. iScore goes further: it tracks pitch type and speed, and wins, losses and saves.",
  },
  {
    q: "Can family watch the game live?",
    a: "Both apps let family follow along. With Baseball Stats Tracker, you tap Share and anyone with the link sees the live scoreboard, box score and play-by-play in a browser, with no account and no charge. iScore uses iScorecast, and viewers pay extra for it.",
  },
  {
    q: "Which app has better exports?",
    a: "iScore. It emails stats and scorebooks in Excel, CSV, HTML and PDF formats. Baseball Stats Tracker exports season batting stats to CSV.",
  },
];

const rows: [string, string, string][] = [
  ["Price", "$39 once, everything included", "Free download; paid add-ons"],
  ["Where it runs", "Any browser: iPhone, Android, iPad, laptop", "iPhone, iPad and Android apps"],
  ["Live scoring", "Yes, tap each at-bat", "Yes, scorebook-style"],
  ["Family follows live", "Free share link, no account needed", "iScorecast; viewers pay extra"],
  ["Batting stats (AVG, OBP, SLG, OPS)", "Yes, automatic", "Yes, part of 500+ stats"],
  ["Pitching stats (IP, ERA, K, pitch count)", "Yes, worked out from the plays you score", "Yes, plus wins, losses and saves"],
  ["Pitch tracking", "Result and location on a strike zone", "Location, type and speed"],
  ["Spray charts", "Yes, per game and season", "Yes"],
  ["Exports", "Season batting stats to CSV", "Excel, CSV, HTML and PDF"],
  ["Learning curve", "Built for a parent scoring one-handed", "More to learn; built for detail"],
  ["Works for softball", "Yes", "Yes"],
];

export default function IScoreVsPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-gray-950">
      <ArticleSchema
        headline="iScore vs Baseball Stats Tracker: Honest Comparison"
        crumb="iScore vs Baseball Stats Tracker"
        url={URL}
        published={PUBLISHED}
        modified={MODIFIED}
        faqs={faqs}
      />
      <MarketingHeader />
      <main className="mx-auto max-w-3xl px-5 py-10 text-gray-800 dark:text-gray-200">
        <Breadcrumb label="iScore vs Baseball Stats Tracker" />
        <h1 className="text-4xl leading-snug font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
          iScore vs Baseball Stats Tracker
        </h1>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">By Carl Andrews · Updated November 2026</p>

        <p className="mt-6 text-lg text-gray-600 dark:text-gray-300">
          Full disclosure: we make Baseball Stats Tracker. iScore has been around for
          years and is one of the deepest scorekeeping apps there is, so this
          comparison is honest about where it wins. The short version: iScore is built
          for the scorekeeper who wants every detail of a traditional scorebook.
          Baseball Stats Tracker is built for the parent or coach who wants live
          scoring, automatic stats and a link family can open, without much to learn.
        </p>

        <Section title="Head to head">
          <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-300 dark:border-gray-700">
                  <th className="py-2 pr-3 font-semibold text-gray-900 dark:text-white"><span className="sr-only">Feature</span></th>
                  <th className="py-2 pr-3 font-semibold text-blue-600 dark:text-blue-400">Baseball Stats Tracker</th>
                  <th className="py-2 font-semibold text-gray-900 dark:text-white">iScore</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, us, them]) => (
                  <tr key={label} className="border-b border-gray-100 align-top dark:border-gray-800">
                    <td className="py-2 pr-3 font-medium text-gray-900 dark:text-white">{label}</td>
                    <td className="py-2 pr-3">{us}</td>
                    <td className="py-2">{them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            iScore details come from iScore&apos;s own site and App Store listing as of
            November 2026. Check them before you decide, since features and prices change.
          </p>
        </Section>

        <Section title="What you actually pay">
          <p>
            iScore is free to download, which makes it look like the cheaper option.
            The costs show up in two places. Some features are paid add-ons, such as a
            team website at $19.99 per team per year. And when grandparents want to
            follow a game live, they pay to watch on iScorecast.
          </p>
          <p>
            Baseball Stats Tracker is $39 once. That covers unlimited teams, seasons and
            games, and the live link family opens is free for everyone who has it. You
            can score your first full game free before you pay anything.
          </p>
        </Section>

        <Section title="Pick iScore if…">
          <ul className="list-inside list-disc space-y-1">
            <li>You&apos;re the team scorekeeper and want a traditional scorebook on a screen.</li>
            <li>You want pitch type and speed, plus wins, losses and saves, on top of pitching stats.</li>
            <li>You need PDF scorebooks or Excel exports to hand to a league or coach.</li>
            <li>You don&apos;t mind learning a deeper app to get all that detail.</li>
          </ul>
        </Section>

        <Section title="Pick Baseball Stats Tracker if…">
          <ul className="list-inside list-disc space-y-1">
            <li>You want to score from the bleachers with one thumb and little to learn.</li>
            <li>You want family to follow live with a free link, no app and no account.</li>
            <li>You want batting and pitching stats, spray charts and box scores worked out for you.</li>
            <li>You switch between a phone, a tablet and a laptop and want it to work in any browser.</li>
          </ul>
          <p className="mt-3">
            Both apps track pitching stats like innings, ERA and pitch count. If you
            want the deepest possible scorebook, iScore is the better choice. If you want
            the simplest way to score from the bleachers,{" "}
            <Link href="/signup" className="text-blue-600 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
              score your first game free
            </Link>{" "}
            and see which one fits how you score.
          </p>
        </Section>

        <FaqBlock faqs={faqs} />
        <CtaCard />
        <RelatedLinks />
      </main>
      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl leading-snug font-bold text-gray-900 dark:text-white">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

function MarketingHeader() {
  return (
    <header className="border-b border-gray-200/70 dark:border-gray-800">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
        <Link href="/" className="text-lg font-bold text-gray-900 dark:text-white">Baseball Stats Tracker</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/features" className="text-gray-600 hover:underline dark:text-gray-300">Features</Link>
          <Link href="/pricing" className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700">Get Started</Link>
        </div>
      </div>
    </header>
  );
}

function Breadcrumb({ label }: { label: string }) {
  return (
    <nav className="mb-6 text-sm text-gray-500 dark:text-gray-400">
      <Link href="/" className="hover:underline">Home</Link> <span aria-hidden>/</span>{" "}
      <Link href="/learn" className="hover:underline">Learn</Link> <span aria-hidden>/</span> {label}
    </nav>
  );
}

function FaqBlock({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <>
      <h2 className="mt-12 text-2xl leading-snug font-bold text-gray-900 dark:text-white">Frequently asked questions</h2>
      <div className="mt-4 space-y-6">
        {faqs.map((f) => (
          <div key={f.q}>
            <h3 className="font-semibold text-gray-900 dark:text-white">{f.q}</h3>
            <p className="mt-1 text-gray-600 dark:text-gray-300">{f.a}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function CtaCard() {
  return (
    <div className="mt-12 rounded-2xl bg-gray-900 p-8 text-center dark:bg-gray-800">
      <p className="text-2xl leading-snug font-bold text-white">One payment. Every season.</p>
      <p className="mt-2 text-gray-300">Live scoring, automatic stats, spray charts. $39 once, no subscription.</p>
      <Link href="/pricing" className="mt-5 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">
        Get Instant Access — $39
      </Link>
    </div>
  );
}

function RelatedLinks() {
  return (
    <div className="mt-10 flex flex-wrap gap-4 text-sm text-blue-600 dark:text-blue-400">
      <Link href="/compare" className="hover:underline">→ Full app comparison</Link>
      <Link href="/learn/best-baseball-stats-apps" className="hover:underline">→ Best baseball stats apps</Link>
      <Link href="/learn/gamechanger-vs-baseball-stats-tracker" className="hover:underline">→ GameChanger vs Baseball Stats Tracker</Link>
    </div>
  );
}

function ArticleSchema({
  headline, crumb, url, published, modified, faqs,
}: {
  headline: string; crumb: string; url: string; published: string; modified: string;
  faqs: { q: string; a: string }[];
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline,
            datePublished: published,
            dateModified: modified,
            author: { "@type": "Person", name: "Carl Andrews" },
            publisher: {
              "@type": "Organization",
              name: "Baseball Stats Tracker",
              logo: { "@type": "ImageObject", url: "https://www.baseballstatstracker.com/logo.png", width: 512, height: 512 },
            },
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://www.baseballstatstracker.com" },
              { "@type": "ListItem", position: 2, name: "Learn", item: "https://www.baseballstatstracker.com/learn" },
              { "@type": "ListItem", position: 3, name: crumb, item: url },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]),
      }}
    />
  );
}
