const baseUrl = import.meta.env.BASE_URL.endsWith("/")
	? import.meta.env.BASE_URL
	: `${import.meta.env.BASE_URL}/`;

function buildMediaUrl(folder: "images" | "videos", filePath: string): string {
	const cleanPath = filePath
		.split("/")
		.filter(
			(segment) => segment.length > 0 && segment !== "." && segment !== "..",
		)
		.map(encodeURIComponent)
		.join("/");

	return `${baseUrl}media/${folder}/${cleanPath}`;
}

export const MEDIA_PATHS = {
	images: `${baseUrl}media/images`,
	videos: `${baseUrl}media/videos`,
} as const;

export function mediaImage(filePath: string): string {
	return buildMediaUrl("images", filePath);
}

export function mediaVideo(filePath: string): string {
	return buildMediaUrl("videos", filePath);
}
