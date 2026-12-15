export default function (eleventyConfig) {
	eleventyConfig.addPassthroughCopy({ "public": "/" });

	eleventyConfig.addFilter("isoDate", (value) => String(value).replaceAll("/", "-"));

	eleventyConfig.addCollection("sections", (collectionApi) =>
		collectionApi
			.getFilteredByGlob("./src/content/*.md")
			.filter((item) => item.data.Template === "single")
			.sort((a, b) => Number(a.data.Nav) - Number(b.data.Nav))
	);

	eleventyConfig.addCollection("siteMetadata", (collectionApi) =>
		collectionApi.getFilteredByGlob("./src/content/index.md")
	);

	return {
		dir: {
			input: "src",
			output: "_site",
			includes: "_includes",
			data: "_data"
		},
		markdownTemplateEngine: "njk",
		htmlTemplateEngine: "njk",
		templateFormats: ["md", "njk"]
	};
}
