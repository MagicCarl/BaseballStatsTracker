import en from "../../messages/en.json";

/**
 * A Markdown copy of the home page, for AI tools that ask for Markdown instead
 * of HTML. Served at /index.md, and at / when the request sends
 * `Accept: text/markdown` (see src/proxy.ts).
 *
 * Built from the same English strings the page renders, so it can't drift from
 * the page when the copy changes. Section order follows src/app/page.tsx and
 * src/app/LandingClient.tsx.
 */

const SITE = "https://www.baseballstatstracker.com";
const t = en.marketing.landing;
type Key = keyof typeof t;

/** Turns the page's rich-text tags into Markdown. */
function md(text: string): string {
  return text
    .replace(/<b>(.*?)<\/b>/g, "**$1**")
    .replace(/<em>(.*?)<\/em>/g, "*$1*")
    .replace(/<(red|green)>(.*?)<\/\1>/g, "$2")
    .replace(/<featuresLink>(.*?)<\/featuresLink>/g, `[$1](${SITE}/features)`)
    .replace(/<pricingLink>(.*?)<\/pricingLink>/g, `[$1](${SITE}/pricing)`)
    .replace(/<learnLink>(.*?)<\/learnLink>/g, `[$1](${SITE}/learn/gamechanger-alternatives)`)
    .replace(/<\/?[a-zA-Z]+>/g, "");
}

const s = (k: Key) => md(t[k]);
const list = (keys: Key[]) => keys.map((k) => `- ${s(k)}`).join("\n");
const range = (prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${prefix}${i + 1}` as Key);

export function buildHomeMarkdown(): string {
  const compare = range("cmpGet", 7)
    .map((get, i) => `| ${s(get)} | ${s(`cmpRep${i + 1}` as Key)} |`)
    .join("\n");

  const faq = range("faqQ", 6)
    .map((q, i) => `### ${s(q)}\n\n${s(`faqA${i + 1}` as Key)}`)
    .join("\n\n");

  return `# Baseball Stats Tracker

${s("heroLine1")} ${s("heroLine2")} ${s("heroLine3")}

**${s("subtitle")}**

${s("noSubs")}

[${s("tryFreeCta")}](${SITE}/signup) · [${s("ctaPrimary")}](${SITE}/pricing)

## ${s("hook1")} ${s("hook2")}

${s("hookBody")}

## ${s("introHeadline")}

${s("introP1")}

${s("introP2")}

### ${s("introSub1")}

${s("introP3")}

${s("introP4")}

${s("introP5")}

### ${s("introSub2")}

${s("introP6")}

${s("introP7")}

${s("introP8")}

## ${s("offerH2")}

${s("offerSub")}

| ${s("colGet")} | ${s("colReplaces")} |
| --- | --- |
${compare}

### ${s("mathH3")}

- ${s("mathLine1")}
- ${s("mathLine2")}
- ${s("mathLine3")}

${s("mathBody")}

## ${s("seoH2")}

${s("seoBody")}

### ${s("cardLiveTitle")}

${s("cardLiveDesc")}

### ${s("cardBattingTitle")}

${s("cardBattingDesc")}

### ${s("cardSprayTitle")}

${s("cardSprayDesc")}

### ${s("cardSplitsTitle")}

${s("cardSplitsDesc")}

## ${s("levelsH2")}

### ${s("levelLLTitle")}

${s("levelLLDesc")}

### ${s("levelTravelTitle")}

${s("levelTravelDesc")}

### ${s("levelHSTitle")}

${s("levelHSDesc")}

## ${s("faqH2")}

${faq}

## ${s("urgencyH2")}

${list(range("urgencyBullet", 3))}

${s("urgencyClose")}

## ${s("oneTimePurchase")}

${list(["planUnlimited", "planLiveScoring", "planSync", "planSpray", "planBox", "planRoster", "planSplits"])}

${list(range("closeBullet", 3))}

[${s("tryFreeCta")}](${SITE}/signup)

${s("tryFreeNote")}

[${s("ctaPrimary")}](${SITE}/pricing)

## More

- [Features](${SITE}/features)
- [Pricing](${SITE}/pricing)
- [Compare apps](${SITE}/compare)
- [FAQ](${SITE}/faq)
- [GameChanger alternatives](${SITE}/learn/gamechanger-alternatives)
- [Privacy policy](${SITE}/privacy)
- [Site summary for AI tools (llms.txt)](${SITE}/llms.txt)
`;
}
