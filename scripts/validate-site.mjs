import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const outputDirectory = path.resolve("_site");
const siteUrl = "https://www.lucas-cueff.com";
const preview = process.env.SITE_ENV === "preview";
const pathPrefix = normalizePathPrefix(process.env.SITE_PATH_PREFIX || "/");
const failures = [];
let checkedReferences = 0;

function normalizePathPrefix(value) {
	const segments = value.split("/").filter(Boolean);
	return segments.length ? `/${segments.join("/")}/` : "/";
}

function assert(condition, message) {
	if (!condition) failures.push(message);
}

async function walk(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const files = await Promise.all(entries.map(async (entry) => {
		const entryPath = path.join(directory, entry.name);
		return entry.isDirectory() ? walk(entryPath) : [entryPath];
	}));
	return files.flat();
}

const absoluteFiles = await walk(outputDirectory);
const files = absoluteFiles.map((file) => path.relative(outputDirectory, file).split(path.sep).join("/"));
const fileSet = new Set(files);
const expectedFiles = [
	"index.html",
	"404.html",
	"intro/index.html",
	"formation/index.html",
	"experience/index.html",
	"contact/index.html",
	"info/index.html",
	"robots.txt",
	"sitemap.xml",
	"files/gallery.png",
	"themes/dimension/images/qr_code.jpg",
	"themes/dimension/assets/css/main.css",
	"themes/dimension/assets/css/accessibility.css",
	"themes/dimension/assets/js/main.js"
];

for (const file of expectedFiles) assert(fileSet.has(file), `Missing published file: ${file}`);
for (const file of files) {
	assert(!file.toLowerCase().endsWith(".pdf"), `PDF must not be published: ${file}`);
	assert(!file.startsWith("migration/"), `Legacy backup must not be published: ${file}`);
}
assert(!fileSet.has("content/index.html"), "Metadata-only content index must not be published");

const htmlFiles = files.filter((file) => file.endsWith(".html"));
for (const file of htmlFiles) {
	const html = await readFile(path.join(outputDirectory, file), "utf8");
	assert(html.includes('<html lang="fr">'), `${file}: missing French language declaration`);
	assert(html.includes('name="viewport"'), `${file}: missing viewport metadata`);
	assert(html.includes(`${pathPrefix}themes/dimension/assets/css/main.css`), `${file}: incorrect stylesheet path`);

	const robots = html.match(/<meta name="robots" content="([^"]+)"/);
	assert(robots, `${file}: missing robots metadata`);
	if (preview) assert(robots?.[1] === "noindex,nofollow", `${file}: preview must be noindex,nofollow`);
	if (!preview && file === "404.html") assert(robots?.[1] === "noindex,nofollow", "404 page must be noindex,nofollow");

	const pageUrl = file.endsWith("index.html") ? file.slice(0, -"index.html".length) : file;
	const pageBase = new URL(pageUrl, `https://validation.local${pathPrefix}`);
	const references = html.matchAll(/(?:href|src)="([^"]+)"/g);
	for (const [, reference] of references) {
		if (!reference || /^(?:#|\?|data:|javascript:|mailto:|tel:)/i.test(reference)) continue;
		const url = new URL(reference, pageBase);
		if (url.origin !== "https://validation.local") continue;
		const pathname = decodeURIComponent(url.pathname);
		assert(pathname.startsWith(pathPrefix), `${file}: reference escapes path prefix: ${reference}`);
		if (!pathname.startsWith(pathPrefix)) continue;

		let publishedPath = pathname.slice(pathPrefix.length);
		if (!publishedPath || publishedPath.endsWith("/")) publishedPath += "index.html";
		if (!fileSet.has(publishedPath) && !path.extname(publishedPath)) publishedPath += "/index.html";
		assert(fileSet.has(publishedPath), `${file}: broken internal reference ${reference} (${publishedPath})`);
		checkedReferences++;
	}
}

const homepage = await readFile(path.join(outputDirectory, "index.html"), "utf8");
const sectionIds = ["intro", "formation", "experience", "contact", "info"];
let previousPosition = -1;
for (const id of sectionIds) {
	const position = homepage.indexOf(`<article id="${id}"`);
	assert(position > previousPosition, `Homepage section missing or out of order: ${id}`);
	assert(homepage.includes(`href="#${id}"`), `Homepage navigation missing: #${id}`);
	previousPosition = position;
}
assert(homepage.includes(`<link rel="canonical" href="${siteUrl}/">`), "Homepage canonical URL must target the production root");
assert(homepage.includes(`${pathPrefix}themes/dimension/images/qr_code.jpg`), "Homepage QR code path is invalid");

const robotsTxt = await readFile(path.join(outputDirectory, "robots.txt"), "utf8");
if (preview) {
	assert(robotsTxt.includes("Disallow: /"), "Preview robots.txt must disallow crawling");
	assert(!robotsTxt.includes("Sitemap:"), "Preview robots.txt must not advertise a sitemap");
}
else {
	assert(robotsTxt.includes("Allow: /"), "Production robots.txt must allow crawling");
	assert(robotsTxt.includes(`Sitemap: ${siteUrl}/sitemap.xml`), "Production robots.txt has an invalid sitemap URL");
}

const sitemap = await readFile(path.join(outputDirectory, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
for (const pathName of ["/", "/intro/", "/formation/", "/experience/", "/contact/", "/info/"]) {
	assert(sitemapUrls.includes(`${siteUrl}${pathName}`), `Sitemap entry missing: ${pathName}`);
}
for (const url of sitemapUrls) assert(url.startsWith("https://"), `Sitemap entry is not HTTPS: ${url}`);

if (failures.length) {
	console.error(failures.map((failure) => `FAIL: ${failure}`).join("\n"));
	process.exitCode = 1;
}
else {
	console.log(`PASS: ${htmlFiles.length} HTML pages, ${files.length} published files, and ${checkedReferences} internal references validated in ${preview ? "preview" : "production"} mode.`);
}
