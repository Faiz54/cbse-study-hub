import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
	const base = "http://localhost:3000";
	return [
		{ url: `${base}/`, changeFrequency: "weekly", priority: 1 },
		{ url: `${base}/subjects`, changeFrequency: "weekly", priority: 0.9 },
		{ url: `${base}/resources/rd-sharma` },
		{ url: `${base}/resources/ts-grewal` },
		{ url: `${base}/resources/ncert` },
		{ url: `${base}/exams/sample-papers` },
		{ url: `${base}/exams/pyqs` },
		{ url: `${base}/exams/marking-schemes` },
		{ url: `${base}/extras/notes` },
		{ url: `${base}/extras/formula-sheets` },
		{ url: `${base}/extras/resources` },
	];
}
