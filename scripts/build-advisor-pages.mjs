import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = `${root}dist/public`;
const template = readFileSync(`${outDir}/index.html`, "utf8");
const { advisors, domainMappings } = JSON.parse(
  readFileSync(`${root}client/src/data/advisors.json`, "utf8"),
);

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const slugs = [...new Set(Object.values(domainMappings))].filter((slug) => advisors[slug]);

for (const slug of slugs) {
  const a = advisors[slug];
  const title = `${a.name} | Mortgage Advisor | ${a.city}, ${a.stateAbbr} | NEO Home Loans | NMLS #${a.nmls}`;
  const description = `${a.name} is a Mortgage Advisor with NEO Home Loans in ${a.city}, ${a.state}. NMLS #${a.nmls}. ${a.yearsExperience} years of experience helping homebuyers with personalized mortgage strategies. Specializing in ${a.specialties.slice(0, 3).join(", ")}.`;
  const keywords = `${a.name}, mortgage advisor, ${a.city}, ${a.state}, NEO Home Loans, NMLS ${a.nmls}, ${a.specialties.join(", ")}, home loans, mortgage strategy`;
  const image = /^https?:\/\//.test(a.headshot) ? a.headshot : "";

  const canonicalDomain = Object.keys(domainMappings).find(
    (d) => domainMappings[d] === slug && !d.startsWith("www.") && !d.includes(".vercel.app") && !d.startsWith("localhost"),
  );

  const ogTags = [
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    canonicalDomain ? `<meta property="og:url" content="https://${canonicalDomain}/" />` : "",
    image ? `<meta property="og:image" content="${esc(image)}" />` : "",
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
  ]
    .filter(Boolean)
    .join("\n    ");

  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<meta name="keywords"[^>]*>/, `<meta name="keywords" content="${esc(keywords)}" />`)
    .replace("</head>", `    ${ogTags}\n  </head>`);

  writeFileSync(`${outDir}/${slug}.html`, html);
}

console.log(`Wrote ${slugs.length} advisor pages: ${slugs.map((s) => `${s}.html`).join(", ")}`);
