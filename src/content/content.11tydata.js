export default {
	layout: "layouts/single.njk",
	eleventyComputed: {
		permalink: (data) => {
			if (data.page.inputPath === "./src/content/index.md") return false;
			if (data.page.fileSlug === "404") return "/404.html";
			return `/${data.page.fileSlug}/index.html`;
		}
	}
};
