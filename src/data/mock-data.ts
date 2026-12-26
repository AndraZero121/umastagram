import { mediaImage, mediaVideo } from "#/lib/media";

export type PostAspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export interface UserProfile {
	username: string;
	displayName: string;
	bio: string;
	badge?: string;
	avatarSrc?: string;
	avatarPosition?: string;
	followersCount: number;
	followingCount: number;
}

export interface PostComment {
	id: string;
	username: string;
	text: string;
	timeAgo: string;
	avatarSrc?: string;
	avatarPosition?: string;
	mediaSrc?: string;
	mediaAlt?: string;
	mediaIsGif?: boolean;
	replyToUsername?: string;
	replies?: PostComment[];
}

export interface PostMediaItem {
	src: string;
	isVideo?: boolean;
	alt?: string;
}

export interface PostMockupData {
	id: string;
	username: string;
	subtitle?: string;
	title?: string;
	description: string;
	hashtag: string;
	timeAgo: string;
	initialLikes: number;
	initialShares: number;
	initialComments: PostComment[];
	placeholderLabel: string;
	aspectRatio: PostAspectRatio;
	avatarSrc?: string;
	avatarPosition?: string;
	imageSrc?: string;
	imageAlt?: string;
	mediaItems?: PostMediaItem[];
	videoSrc?: string;
	mediaFilter?: string;
	mediaFilterStyle?: string;
	mediaZoom?: number;
	location?: string;
	musicLabel?: string;
	allowComments?: boolean;
	hideLikeCount?: boolean;
	hideCommentCount?: boolean;
	isReel?: boolean;
}

export const CURRENT_USER_USERNAME = "torena-san";

export const USER_PROFILES: Record<string, UserProfile> = {
	"torena-san": {
		username: "torena-san",
		displayName: "Torena",
		badge: "Trainer",
		bio: "Trainer di Tracen Academy. Mengabadikan momen latihan dan keseharian para Umamusume di Umastagram.",
		avatarSrc: mediaImage("torena-avatar.jpg"),
		avatarPosition: "object-[50%_22%]",
		followersCount: 1280,
		followingCount: 42,
	},
	curren_chan: {
		username: "curren_chan",
		displayName: "Curren Chan",
		badge: "Cute",
		bio: "Halo semua~ Di sini tempat berbagi momen imut sehari-hari ✨ Jangan lupa kasih suka ya! >///<",
		avatarSrc: mediaImage("curren-chan-avatar.jpg"),
		avatarPosition: "object-[50%_32%]",
		followersCount: 124500,
		followingCount: 38,
	},
	smart_falcon_umadol: {
		username: "smart_falcon_umadol",
		displayName: "Smart Falcon",
		badge: "Umadol",
		bio: "Umadol nomor satu di lintasan dirt! ☆ Dukung terus live dan latihan harian Falco di sini ya~",
		avatarSrc: mediaImage("smart-falcon-avatar.png"),
		avatarPosition: "object-[50%_20%]",
		followersCount: 89300,
		followingCount: 54,
	},
	manhattan_cafe: {
		username: "manhattan_cafe",
		displayName: "Manhattan Cafe",
		bio: "Secangkir kopi hitam di sore yang tenang... bersama seseorang yang selalu menemani.",
		avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		followersCount: 41200,
		followingCount: 19,
	},
	agnes_tachyon_lab: {
		username: "agnes_tachyon_lab",
		displayName: "Agnes Tachyon",
		badge: "Lab",
		bio: "Peneliti batas kecepatan Umamusume. Guinea Pig diharapkan datang tepat waktu untuk uji coba berikutnya.",
		avatarSrc: mediaImage("agnes-tachyon-avatar.jpg"),
		avatarPosition: "object-[50%_28%]",
		followersCount: 67800,
		followingCount: 12,
	},
	riceshower: {
		username: "riceshower",
		displayName: "Rice Shower",
		bio: "Rice mau terus berusaha supaya semua orang bisa tersenyum... 💙🌹",
		avatarSrc: mediaImage("rice-shower-avatar.png"),
		avatarPosition: "object-[50%_24%]",
		followersCount: 95400,
		followingCount: 27,
	},
	mihonobourbon67: {
		username: "mihonobourbon67",
		displayName: "Mihono Bourbon",
		bio: "Status: aktif. Target utama: mencapai posisi pertama di setiap lintasan sesuai protokol latihan.",
		avatarSrc: mediaImage("mihono-bourbon-avatar.jpg"),
		avatarPosition: "object-[50%_24%]",
		followersCount: 53600,
		followingCount: 14,
	},
	kitasan_black: {
		username: "kitasan_black",
		displayName: "Kitasan Black",
		badge: "UmaReels",
		bio: "Wasshoi!! Selalu semangat lari dan bikin semua orang ceria! 🔥",
		avatarSrc: mediaImage("kitasan-black-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		followersCount: 112300,
		followingCount: 64,
	},
	tokaiteio_hachimi: {
		username: "tokaiteio_hachimi",
		displayName: "Tokai Teio",
		badge: "Hachimi",
		bio: "Hachimi, hachimi, hachimi~ Aku bakal jadi juara tak terkalahkan seperti Kaichou! 🍯✨",
		avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
		avatarPosition: "object-[50%_25%]",
		followersCount: 143200,
		followingCount: 41,
	},
	mejiro_mcqueen: {
		username: "mejiro_mcqueen",
		displayName: "Mejiro McQueen",
		badge: "Mejiro",
		bio: "Berusaha menjaga martabat keluarga Mejiro di setiap lintasan... dan tentu saja bukan karena kebanyakan makan kue desuwa!",
		avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		followersCount: 131800,
		followingCount: 33,
	},
	specialweek_japan: {
		username: "specialweek_japan",
		displayName: "Special Week",
		badge: "Japan",
		bio: "Dari Hokkaido untuk menjadi Umamusume nomor satu di Jepang! Jangan lupa makan nasi yang banyak! 🍚✨",
		avatarSrc: mediaImage("special-week-avatar.png"),
		avatarPosition: "object-[50%_24%]",
		followersCount: 118900,
		followingCount: 49,
	},
	nicenature: {
		username: "nicenature",
		displayName: "Nice Nature",
		bio: "Ya gini-gini aja sih, jangan terlalu berharap tinggi ya... mampir dulu kalau mau minum teh hangat. 🍵",
		avatarSrc: mediaImage("nice-nature-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		followersCount: 98700,
		followingCount: 28,
	},
	matikanetannhauser: {
		username: "matikanetannhauser",
		displayName: "Matikanetannhauser",
		badge: "Mambo",
		bio: "Mambo~ Ei ei mun! Tetap ceria walau kadang ceroboh sedikit! 🎶",
		avatarSrc: mediaImage("matikanetannhauser-avatar.png"),
		avatarPosition: "object-[50%_30%]",
		followersCount: 84500,
		followingCount: 52,
	},
	symboli_rudolf: {
		username: "symboli_rudolf",
		displayName: "Symboli Rudolf",
		badge: "OSIS",
		bio: "Ketua OSIS Tracen Academy. Semoga hari-harimu selalu sejalan dengan dedikasi dan semangat.",
		avatarSrc: mediaImage("symboli-rudolf-avatar.jpg"),
		avatarPosition: "object-[50%_24%]",
		followersCount: 156400,
		followingCount: 18,
	},
	airgroove: {
		username: "airgroove",
		displayName: "Air Groove",
		badge: "OSIS",
		bio: "Wakil Ketua OSIS Tracen Academy. Kaichou, tolong berhenti melontarkan lelucon bapak-bapak...",
		avatarSrc: mediaImage("air-groove-avatar.jpg"),
		avatarPosition: "object-[50%_22%]",
		followersCount: 79200,
		followingCount: 21,
	},
	narita_brian: {
		username: "narita_brian",
		displayName: "Narita Brian",
		bio: "Jangan ganggu kalau cuma mau basa-basi. Fokus pada lintasan.",
		avatarSrc: mediaImage("narita-brian-avatar.png"),
		avatarPosition: "object-[50%_26%]",
		followersCount: 91600,
		followingCount: 8,
	},
	mayanotopgun: {
		username: "mayanotopgun",
		displayName: "Mayano Top Gun",
		bio: "You copy? Terbang tinggi dan jadi yang paling dewasa di Tracen Academy! ✈️💖",
		avatarSrc: mediaImage("mayano-top-gun-avatar.jpg"),
		avatarPosition: "object-[50%_28%]",
		followersCount: 73400,
		followingCount: 44,
	},
	silence_suzuka: {
		username: "silence_suzuka",
		displayName: "Silence Suzuka",
		bio: "Hanya ingin melihat pemandangan di barisan paling depan. 🍃",
		avatarSrc: mediaImage("silence-suzuka-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		followersCount: 129500,
		followingCount: 16,
	},
	haru_urara: {
		username: "haru_urara",
		displayName: "Haru Urara",
		bio: "Tidak pernah menyerah! Lari itu seru banget, ayo main bareng lagi besok! 🌸",
		avatarSrc: mediaImage("haru-urara-avatar.jpg"),
		avatarPosition: "object-[50%_30%]",
		followersCount: 104800,
		followingCount: 75,
	},
	daiwascarlet_: {
		username: "daiwascarlet_",
		displayName: "Daiwa Scarlet",
		bio: "Yang nomor satu sudah pasti aku! Jangan bandingkan aku dengan @vodka ya! 👑",
		avatarSrc: mediaImage("daiwa-scarlet-avatar.jpg"),
		avatarPosition: "object-[50%_26%]",
		followersCount: 115200,
		followingCount: 31,
	},
	vodka: {
		username: "vodka",
		displayName: "Vodka",
		bio: "Gaya bebas, cepat, dan keren. Buktikan langsung di lintasan! 🏍️🔥",
		avatarSrc: mediaImage("vodka-avatar.jpg"),
		avatarPosition: "object-[50%_30%]",
		followersCount: 108600,
		followingCount: 29,
	},
	astonmachan: {
		username: "astonmachan",
		displayName: "Aston Machan",
		bio: "Tolong ingat aku ya... jangan sampai lupa dengan Machan. 📸",
		avatarSrc: mediaImage("aston-machan-post.jpg"),
		avatarPosition: "object-[50%_35%]",
		followersCount: 62300,
		followingCount: 15,
	},
};

const UMA_REPLY_LINES: Record<string, string[]> = {
	curren_chan: [
		"Ehehe makasih ya Torena~ 💖 >///<",
		"Curren tahu kok Torena pasti suka~ ✨",
		"Jangan lupa kasih like juga ya! (#^.^#)",
	],
	smart_falcon_umadol: [
		"Makasih dukungannya ya! Falco makin semangat nih! ☆",
		"Ehh bikin malu aja sih~ (*/ω＼*)💕",
		"Sampai ketemu di live Umadol berikutnya ya!",
	],
	manhattan_cafe: [
		"Hmm... terima kasih. Kopinya jadi terasa sedikit lebih hangat.",
		"Begitu ya... nanti kubuatkan satu cangkir juga.",
	],
	agnes_tachyon_lab: [
		"Fufu~ reaksi yang sangat menarik, Guinea Pig! 🧪",
		"Catatan eksperimen diperbarui! Terima kasih atas datanya ⚡",
	],
	riceshower: [
		"Terima kasih banyak... Rice jadi senang banget 💙🌹",
		"Rice bakal terus berusaha sebaik mungkin!",
	],
	mihonobourbon67: [
		"Pesan diterima. Data motivasi meningkat sebesar 12%.",
		"Dikonfirmasi. Target latihan berikutnya tetap posisi pertama. 🏆",
	],
	kitasan_black: [
		"Wasshoi!! Makasih banyak ya!! 🔥✨",
		"Wkwk lain kali Torena yang harus nyobain tehnya! 🍵",
	],
	tokaiteio_hachimi: [
		"Hehe~ emang Teio paling keren kan! 🍯✨",
		"Habis ini traktir hachimi dong~",
	],
	mejiro_mcqueen: [
		"H-hmph! Pokoknya ini bukan salahku desuwa!",
		"Terima kasih atas perhatiannya... tapi jangan bahas kue lagi ya.",
	],
	specialweek_japan: [
		"Makasih ya! Jadi makin semangat latihan buat jadi nomor 1! 🍚✨",
		"Hehe iya dong! Nanti makan bareng lagi yuk!",
	],
	nicenature: [
		"Yaa makasih sih... jadi agak canggung nih dipuji terus 😅🍵",
		"Eh beneran nih? Nanti kuseduhin teh yang lebih ringan deh.",
	],
	matikanetannhauser: [
		"Ei ei mun! Makasih banyak ya~ 🎶🍀",
		"Mambo~ semoga hari ini makin beruntung!",
	],
	symboli_rudolf: [
		"Terima kasih. Tetap jaga semangat dan kedisiplinanmu.",
		"Bagus, aku menghargai responmu itu.",
	],
	airgroove: [
		"Terima kasih. Setidaknya ada yang masih berpikir waras di sini.",
		"Hmm, baiklah. Jangan sampai ikut-ikutan bercandaan Kaichou ya.",
	],
	narita_brian: [
		"Hmph... terserah. Fokus saja ke latihan berikutnya.",
		"Ya... lumayan lah.",
	],
	mayanotopgun: [
		"You copy! Makasih banyak yaa, dewasa banget kan~ ✈️💖",
		"Yay! Mayano makin pede nih! ✨",
	],
	silence_suzuka: [
		"Terima kasih... aku juga merasa nyaman di sini. 🍃",
		"Iya, semoga angin sore ini selalu tenang.",
	],
	haru_urara: [
		"Yay!! Makasih banyak! Besok main bareng lagi ya! 🌸✨",
		"Hihi senang banget dibalas! Lari itu seru~",
	],
	daiwascarlet_: [
		"Hmph! Tentu saja, aku kan memang nomor satu! 👑",
		"B-bukan berarti aku senang dipuji ya... tapi makasih!",
	],
	vodka: [
		"Sip! Keren kan gaya gue? 🔥🏍️",
		"Santai aja bro, lain kali kita gas bareng lagi!",
	],
	astonmachan: [
		"Terima kasih... senang banget kamu masih ingat Machan. 📸",
		"Hehe... ayo kita buat kenangan baru lagi.",
	],
};

export function pickReplyAuthor(
	postAuthor: string,
	userText: string,
): string | null {
	const mentionMatch =
		/@([\p{L}\p{N}_](?:[\p{L}\p{N}._-]*[\p{L}\p{N}_])?)/u.exec(userText);
	if (mentionMatch?.[1]) {
		const mentioned = mentionMatch[1].toLowerCase();
		const matchedKey = Object.keys(USER_PROFILES).find(
			(key) => key.toLowerCase() === mentioned,
		);
		if (matchedKey && matchedKey !== CURRENT_USER_USERNAME) {
			return matchedKey;
		}
	}
	if (postAuthor !== CURRENT_USER_USERNAME && USER_PROFILES[postAuthor]) {
		return postAuthor;
	}
	return null;
}

export function countAllComments(comments: PostComment[]): number {
	let total = 0;
	for (const comment of comments) {
		total += 1 + (comment.replies ? comment.replies.length : 0);
	}
	return total;
}

export function appendCommentOrReply(
	comments: PostComment[],
	newComment: PostComment,
	parentCommentId?: string,
): PostComment[] {
	if (!parentCommentId) {
		return [...comments, newComment];
	}
	let found = false;
	const updated = comments.map((comment) => {
		if (comment.id !== parentCommentId) return comment;
		found = true;
		return {
			...comment,
			replies: [...(comment.replies ?? []), newComment],
		};
	});
	return found ? updated : [...comments, newComment];
}

export function getUmaAutoReply(
	username: string,
	contextText?: string,
	postContext?: string,
): string {
	const raw = `${contextText ?? ""}`.toLowerCase();
	const combined = `${contextText ?? ""} ${postContext ?? ""}`.toLowerCase();

	if (raw.trim()) {
		if (/\b(imut|lucu|gemas|kawaii|manis|cantik)\b/.test(raw)) {
			if (username === "curren_chan")
				return "Ehehe makasih ya~ Curren emang paling imut kan! (＞///＜)💖";
			if (username === "daiwascarlet_")
				return "I-imut apanya sih?! Fokus ke prestasi nomor satu ku dong! ...tapi makasih.";
			if (username === "riceshower")
				return "Eh... benarkah? Rice jadi malu banget... terima kasih 💙";
			if (username === "smart_falcon_umadol")
				return "Kyaaa bikin Falco salah tingkah aja nih~ (*/ω＼*)☆";
			if (username === "tokaiteio_hachimi")
				return "Hehe kan sudah kubilang, Teio memang paling keren sekaligus imut! 🍯";
			if (username === "haru_urara")
				return "Hihi makasih banyak! Kamu bikin Urara makin senang nih! 🌸";
		}

		if (/\b(seram|takut|gaooo|kaget)\b/.test(raw)) {
			if (username === "curren_chan")
				return "Hihi berhasil bikin kaget ya! Padahal masih pemanasan gaooo~ ✨";
			if (username === "manhattan_cafe")
				return "Hmm... apa ada sesuatu di belakangmu barusan?";
		}

		if (/\b(kopi|cafe|kafe|ngopi|espresso)\b/.test(raw)) {
			if (username === "manhattan_cafe")
				return "Nanti mampir saja... kubuatkan seduhan yang hangat untukmu. ☕";
			if (username === "agnes_tachyon_lab")
				return "Kafein memang katalis yang menarik, tapi coba campur dengan formula lab-ku juga!";
		}

		if (/\b(tuna|ikan|sashimi|sushi)\b/.test(raw)) {
			if (username === "manhattan_cafe")
				return "Potongannya masih segar... nanti kita makan bersama di asrama. 🐟";
			return "Wah kalau bahas ikan segar jadi ikut lapar nih!";
		}

		if (/\b(teh|pahit|matcha|seduh)\b/.test(raw)) {
			if (username === "kitasan_black")
				return "Seriusan, pahitnya bikin melek semalaman 😭 lain kali kamu yang nyobain ya!";
			if (username === "nicenature")
				return "Heh, itu kan teh kesehatan... ya udah deh nanti kuseduhin yang lebih manis 😅🍵";
		}

		if (/\b(hachimi|madu)\b/.test(raw)) {
			if (username === "tokaiteio_hachimi")
				return "YES! Hachimi itu sumber kekuatan utama juara! 🍯✨";
			if (username === "mejiro_mcqueen")
				return "Teio, jangan meracuni semua orang dengan hachimi desuwa!";
		}

		if (/\b(kue|parfait|makan|nasi|lapar|seragam|muat|sobek)\b/.test(raw)) {
			if (username === "mejiro_mcqueen")
				return "S-sudah kubilang ini bukan karena kebanyakan makan kue desuwa!! 😤";
			if (username === "specialweek_japan")
				return "Ngomong-ngomong soal makan... porsi nasi nambah satu mangkuk lagi boleh ya? 🍚";
		}

		if (/\b(salju|dingin|syal|musim dingin|winter)\b/.test(raw)) {
			if (username === "riceshower")
				return "Iya dingin banget... tapi kalau bareng kalian rasanya jadi hangat ❄️💙";
			if (username === "mihonobourbon67")
				return "Disarankan menjaga suhu tubuh dengan syal dan minuman hangat.";
		}

		if (/\b(speed|99%|gagal|eksperimen|ramuan|lab|failure)\b/.test(raw)) {
			if (username === "agnes_tachyon_lab")
				return "Fufu~ justru risiko 99% itulah yang membuat penemuan baru terasa menggairahkan! 🧪⚡";
			if (username === "manhattan_cafe")
				return "Jangan ikut-ikutan eksperimen anehnya Tachyon kalau masih sayang nyawa...";
		}

		if (
			/\b(juara|menang|1st|nomor satu|nomor 1|nomor dua|nomor 2)\b/.test(raw)
		) {
			if (username === "mihonobourbon67")
				return "Target terkonfirmasi. Analisis selanjutnya tetap mempertahankan posisi pertama. 🏆";
			if (username === "daiwascarlet_")
				return "Sudah pasti aku yang nomor satu! Jangan pernah ragukan itu! 👑";
			if (username === "vodka")
				return "Haha santai aja, yang penting aksi di lintasan paling keren! 🏍️🔥";
			if (username === "specialweek_japan")
				return "Aku juga bakal terus latihan biar jadi nomor satu di Jepang! ✨";
		}

		if (/\b(meme|lelucon|jokes|bapak|awful|mood)\b/.test(raw)) {
			if (username === "symboli_rudolf")
				return "Humor yang cerdas mampu mencairkan suasana, setuju kan?";
			if (username === "airgroove")
				return "Tolong... jangan ikut memvalidasi lelucon Kaichou lagi...";
		}

		if (/\b(live|idol|umadol|lagu|nyanyi|joget)\b/.test(raw)) {
			if (username === "smart_falcon_umadol")
				return "Makasih banyak dukungannya! Falco bakal kasih penampilan terbaik di panggung! ☆";
			if (username === "curren_chan")
				return "Jangan lupa rekam bagian paling imutnya ya~ ✨";
			if (username === "tokaiteio_hachimi")
				return "Habis ini giliran aku yang tampil di panggung, siap-siap ya!";
		}

		if (/\b(pagi|selamat pagi|morning)\b/.test(raw)) {
			if (username === "symboli_rudolf")
				return "Selamat pagi juga. Semoga latihanmu hari ini penuh fokus dan dedikasi. ☀️";
			return "Selamat pagi juga! Semoga harimu seru di Tracen Academy! ☀️";
		}

		if (/\b(lupa|ingat|jus|kenangan|foto)\b/.test(raw)) {
			if (username === "astonmachan")
				return "Syukurlah kamu masih mengingat Machan... ayo abadikan momen ini juga. 📸";
		}

		if (/\b(semangat|latihan|lari|balap|gas)\b/.test(raw)) {
			if (username === "haru_urara")
				return "Yay! Ayo semangat terus, Urara tidak pernah menyerah! 🌸";
			if (username === "kitasan_black")
				return "Wasshoi!! Ayo lari sekuat tenaga hari ini! 🔥";
			if (username === "narita_brian")
				return "Hmph... pastikan jangan cuma omong kosong di lintasan.";
			if (username === "silence_suzuka")
				return "Iya... ayo terus melangkah ke barisan paling depan. 🍃";
			if (username === "matikanetannhauser")
				return "Ei ei mun! Semoga latihan hari ini makin lancar! 🍀";
		}

		if (/\b(makasih|terima kasih|thanks|thx)\b/.test(raw)) {
			return "Sama-sama! Senang banget bisa ngobrol di Umastagram ✨";
		}

		if (raw.includes("?")) {
			if (username === "agnes_tachyon_lab")
				return "Pertanyaan bagus, Guinea Pig! Mari kita uji langsung hipotesis itu! 🧪";
			if (username === "mihonobourbon67")
				return "Data sedang dianalisis. Kemungkinan besar jawabannya positif.";
			if (username === "nicenature")
				return "Hmm, gimana ya jawabnya... yang penting kita santai aja dulu deh 😅";
			if (username === "symboli_rudolf")
				return "Pertanyaan yang tepat. Menurutku keseimbangan antara disiplin dan istirahat adalah kuncinya.";
			return "Hehe soal itu... nanti kita bahas bareng pas ketemu di Tracen ya! ✨";
		}
	}

	// Secondary post-topic cue before falling back to character defaults
	if (combined.includes("sunbeamcheer")) {
		if (username === "tokaiteio_hachimi") {
			return "Hehe lagu duetku bareng McQueen emang paling bikin semangat kan, Torena! 🍯🎶";
		}
		if (username === "mejiro_mcqueen") {
			return "Terima kasih sudah menikmati lagu duet kami berdua dengan Teio desuwa~ ✨";
		}
		if (username === "curren_chan") {
			return "Lagu duet Teio sama McQueen bikin semangat banget kan, Torena~ ✨";
		}
	}

	const lines = UMA_REPLY_LINES[username];
	if (!lines || lines.length === 0) {
		return "Makasih sudah mampir dan berkomentar! ✨";
	}
	return lines[Math.floor(Math.random() * lines.length)] ?? lines[0];
}

export function getProfileByUsername(username: string): UserProfile | null {
	return USER_PROFILES[username] ?? null;
}

export const MOCKUP_POSTS: PostMockupData[] = [
	{
		id: "post-1",
		username: "curren_chan",
		description:
			"Aku bakalan nakutin kamu, gaooo! (＞///＜)✨ Hati-hati ya, Torena~",
		hashtag: "#currenchan #umastagram #umamusume #gaooo",
		timeAgo: "2 jam yang lalu",
		initialLikes: 1248,
		initialShares: 184,
		initialComments: [
			{
				id: "p1-c1",
				username: "torena-san",
				text: "Aduh serem banget~ (padahal imut banget!)",
				timeAgo: "1 jam yang lalu",
				avatarSrc: mediaImage("torena-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p1-c1-r1",
						username: "curren_chan",
						replyToUsername: "torena-san",
						text: "Ehehe berarti gaooo-nya berhasil bikin Torena terpana ya~ (＞///＜)💖",
						timeAgo: "52 mnt yang lalu",
						avatarSrc: mediaImage("curren-chan-avatar.jpg"),
						avatarPosition: "object-[50%_32%]",
					},
				],
			},
			{
				id: "p1-c2",
				username: "smart_falcon_umadol",
				text: "Kyaaa Curren-chan imut banget pose gaooo-nya!! ☆",
				timeAgo: "45 mnt yang lalu",
				avatarSrc: mediaImage("smart-falcon-avatar.png"),
				avatarPosition: "object-[50%_20%]",
				replies: [
					{
						id: "p1-c2-r1",
						username: "curren_chan",
						replyToUsername: "smart_falcon_umadol",
						text: "Makasih Falco-chan! Nanti kita foto bareng juga yaa ✨",
						timeAgo: "34 mnt yang lalu",
						avatarSrc: mediaImage("curren-chan-avatar.jpg"),
						avatarPosition: "object-[50%_32%]",
					},
				],
			},
			{
				id: "p1-c3",
				username: "manhattan_cafe",
				text: "Kopi sampai hampir tumpah...",
				timeAgo: "20 mnt yang lalu",
				avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
				avatarPosition: "object-[50%_22%]",
			},
		],
		placeholderLabel: "Area Foto / Video Postingan 1",
		aspectRatio: "4:3",
		avatarSrc: mediaImage("curren-chan-avatar.jpg"),
		avatarPosition: "object-[50%_32%]",
		imageSrc: mediaImage("curren-chan-gaooo.jpg"),
		imageAlt: "Curren Chan berpose gaooo",
	},
	{
		id: "post-2",
		username: "smart_falcon_umadol",
		description:
			"Ehh?! Kok tadi langsung dijepret pas Falco lagi malu sih~ (*/ω＼*)💕 Makasih ya sudah nemenin istirahat di kafe hari ini! Jangan lupa dukung live Umadol Falco berikutnya juga, oke? ☆",
		hashtag: "#smartfalcon #umadol #umastagram #umamusume",
		timeAgo: "4 jam yang lalu",
		initialLikes: 2185,
		initialShares: 256,
		initialComments: [
			{
				id: "p2-c1",
				username: "curren_chan",
				text: "Falco-chan malu-malu lucu banget~ (#^.^#)",
				timeAgo: "3 jam yang lalu",
				avatarSrc: mediaImage("curren-chan-avatar.jpg"),
				avatarPosition: "object-[50%_32%]",
				replies: [
					{
						id: "p2-c1-r1",
						username: "smart_falcon_umadol",
						replyToUsername: "curren_chan",
						text: "Iyaa kaget banget pas kameranya bunyi! (*/ω＼*)",
						timeAgo: "2 jam yang lalu",
						avatarSrc: mediaImage("smart-falcon-avatar.png"),
						avatarPosition: "object-[50%_20%]",
					},
				],
			},
			{
				id: "p2-c2",
				username: "torena-san",
				text: "Foto terbaik hari ini!",
				timeAgo: "2 jam yang lalu",
				avatarSrc: mediaImage("torena-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
			},
			{
				id: "p2-c3",
				username: "manhattan_cafe",
				text: "Suasana kafenya memang tenang.",
				timeAgo: "1 jam yang lalu",
				avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
				avatarPosition: "object-[50%_22%]",
			},
		],
		placeholderLabel: "Area Foto / Video Postingan 2",
		aspectRatio: "16:9",
		avatarSrc: mediaImage("smart-falcon-avatar.png"),
		avatarPosition: "object-[50%_20%]",
		imageSrc: mediaImage("smart-falcon-post.jpg"),
		imageAlt: "Smart Falcon malu-malu di kafe tepi laut",
	},
	{
		id: "post-3",
		username: CURRENT_USER_USERNAME,
		description:
			"Mood ku disaat mendengarkan lagu kedua traineeku @tokaiteio_hachimi & @mejiro_mcqueen 🎶✨ #umastagram #umamusume #sunbeamcheer #tokaiteio #mejiromcqueen #umareels",
		hashtag:
			"#umastagram #umamusume #sunbeamcheer #tokaiteio #mejiromcqueen #umareels",
		timeAgo: "5 jam yang lalu",
		initialLikes: 5840,
		initialShares: 412,
		initialComments: [
			{
				id: "p3-c1",
				username: "tokaiteio_hachimi",
				text: "Hehe lagu kita berdua emang paling top kan, Torena?! 🍯🎶",
				timeAgo: "4 jam yang lalu",
				avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
				avatarPosition: "object-[50%_25%]",
				replies: [
					{
						id: "p3-c1-r1",
						username: "mejiro_mcqueen",
						replyToUsername: "tokaiteio_hachimi",
						text: "Tentu saja, terutama bagian harmoni yang elegan desuwa~ ✨",
						timeAgo: "3 jam yang lalu",
						avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
						avatarPosition: "object-[50%_22%]",
					},
				],
			},
			{
				id: "p3-c2",
				username: "mejiro_mcqueen",
				text: "Torena kelihatan bersemangat sekali... tapi jangan lupa jadwal latihan sore nanti desuwa!",
				timeAgo: "3 jam yang lalu",
				avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p3-c2-r1",
						username: "torena-san",
						replyToUsername: "mejiro_mcqueen",
						text: "Siap McQueen! Habis putar sekali lagi langsung ke lintasan~",
						timeAgo: "2 jam yang lalu",
						avatarSrc: mediaImage("torena-avatar.jpg"),
						avatarPosition: "object-[50%_22%]",
					},
				],
			},
			{
				id: "p3-c3",
				username: "curren_chan",
				text: "Torena ikutan joget dengerin lagu Teio & McQueen nih 😂✨",
				timeAgo: "2 jam yang lalu",
				avatarSrc: mediaImage("curren-chan-avatar.jpg"),
				avatarPosition: "object-[50%_32%]",
			},
		],
		placeholderLabel: "Video UmaReels Sunbeam Cheer",
		aspectRatio: "9:16",
		avatarSrc: mediaImage("torena-avatar.jpg"),
		avatarPosition: "object-[50%_22%]",
		videoSrc: mediaVideo("sunbeamcheer.mp4"),
		isReel: true,
	},
	{
		id: "post-4",
		username: "agnes_tachyon_lab",
		description:
			"Hipotesis baru hari ini: Failure 99% bukan berarti 0% berhasil, kan @torena-san ? 🧪⚡ #agnestachyon #speed #umastagram #umamusume",
		hashtag: "#agnestachyon #speed #umastagram #umamusume",
		timeAgo: "5 jam yang lalu",
		initialLikes: 4920,
		initialShares: 643,
		initialComments: [
			{
				id: "p4-c1",
				username: "torena-san",
				text: "Tachyon jangan pencet latihan speed dulu plis 😭",
				timeAgo: "4 jam yang lalu",
				avatarSrc: mediaImage("torena-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p4-c1-r1",
						username: "agnes_tachyon_lab",
						replyToUsername: "torena-san",
						text: "Justru 1% itulah variabel paling menarik, Guinea Pig! 🧪",
						timeAgo: "3 jam yang lalu",
						avatarSrc: mediaImage("agnes-tachyon-avatar.jpg"),
						avatarPosition: "object-[50%_28%]",
					},
				],
			},
			{
				id: "p4-c2",
				username: "manhattan_cafe",
				text: "Sudah kubilang itu tidak aman...",
				timeAgo: "3 jam yang lalu",
				avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
				avatarPosition: "object-[50%_22%]",
			},
		],
		placeholderLabel: "Postingan Agnes Tachyon",
		aspectRatio: "1:1",
		avatarSrc: mediaImage("agnes-tachyon-avatar.jpg"),
		avatarPosition: "object-[50%_28%]",
		imageSrc: mediaImage("agnes-tachyon-speed.jpg"),
		imageAlt: "Agnes Tachyon meme Failure 99% Speed",
	},
	{
		id: "post-5",
		username: "manhattan_cafe",
		description:
			"Tadi pagi entah kenapa dapat tangkapan yang lumayan besar... mau diolah jadi apa ya? 🐟☕ #manhattancafe #umastagram #umamusume",
		hashtag: "#manhattancafe #umastagram #umamusume",
		timeAgo: "8 jam yang lalu",
		initialLikes: 3420,
		initialShares: 318,
		initialComments: [
			{
				id: "p5-c1",
				username: "agnes_tachyon_lab",
				text: "Fascinating! Ukurannya hampir sebesar dirimu, Cafe.",
				timeAgo: "7 jam yang lalu",
				avatarSrc: mediaImage("agnes-tachyon-avatar.jpg"),
				avatarPosition: "object-[50%_28%]",
			},
			{
				id: "p5-c2",
				username: "torena-san",
				text: "Sashimi sepuasnya buat asrama malam ini!",
				timeAgo: "6 jam yang lalu",
				avatarSrc: mediaImage("torena-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
			},
		],
		placeholderLabel: "Postingan Manhattan Cafe",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		imageSrc: mediaImage("manhattan-cafe-tuna.jpg"),
		imageAlt: "Manhattan Cafe memegang ikan tuna besar",
	},
	{
		id: "post-6",
		username: "riceshower",
		description:
			"Ngedate di tengah salju bareng @torena-san ... dingin banget, tapi karena pegangan tangan sama Torena rasanya jadi hangat banget ❄️💙 #riceshower #winter #umastagram #umamusume",
		hashtag: "#riceshower #winter #umastagram #umamusume",
		timeAgo: "10 jam yang lalu",
		initialLikes: 6150,
		initialShares: 529,
		initialComments: [
			{
				id: "p6-c1",
				username: "mihonobourbon67",
				text: "Suhu tubuh terdeteksi naik saat berpegangan tangan dengan @torena-san. Pastikan tetap memakai syal.",
				timeAgo: "9 jam yang lalu",
				avatarSrc: mediaImage("mihono-bourbon-avatar.jpg"),
				avatarPosition: "object-[50%_24%]",
			},
			{
				id: "p6-c2",
				username: "curren_chan",
				text: "Ehhh Rice-chan lagi ngedate sama Torena nih~ romantis banget ❄️💖",
				timeAgo: "8 jam yang lalu",
				avatarSrc: mediaImage("curren-chan-avatar.jpg"),
				avatarPosition: "object-[50%_32%]",
				replies: [
					{
						id: "p6-c2-r1",
						username: "riceshower",
						replyToUsername: "curren_chan",
						text: "C-Curren-chan jangan godain Rice dong... jadi malu >///<",
						timeAgo: "7 jam yang lalu",
						avatarSrc: mediaImage("rice-shower-avatar.png"),
						avatarPosition: "object-[50%_24%]",
					},
				],
			},
		],
		placeholderLabel: "Postingan Rice Shower",
		aspectRatio: "4:3",
		avatarSrc: mediaImage("rice-shower-avatar.png"),
		avatarPosition: "object-[50%_24%]",
		imageSrc: mediaImage("rice-shower-winter.jpg"),
		imageAlt: "Rice Shower ngedate di tengah salju bersama Torena",
	},
	{
		id: "post-7",
		username: "mihonobourbon67",
		description:
			"Operasi selesai. Posisi pertama terkonfirmasi. Analisis lanjutan: terus tingkatkan efisiensi lari bersama @riceshower. 🏆 #mihonobourbon #firstplace #umastagram #umamusume",
		hashtag: "#mihonobourbon #firstplace #umastagram #umamusume",
		timeAgo: "1 hari yang lalu",
		initialLikes: 4380,
		initialShares: 294,
		initialComments: [
			{
				id: "p7-c1",
				username: "riceshower",
				text: "Selamat Bourbon-san!! Hebat banget...!",
				timeAgo: "21 jam yang lalu",
				avatarSrc: mediaImage("rice-shower-avatar.png"),
				avatarPosition: "object-[50%_24%]",
			},
		],
		placeholderLabel: "Postingan Mihono Bourbon",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("mihono-bourbon-avatar.jpg"),
		avatarPosition: "object-[50%_24%]",
		imageSrc: mediaImage("mihono-bourbon-1st.jpg"),
		imageAlt: "Mihono Bourbon meraih juara 1",
	},
	{
		id: "post-8",
		username: "kitasan_black",
		description:
			"Minum teh pahit dari @nicenature , gila banget pahitnya 😭🍵 #umastagram #umamusume #nicenature #kitasanblack #umareels",
		hashtag: "#umastagram #umamusume #nicenature #kitasanblack #umareels",
		timeAgo: "1 hari yang lalu",
		initialLikes: 7240,
		initialShares: 681,
		initialComments: [
			{
				id: "p8-c1",
				username: "torena-san",
				text: "Suaramu kocak banget, Kitasan! 😂🔥",
				timeAgo: "22 jam yang lalu",
				avatarSrc: mediaImage("torena-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
			},
			{
				id: "p8-c2",
				username: "nicenature",
				text: "Lho, itu kan teh kesehatan buatan spesial... masa sepahit itu sih? 😅🍵",
				timeAgo: "20 jam yang lalu",
				avatarSrc: mediaImage("nice-nature-avatar.png"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p8-c2-r1",
						username: "kitasan_black",
						replyToUsername: "nicenature",
						text: "Maaf Nature-san, tapi pahitnya beneran nempel sampai sekarang 😭",
						timeAgo: "19 jam yang lalu",
						avatarSrc: mediaImage("kitasan-black-avatar.png"),
						avatarPosition: "object-[50%_22%]",
					},
					{
						id: "p8-c2-r2",
						username: "nicenature",
						replyToUsername: "kitasan_black",
						text: "Ya udah deh, nanti kubuatin versi yang pakai madu...",
						timeAgo: "19 jam yang lalu",
						avatarSrc: mediaImage("nice-nature-avatar.png"),
						avatarPosition: "object-[50%_22%]",
					},
				],
			},
			{
				id: "p8-c3",
				username: "tokaiteio_hachimi",
				text: "Harusnya campur hachimi dong biar manis! 🍯",
				timeAgo: "18 jam yang lalu",
				avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
				avatarPosition: "object-[50%_25%]",
			},
		],
		placeholderLabel: "Video UmaReels Kitasan Black",
		aspectRatio: "9:16",
		avatarSrc: mediaImage("kitasan-black-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		videoSrc: mediaVideo("kitasanig.mp4"),
		isReel: true,
	},
	{
		id: "post-9",
		username: "tokaiteio_hachimi",
		description:
			"Lihat dong boneka Teio mini ini! Imut banget kayak aslinya kan~ 🍯✨ #tokaiteio #hachimi #umastagram #umamusume",
		hashtag: "#tokaiteio #hachimi #umastagram #umamusume",
		timeAgo: "1 hari yang lalu",
		initialLikes: 6890,
		initialShares: 512,
		initialComments: [
			{
				id: "p9-c1",
				username: "mejiro_mcqueen",
				text: "Jangan kebanyakan beli hachimi sebelum latihan, Teio.",
				timeAgo: "22 jam yang lalu",
				avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
				avatarPosition: "object-[50%_22%]",
			},
			{
				id: "p9-c2",
				username: "symboli_rudolf",
				text: "Semangat yang bagus, Teio.",
				timeAgo: "20 jam yang lalu",
				avatarSrc: mediaImage("symboli-rudolf-avatar.jpg"),
				avatarPosition: "object-[50%_24%]",
			},
		],
		placeholderLabel: "Postingan Tokai Teio",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
		avatarPosition: "object-[50%_25%]",
		imageSrc: mediaImage("tokai-teio-post.jpg"),
		imageAlt: "Tokai Teio memegang boneka mini Teio",
	},
	{
		id: "post-10",
		username: "mejiro_mcqueen",
		description:
			"Ini pasti seragamnya yang menyusut waktu dicuci desuwa!! @tokaiteio_hachimi berhenti ketawa ya! 😤🍰 #mejiromcqueen #desuwa #umastagram #umamusume",
		hashtag: "#mejiromcqueen #desuwa #umastagram #umamusume",
		timeAgo: "2 hari yang lalu",
		initialLikes: 8410,
		initialShares: 924,
		initialComments: [
			{
				id: "p10-c1",
				username: "tokaiteio_hachimi",
				text: "Wkwkwk kebanyakan makan parfait semalam ya McQueen? 😂",
				timeAgo: "1 hari yang lalu",
				avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
				avatarPosition: "object-[50%_25%]",
				replies: [
					{
						id: "p10-c1-r1",
						username: "mejiro_mcqueen",
						replyToUsername: "tokaiteio_hachimi",
						text: "Sudah kubilang itu bukan karena parfait desuwa!! 😤",
						timeAgo: "22 jam yang lalu",
						avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
						avatarPosition: "object-[50%_22%]",
					},
				],
			},
			{
				id: "p10-c2",
				username: "torena-san",
				text: "Besok porsi latihan kardionya ditambah sedikit ya desuwa~",
				timeAgo: "1 hari yang lalu",
				avatarSrc: mediaImage("torena-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p10-c2-r1",
						username: "mejiro_mcqueen",
						replyToUsername: "torena-san",
						text: "Torena jangan ikut-ikutan Teio desuwa!! 😤",
						timeAgo: "20 jam yang lalu",
						avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
						avatarPosition: "object-[50%_22%]",
					},
				],
			},
		],
		placeholderLabel: "Postingan Mejiro McQueen",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		imageSrc: mediaImage("mejiro-mcqueen-post.jpg"),
		imageAlt: "Mejiro McQueen kaget seragam tidak muat",
	},
	{
		id: "post-11",
		username: "specialweek_japan",
		description: "Agemasen.",
		hashtag: "",
		timeAgo: "2 hari yang lalu",
		initialLikes: 5310,
		initialShares: 407,
		initialComments: [
			{
				id: "p11-c1",
				username: "silence_suzuka",
				text: "S-Spe, tenang dulu...",
				timeAgo: "1 hari yang lalu",
				avatarSrc: mediaImage("silence-suzuka-avatar.png"),
				avatarPosition: "object-[50%_22%]",
			},
		],
		placeholderLabel: "Postingan Special Week",
		aspectRatio: "1:1",
		avatarSrc: mediaImage("special-week-avatar.png"),
		avatarPosition: "object-[50%_24%]",
		imageSrc: mediaImage("special-week-post.jpg"),
		imageAlt: "Special Week memasang ekspresi kaget",
	},
	{
		id: "post-12",
		username: "nicenature",
		description:
			'"You\'re really nice, Nature-san!" ...ya iyalah, coba baca lagi nama depanku 🙃🍵 #nicenature #umastagram #umamusume',
		hashtag: "#nicenature #umastagram #umamusume",
		timeAgo: "2 hari yang lalu",
		initialLikes: 6720,
		initialShares: 785,
		initialComments: [
			{
				id: "p12-c1",
				username: "matikanetannhauser",
				text: "Ohhh... Nice Nature! Baru nyadar aku, ei ei mun! 😂✨",
				timeAgo: "1 hari yang lalu",
				avatarSrc: mediaImage("matikanetannhauser-avatar.png"),
				avatarPosition: "object-[50%_30%]",
				replies: [
					{
						id: "p12-c1-r1",
						username: "nicenature",
						replyToUsername: "matikanetannhauser",
						text: "Untung kamu yang ngomong, Mambo... capek juga jelasinnya 😅",
						timeAgo: "21 jam yang lalu",
						avatarSrc: mediaImage("nice-nature-avatar.png"),
						avatarPosition: "object-[50%_22%]",
					},
				],
			},
		],
		placeholderLabel: "Postingan Nice Nature",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("nice-nature-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		imageSrc: mediaImage("nice-nature-post.jpg"),
		imageAlt: "Meme You're really nice Nature-san",
	},
	{
		id: "post-13",
		username: "matikanetannhauser",
		description:
			"Habis latihan ngobrol sebentar sama dia... yang kalau dipanggil absen di kelas sama-sama bikin lidah keseleo 🍀😅 #mambo #umastagram #umamusume",
		hashtag: "#mambo #umastagram #umamusume",
		timeAgo: "2 hari yang lalu",
		initialLikes: 4190,
		initialShares: 312,
		initialComments: [
			{
				id: "p13-c1",
				username: "nicenature",
				text: "Coba sebut dua-duanya lima kali cepat tanpa berhenti deh.",
				timeAgo: "2 hari yang lalu",
				avatarSrc: mediaImage("nice-nature-avatar.png"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p13-c1-r1",
						username: "matikanetannhauser",
						replyToUsername: "nicenature",
						text: "Nyerah deh Nature-san, panggil Mambo sama Fuku aja ya! 🙈",
						timeAgo: "1 hari yang lalu",
						avatarSrc: mediaImage("matikanetannhauser-avatar.png"),
						avatarPosition: "object-[50%_30%]",
					},
				],
			},
		],
		placeholderLabel: "Postingan Matikanetannhauser",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("matikanetannhauser-avatar.png"),
		avatarPosition: "object-[50%_30%]",
		imageSrc: mediaImage("matikanetannhauser-post.jpg"),
		imageAlt:
			"Matikanetannhauser mengobrol dengan Matikanefukukitaru setelah latihan",
	},
	{
		id: "post-14",
		username: "symboli_rudolf",
		description:
			"Selamat pagi teman-teman online ku. Jangan lupa sarapan dan tetap disiplin hari ini. ☀️ #symbolirudolf #kaichou #umastagram #umamusume",
		hashtag: "#symbolirudolf #kaichou #umastagram #umamusume",
		timeAgo: "3 hari yang lalu",
		initialLikes: 9850,
		initialShares: 1240,
		initialComments: [
			{
				id: "p14-c1",
				username: "airgroove",
				text: "Kaichou... siapa yang mengajari Anda membuat meme seperti ini...?",
				timeAgo: "2 hari yang lalu",
				avatarSrc: mediaImage("air-groove-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p14-c1-r1",
						username: "symboli_rudolf",
						replyToUsername: "airgroove",
						text: "Aku menemukannya dari para siswa, cukup efektif untuk menyapa pagi.",
						timeAgo: "1 hari yang lalu",
						avatarSrc: mediaImage("symboli-rudolf-avatar.jpg"),
						avatarPosition: "object-[50%_24%]",
					},
				],
			},
			{
				id: "p14-c2",
				username: "tokaiteio_hachimi",
				text: "Selamat pagi juga Kaichou!! ✨",
				timeAgo: "2 hari yang lalu",
				avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
				avatarPosition: "object-[50%_25%]",
			},
		],
		placeholderLabel: "Postingan Symboli Rudolf",
		aspectRatio: "1:1",
		avatarSrc: mediaImage("symboli-rudolf-avatar.jpg"),
		avatarPosition: "object-[50%_24%]",
		imageSrc: mediaImage("symboli-rudolf-post.jpg"),
		imageAlt: "Symboli Rudolf meme Selamat Pagi Teman Online Ku",
	},
	{
		id: "post-15",
		username: "airgroove",
		description:
			"Mood langsung terjun bebas begitu mendengar @symboli_rudolf melempar lelucon baru di ruang OSIS... 🫠 #airgroove #osis #umastagram #umamusume",
		hashtag: "#airgroove #osis #umastagram #umamusume",
		timeAgo: "3 hari yang lalu",
		initialLikes: 5640,
		initialShares: 690,
		initialComments: [
			{
				id: "p15-c1",
				username: "symboli_rudolf",
				text: "Padahal leluconku barusan cukup tajam, Air Groove.",
				timeAgo: "2 hari yang lalu",
				avatarSrc: mediaImage("symboli-rudolf-avatar.jpg"),
				avatarPosition: "object-[50%_24%]",
			},
		],
		placeholderLabel: "Postingan Air Groove",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("air-groove-avatar.jpg"),
		avatarPosition: "object-[50%_22%]",
		imageSrc: mediaImage("air-groove-post.jpg"),
		imageAlt: "Air Groove dengan status mood Awful",
	},
	{
		id: "post-16",
		username: "narita_brian",
		description:
			"Umapyoi? Aku cuma lewat... jangan dibahas. 🐺 #naritabrian #umapyoi #umastagram #umamusume",
		hashtag: "#naritabrian #umapyoi #umastagram #umamusume",
		timeAgo: "3 hari yang lalu",
		initialLikes: 7810,
		initialShares: 892,
		initialComments: [
			{
				id: "p16-c1",
				username: "symboli_rudolf",
				text: "Sesekali bersenang-senang tidak ada salahnya, Brian.",
				timeAgo: "3 hari yang lalu",
				avatarSrc: mediaImage("symboli-rudolf-avatar.jpg"),
				avatarPosition: "object-[50%_24%]",
			},
		],
		placeholderLabel: "Postingan Narita Brian",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("narita-brian-avatar.png"),
		avatarPosition: "object-[50%_26%]",
		imageSrc: mediaImage("narita-brian-post.jpg"),
		imageAlt: "Meme Umapyoi Narita Brian",
	},
	{
		id: "post-17",
		username: "mayanotopgun",
		description:
			"BREAKING NEWS!! Postingan Mayano masuk trending Umastagram dong! You copy, @torena-san ? ✈️✨ #mayanotopgun #viral #umastagram #umamusume",
		hashtag: "#mayanotopgun #viral #umastagram #umamusume",
		timeAgo: "3 hari yang lalu",
		initialLikes: 6480,
		initialShares: 754,
		initialComments: [
			{
				id: "p17-c1",
				username: "curren_chan",
				text: "Wah selamat Mayano-chan~ 💖",
				timeAgo: "2 hari yang lalu",
				avatarSrc: mediaImage("curren-chan-avatar.jpg"),
				avatarPosition: "object-[50%_32%]",
			},
		],
		placeholderLabel: "Postingan Mayano Top Gun",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("mayano-top-gun-avatar.jpg"),
		avatarPosition: "object-[50%_28%]",
		imageSrc: mediaImage("mayano-top-gun-post.jpg"),
		imageAlt: "Mayano Top Gun viral di Umastagram",
	},
	{
		id: "post-18",
		username: "silence_suzuka",
		description:
			"Pulang malam yang tenang bersama @torena-san . Angin malamnya terasa nyaman... 🍃🌙 #silencesuzuka #umastagram #umamusume",
		hashtag: "#silencesuzuka #umastagram #umamusume",
		timeAgo: "4 hari yang lalu",
		initialLikes: 8930,
		initialShares: 615,
		initialComments: [
			{
				id: "p18-c1",
				username: "specialweek_japan",
				text: "Auranya Suzuka-san terasa... sulit menjelaskannya...",
				timeAgo: "3 hari yang lalu",
				avatarSrc: mediaImage("special-week-avatar.png"),
				avatarPosition: "object-[50%_24%]",
			},
		],
		placeholderLabel: "Postingan Silence Suzuka",
		aspectRatio: "16:9",
		avatarSrc: mediaImage("silence-suzuka-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		imageSrc: mediaImage("silence-suzuka-post.jpg"),
		imageAlt: "Silence Suzuka berkendara malam bersama Torena",
	},
	{
		id: "post-19",
		username: "haru_urara",
		description:
			"Yay!! Latihan hari ini seru banget! Besok kita lari lagi sampai garis finis ya! 🌸✨ #haruurara #umastagram #umamusume",
		hashtag: "#haruurara #umastagram #umamusume",
		timeAgo: "4 hari yang lalu",
		initialLikes: 9120,
		initialShares: 740,
		initialComments: [
			{
				id: "p19-c1",
				username: "riceshower",
				text: "Semangat terus ya Urara-chan! Rice ikut mendukung 🌸💙",
				timeAgo: "3 hari yang lalu",
				avatarSrc: mediaImage("rice-shower-avatar.png"),
				avatarPosition: "object-[50%_24%]",
			},
		],
		placeholderLabel: "Postingan Haru Urara",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("haru-urara-avatar.jpg"),
		avatarPosition: "object-[50%_30%]",
		imageSrc: mediaImage("haru-urara-post.jpg"),
		imageAlt: "Haru Urara tersenyum berbinar di kelas",
	},
	{
		id: "post-20",
		username: "daiwascarlet_",
		description:
			"Apa-apaan sih komentar aneh kayak gitu?! Fokus aja ke prestasi nomor satu ku ya! 😤👑 #daiwascarlet #umastagram #umamusume",
		hashtag: "#daiwascarlet #umastagram #umamusume",
		timeAgo: "4 hari yang lalu",
		initialLikes: 7490,
		initialShares: 830,
		initialComments: [
			{
				id: "p20-c1",
				username: "vodka",
				text: "Wkwkwk sabar dong Scarlet, gitu aja langsung ngegas 😂",
				timeAgo: "3 hari yang lalu",
				avatarSrc: mediaImage("vodka-avatar.jpg"),
				avatarPosition: "object-[50%_30%]",
				replies: [
					{
						id: "p20-c1-r1",
						username: "daiwascarlet_",
						replyToUsername: "vodka",
						text: "Diam kau Vodka! Aku serius ini! 😤",
						timeAgo: "2 hari yang lalu",
						avatarSrc: mediaImage("daiwa-scarlet-avatar.jpg"),
						avatarPosition: "object-[50%_26%]",
					},
				],
			},
		],
		placeholderLabel: "Postingan Daiwa Scarlet",
		aspectRatio: "3:4",
		avatarSrc: mediaImage("daiwa-scarlet-avatar.jpg"),
		avatarPosition: "object-[50%_26%]",
		imageSrc: mediaImage("daiwa-scarlet-post.jpg"),
		imageAlt: "Ekspresi kesal Daiwa Scarlet",
	},
	{
		id: "post-21",
		username: "vodka",
		description:
			"Foto bareng si nomor dua @daiwascarlet_ pas lagi santai 🏍️🔥 #vodka #daiwascarlet #umastagram #umamusume",
		hashtag: "#vodka #daiwascarlet #umastagram #umamusume",
		timeAgo: "5 hari yang lalu",
		initialLikes: 6980,
		initialShares: 580,
		initialComments: [
			{
				id: "p21-c1",
				username: "daiwascarlet_",
				text: "SIAPA YANG NOMOR DUA?! Hapus captionnya sekarang Vodka!! 😤",
				timeAgo: "4 hari yang lalu",
				avatarSrc: mediaImage("daiwa-scarlet-avatar.jpg"),
				avatarPosition: "object-[50%_26%]",
				replies: [
					{
						id: "p21-c1-r1",
						username: "vodka",
						replyToUsername: "daiwascarlet_",
						text: "Wkwkwk nggak bisa, udah terlanjur diposting! 😜",
						timeAgo: "3 hari yang lalu",
						avatarSrc: mediaImage("vodka-avatar.jpg"),
						avatarPosition: "object-[50%_30%]",
					},
				],
			},
		],
		placeholderLabel: "Postingan Vodka",
		aspectRatio: "4:3",
		avatarSrc: mediaImage("vodka-avatar.jpg"),
		avatarPosition: "object-[50%_30%]",
		imageSrc: mediaImage("vodka-post.jpg"),
		imageAlt: "Vodka dan Daiwa Scarlet bersama",
	},
	{
		id: "post-22",
		username: "astonmachan",
		description:
			"Istirahat sebentar sambil minum jus biar segar... jangan lupa sama Machan ya! 🧃📸 #astonmachan #umastagram #umamusume",
		hashtag: "#astonmachan #umastagram #umamusume",
		timeAgo: "5 hari yang lalu",
		initialLikes: 8230,
		initialShares: 1090,
		initialComments: [
			{
				id: "p22-c1",
				username: "vodka",
				text: "Santai banget nih Machan~ 🧃✨",
				timeAgo: "4 hari yang lalu",
				avatarSrc: mediaImage("vodka-avatar.jpg"),
				avatarPosition: "object-[50%_30%]",
			},
			{
				id: "p22-c2",
				username: "torena-san",
				text: "Tenang aja, Torena nggak akan pernah lupa sama Machan!",
				timeAgo: "4 hari yang lalu",
				avatarSrc: mediaImage("torena-avatar.jpg"),
				avatarPosition: "object-[50%_22%]",
				replies: [
					{
						id: "p22-c2-r1",
						username: "astonmachan",
						replyToUsername: "torena-san",
						text: "Janji ya, Torena... Machan pegang kata-katanya. 📸",
						timeAgo: "3 hari yang lalu",
						avatarSrc: mediaImage("aston-machan-post.jpg"),
						avatarPosition: "object-[50%_35%]",
					},
				],
			},
		],
		placeholderLabel: "Postingan Aston Machan",
		aspectRatio: "1:1",
		avatarSrc: mediaImage("aston-machan-post.jpg"),
		avatarPosition: "object-[50%_35%]",
		imageSrc: mediaImage("aston-machan-avatar.jpg"),
		imageAlt: "Aston Machan sedang minum jus dengan sedotan",
	},
];
