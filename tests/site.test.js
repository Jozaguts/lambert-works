import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = () => readFileSync("dist/index.html", "utf8");
const slugs = ["handyman-plymouth-meeting-pa", "drywall-repair-plymouth-meeting-pa", "basement-remodeling-plymouth-meeting-pa", "deck-patio-repair-whitemarsh-conshohocken", "wood-deck-staining-plymouth-meeting-pa", "basement-ceiling-painting-plymouth-meeting-pa", "trim-carpentry-repair-plymouth-meeting-pa"];

test("home ships readable content, one H1 and one main without JavaScript", () => {
  const html = home();
  assert.match(html, /<h1[^>]*>\s*Handyman in Plymouth Meeting, PA\s*<\/h1>/);
  assert.equal((html.match(/<main[\s>]/g) || []).length, 1);
  assert.match(html, /href="\/blog\/drywall-repair-plymouth-meeting-pa\/"/);
  assert.match(html, /<title>Handyman in Plymouth Meeting, PA \| LambertWorks<\/title>/);
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.ok(description.length <= 160);
  assert.match(description, /free estimate/i);
  assert.doesNotMatch(html, /unpkg.com\/cally/);
});

for (const slug of slugs) {
  test(`${slug} ships its own complete article and canonical`, () => {
    const html = readFileSync(`dist/blog/${slug}/index.html`, "utf8");
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.equal((html.match(/<main[\s>]/g) || []).length, 1);
    assert.match(html, /Request a local estimate/);
    assert.match(html, new RegExp(`rel="canonical" href="https://lambertworks.us/blog/${slug}/"`));
    assert.match(html, /"@type":"BlogPosting"/);
    const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
    assert.ok(description.length <= 160);
  });
}

test("existing drywall guide improves estimate preparation with cited sources", () => {
  const html = readFileSync("dist/blog/drywall-repair-plymouth-meeting-pa/index.html", "utf8");
  assert.match(html, /rel="canonical" href="https:\/\/lambertworks\.us\/blog\/drywall-repair-plymouth-meeting-pa\/"/);
  assert.match(html, /How to share photos for a drywall estimate/);
  assert.match(html, /in normal lighting/);
  assert.match(html, /leftover paint label or container/);
  assert.match(html, /Write “unknown” instead of guessing/);
  assert.match(html, /photos describe visible conditions; they do not diagnose the cause/i);
  assert.match(html, /they do not diagnose hidden conditions/);
  assert.ok(html.includes("finishing-decorating-gypsum-panels-white-paper-en-J2010.pdf"));
  assert.ok(html.includes("sw-article-tips-for-touch-ups"));
  assert.ok(html.includes("assessing-water-damage-to-gypsum-board-ga-231-2025-pdf-download"));
  for (const label of ["USG:", "Sherwin-Williams:", "Gypsum Association:"]) {
    assert.ok(html.includes("target=\"_blank\" rel=\"noopener noreferrer\">" + label));
  }
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.ok(description.length >= 70 && description.length <= 160);
  assert.doesNotMatch(description, /call today/i);
  assert.equal(slugs.length, 7);
});

const topicPhrases = {
  "handyman-plymouth-meeting-pa": "honey-do list repairs",
  "drywall-repair-plymouth-meeting-pa": "drywall repair",
  "basement-remodeling-plymouth-meeting-pa": "basement wall repair and finishing",
  "deck-patio-repair-whitemarsh-conshohocken": "deck and patio repair",
  "wood-deck-staining-plymouth-meeting-pa": "wood deck staining",
  "basement-ceiling-painting-plymouth-meeting-pa": "basement ceiling painting",
  "trim-carpentry-repair-plymouth-meeting-pa": "trim and carpentry repair",
};
const decode = (value) => value.replaceAll("&quot;", "\"").replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">");

test("each guide closes with its own topic, not a fixed drywall sentence", () => {
  const closings = new Set();
  for (const slug of slugs) {
    const html = readFileSync(`dist/blog/${slug}/index.html`, "utf8");
    const closing = decode(html.split("Request a local estimate</h2>")[1].match(/<p[^>]*>(.*?)<\/p>/)[1].replaceAll("<!-- -->", ""));
    assert.ok(closing.toLowerCase().includes(topicPhrases[slug]), `${slug} closing misses its topic: ${closing}`);
    assert.match(closing, /The contact form prepares an email/);
    if (slug !== "drywall-repair-plymouth-meeting-pa") assert.doesNotMatch(closing, /drywall/i, `${slug} closing mentions drywall`);
    closings.add(closing);
  }
  assert.equal(closings.size, slugs.length);
});

test("hero alt describes the photo and does not credit it to a LambertWorks project", () => {
  const alts = new Set();
  for (const slug of slugs) {
    const html = readFileSync(`dist/blog/${slug}/index.html`, "utf8");
    const alt = decode(html.match(/<img[^>]+fetchPriority="high"[^>]*>/i)[0].match(/alt="([^"]*)"/)[1]);
    assert.ok(alt.length >= 30, `${slug} hero alt is too short`);
    assert.doesNotMatch(alt, /LambertWorks|project by/i, `${slug} hero alt claims provenance`);
    alts.add(alt);
  }
  assert.equal(alts.size, slugs.length);
});

test("sitemap lastmod matches each guide dateModified", () => {
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  for (const slug of slugs) {
    const html = readFileSync(`dist/blog/${slug}/index.html`, "utf8");
    const dateModified = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/)[1];
    const entry = sitemap.match(new RegExp(`<url>\\s*<loc>https://lambertworks.us/blog/${slug}/</loc>([\\s\\S]*?)</url>`))[1];
    assert.equal(entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1], dateModified, `${slug} lastmod`);
  }
});

test("hero uses responsive modern images, explicit dimensions and high priority", () => {
  const html = home();
  const hero = html.match(/<img[^>]+fetchPriority="high"[^>]*>/i)?.[0];
  assert.ok(hero);
  assert.match(hero, /srcSet="[^"]+\.webp/);
  assert.match(hero, /width="\d+"/);
  assert.match(hero, /height="\d+"/);
  assert.match(html, /rel="preload" as="image"/);
});

test("deployment runs the same complete build", () => {
  const pkg = JSON.parse(readFileSync("package.json"));
  assert.match(pkg.scripts.deploy, /^pnpm build &&/);
});

test("all links have destinations and icon links have names", () => {
  for (const link of home().match(/<a\s[^>]*>/g) || []) {
    assert.match(link, /href="[^"]+"/);
    assert.doesNotMatch(link, /href="#!"/);
  }
  assert.match(home(), /aria-label="Visit LambertWorks on Instagram"/);
});

test("contact inputs have accessible labels", () => {
  for (const input of home().match(/<input\s[^>]*>/g) || []) {
    assert.match(input, /aria-label="[^"]+"/);
  }
});

test("fonts are self-hosted and every image has dimensions and responsive sources", () => {
  assert.doesNotMatch(home(), /fonts\.googleapis\.com/);
  for (const path of ["dist/index.html", ...slugs.map((slug) => `dist/blog/${slug}/index.html`)]) {
    const html = readFileSync(path, "utf8");
    for (const img of html.match(/<img\s[^>]*>/g) || []) {
      assert.match(img, /width="\d+"/);
      assert.match(img, /height="\d+"/);
      assert.match(img, /srcSet="[^"]+\.webp/);
    }
  }
});

test("static HTML includes route CSS before JavaScript runs", () => {
  assert.match(home(), /<link rel="stylesheet" href="\/assets\/Home-[^"]+\.css"/);
});

test("hero offers AVIF with a WebP fallback", () => {
  assert.match(home(), /<source[^>]+type="image\/avif"[^>]+srcSet="[^"]+\.avif/);
});

test("home and honey-do guide have distinct titles, headings and intent", () => {
  const article = readFileSync("dist/blog/handyman-plymouth-meeting-pa/index.html", "utf8");
  const title = (html) => html.match(/<title>([^<]*)<\/title>/)[1];
  assert.notEqual(title(home()), title(article));
  assert.equal(title(article), "Honey-Do List Repairs in Plymouth Meeting, PA | LambertWorks");
  assert.match(article, /<h1[^>]*>\s*Honey-Do List Repairs in Plymouth Meeting, PA\s*<\/h1>/);
  assert.match(article, /Organize your home repair list/);
});

test("global CSS avoids duplicate and unused theme bundles", () => {
  const href = home().match(/href="(\/assets\/index-[^"]+\.css)"/)[1];
  assert.ok(readFileSync(`dist${href}`).byteLength < 80000);
});

test("local landing explains services, coverage and the actual email contact flow", () => {
  const html = home();
  assert.match(html, /Drywall, painting, carpentry and home repairs/);
  assert.match(html, /Plymouth Meeting, Blue Bell and Skippack, PA/);
  assert.match(html, /href="#services"[^>]*>\s*See Repair Services/);
  assert.match(html, /opens your email app/);
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.match(description, /estimate by email/);
  assert.doesNotMatch(description, /call today/);
  assert.ok(description.length >= 70 && description.length <= 160);
});

test("service links use existing guides rather than duplicate city pages", () => {
  const services = home().split('id="services"')[1].split('id="faq"')[0];
  for (const slug of ["handyman-plymouth-meeting-pa", "drywall-repair-plymouth-meeting-pa", "basement-remodeling-plymouth-meeting-pa", "deck-patio-repair-whitemarsh-conshohocken", "trim-carpentry-repair-plymouth-meeting-pa"]) {
    assert.ok(services.includes(`href="/blog/${slug}/"`), `Missing service guide: ${slug}`);
  }
});

const guideIndex = () => readFileSync("dist/blog/index.html", "utf8");

test("guide index ships its own H1, title, description and canonical", () => {
  const html = guideIndex();
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.equal((html.match(/<main[\s>]/g) || []).length, 1);
  assert.match(html, /<h1[^>]*>\s*Home Repair Guides\s*<\/h1>/);
  assert.match(html, /<title>Home Repair Guides for Local Homeowners \| LambertWorks<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/lambertworks\.us\/blog\/"/);
  assert.match(html, /property="og:url"\s+content="https:\/\/lambertworks\.us\/blog\/"/);
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.ok(description.length >= 70 && description.length <= 160);
  assert.notEqual(description, home().match(/name="description"\s+content="([^"]+)"/)[1]);
  assert.doesNotMatch(html, /"@type":"BlogPosting"/);
  assert.doesNotMatch(html.split("</head>")[0], /rel="preload" as="image"/, "home hero preload leaked into the index");
  for (const img of html.match(/<img\s[^>]*>/g) || []) {
    assert.match(img, /width="\d+"/);
    assert.match(img, /height="\d+"/);
    assert.match(img, /srcSet="[^"]+\.webp/);
  }
});

test("guide index links every guide and is linked from the home and each guide", () => {
  const main = guideIndex().split(/<main[\s>]/)[1].split("</main>")[0];
  for (const slug of slugs) {
    assert.ok(main.includes(`href="/blog/${slug}/"`), `Index misses guide: ${slug}`);
  }
  const guides = home().split('id="blog"')[1].split('id="services"')[0];
  assert.match(guides, /href="\/blog\/"/);
  for (const slug of slugs) {
    const html = readFileSync(`dist/blog/${slug}/index.html`, "utf8");
    assert.match(html.split("<article")[1], /href="\/blog\/"/, `${slug} misses the index link`);
  }
});

test("sitemap lists the guide index", () => {
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/lambertworks\.us\/blog\/<\/loc>/);
});

test("deck staining guide answers readiness questions with cited sources", () => {
  const html = readFileSync("dist/blog/wood-deck-staining-plymouth-meeting-pa/index.html", "utf8");
  assert.match(html, /<h1[^>]*>\s*Wood Deck Staining Near Plymouth Meeting, PA\s*<\/h1>/);
  assert.match(html, /<title>Wood Deck Staining Plymouth Meeting, PA \| LambertWorks<\/title>/);
  assert.match(html, /"datePublished":"2026-09-17","dateModified":"2026-12-08"/);
  assert.match(html, /Is the deck dry enough to stain\?/);
  assert.match(html, /When can you stain a deck around Plymouth Meeting\?/);
  assert.match(html, /why old finish peels/);
  assert.match(html, /chromated arsenicals/);
  assert.match(html, /LambertWorks works mainly in Plymouth Meeting, Blue Bell and Skippack/);
  assert.match(html, /ask about availability/);
  for (const url of [
    "buildingadvisor.com/wp-content/uploads/2015/04/USDA-Deck-Finishing.pdf",
    "epa.gov/ingredients-used-pesticide-products/chromated-arsenicals-cca",
    "sherwin-williams.com/homeowners/applying-deck-stain",
    "benjaminmoore.com/en-us/interior-exterior-paints-stains/how-to-advice/exteriors/stain-a-deck",
    "cabotstain.com/en/how-to/protect-and-maintain/how-to-best-protect-your-deck",
  ]) assert.ok(html.includes(url), `Missing source: ${url}`);
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.ok(description.length >= 70 && description.length <= 160);
  assert.match(description, /free estimate/);
  for (const img of html.split("<article")[1].match(/<img\s[^>]*>/g)) {
    assert.doesNotMatch(img.match(/alt="([^"]*)"/)[1], /project|prepared for staining/i, "alt claims a job or a purpose");
  }
});

test("deck and patio repair guide answers safety questions with cited sources", () => {
  const html = readFileSync("dist/blog/deck-patio-repair-whitemarsh-conshohocken/index.html", "utf8");
  assert.match(html, /<h1[^>]*>\s*Deck and Patio Repair Near Plymouth Meeting, PA\s*<\/h1>/);
  assert.match(html, /<title>Deck Repair Near Plymouth Meeting, PA \| LambertWorks<\/title>/);
  assert.match(html, /"datePublished":"2026-05-09","dateModified":"2026-12-10"/);
  assert.match(html, /How to check deck wood for rot/);
  assert.match(html, /Check where the deck attaches to the house/);
  assert.match(html, /Patio repair: which concrete cracks matter/);
  assert.match(html, /Do you need a permit to repair a deck\?/);
  assert.match(html, /LambertWorks works mainly in Plymouth Meeting, Blue Bell and Skippack/);
  assert.match(html, /ask about availability/);
  assert.match(html, /href="\/blog\/wood-deck-staining-plymouth-meeting-pa\/"/);
  for (const url of [
    "nadra.org/wp-content/uploads/2023/05/NADRA_DSM_Checklist.pdf",
    "nadra.org/deck-safety",
    "iccsafe.org/building-safety-journal/bsj-technical/is-your-deck-safely-connected-to-your-house",
    "sakrete.com/blog/post/diagnosing-and-repairing-cracks-in-concrete/",
    "pacodeandbulletin.gov/Display/pacode",
  ]) assert.ok(html.includes(url), `Missing source: ${url}`);
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.ok(description.length >= 70 && description.length <= 160);
  assert.match(description, /estimate/);
});

test("basement guide separates cosmetic wall repair from specialist work and cites sources", () => {
  const html = readFileSync("dist/blog/basement-remodeling-plymouth-meeting-pa/index.html", "utf8");
  assert.match(html, /<h1[^>]*>\s*Basement Wall Repair and Finishing Near Plymouth Meeting, PA\s*<\/h1>/);
  assert.match(html, /<title>Basement Wall Repair Plymouth Meeting, PA \| LambertWorks<\/title>/);
  assert.match(html, /"datePublished":"2026-05-09","dateModified":"2026-12-12"/);
  assert.match(html, /What basement wall repair means for LambertWorks/);
  assert.match(html, /Check moisture before you finish a basement/);
  assert.match(html, /Plan for radon before finishing/);
  assert.match(html, /What to send before requesting a basement estimate/);
  assert.match(html, /LambertWorks works mainly in Plymouth Meeting, Blue Bell and Skippack/);
  assert.match(html, /ask about availability/);
  const main = html.match(/<main[\s\S]*<\/main>/)[0];
  assert.doesNotMatch(main, /Lafayette Hill|Norristown|Whitemarsh/);
  assert.doesNotMatch(main, /LambertWorks handles basement remodeling/);
  assert.match(html, /href="\/blog\/basement-ceiling-painting-plymouth-meeting-pa\/"/);
  for (const url of [
    "epa.gov/indoor-air-quality-iaq/remodeling-your-home-and-indoor-air-quality",
    "epa.gov/mold/brief-guide-mold-moisture-and-your-home",
  ]) assert.ok(html.includes(url), `Missing source: ${url}`);
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.ok(description.length >= 70 && description.length <= 160);
  assert.match(description, /estimate/);
});

test("trim and carpentry guide sets scope, safety limits and cites sources", () => {
  const html = readFileSync("dist/blog/trim-carpentry-repair-plymouth-meeting-pa/index.html", "utf8");
  assert.match(html, /<h1[^>]*>\s*Trim and Carpentry Repair Near Plymouth Meeting, PA\s*<\/h1>/);
  assert.match(html, /<title>Trim Repair Carpenter Plymouth Meeting, PA \| LambertWorks<\/title>/);
  assert.match(html, /"datePublished":"2026-12-16","dateModified":"2026-12-16"/);
  assert.match(html, /Why trim gaps open in winter/);
  assert.match(html, /How to check exterior trim for rot/);
  assert.match(html, /Painted trim in a home built before 1978/);
  assert.match(html, /possible asbestos, or wiring, gas lines or pipes/);
  assert.match(html, /What to send for a carpentry estimate/);
  assert.match(html, /LambertWorks works mainly in Plymouth Meeting, Blue Bell and Skippack/);
  const main = html.match(/<main[\s\S]*<\/main>/)[0];
  assert.doesNotMatch(main, /licensed|insured|warranty|\$\d/i);
  for (const url of [
    "web.mit.edu/parmstr/Public/NRCan/CanBldgDigests/cbd244_e.html",
    "web.mit.edu/parmstr/Public/NRCan/CanBldgDigests/cbd111_e.html",
    "nadra.org/wp-content/uploads/2023/05/NADRA_DSM_Checklist.pdf",
    "epa.gov/lead/renovation-repair-and-painting-program-do-it-yourselfers",
  ]) assert.ok(html.includes(url), `Missing source: ${url}`);
  for (const source of [
    "handyman-plymouth-meeting-pa",
    "deck-patio-repair-whitemarsh-conshohocken",
  ]) {
    const inbound = readFileSync(`dist/blog/${source}/index.html`, "utf8");
    assert.match(inbound, /href="\/blog\/trim-carpentry-repair-plymouth-meeting-pa\/"/, `${source} misses the inbound link`);
  }
  const description = html.match(/name="description"\s+content="([^"]+)"/)[1];
  assert.ok(description.length >= 70 && description.length <= 160);
});

test("home does not present unverified hero counts or generic testimonials as proof", () => {
  const html = home();
  assert.doesNotMatch(html, /Years on the Job|>250\+</);
  assert.doesNotMatch(html, /The drywall repair blended in cleanly/);
});
