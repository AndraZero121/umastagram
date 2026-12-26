import { createFileRoute } from "@tanstack/react-router";
import { LegalPageLayout } from "#/components/LegalPageLayout";
import type { AppLanguage } from "#/lib/i18n";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/privacy")({
	component: PrivacyPolicyPage,
});

const UPDATED_AT: Record<AppLanguage, string> = {
	id: "26 Desember 2026",
	en: "December 26, 2026",
	ja: "2026年12月26日",
};

const TITLE: Record<AppLanguage, string> = {
	id: "Privacy Policy",
	en: "Privacy Policy",
	ja: "プライバシーポリシー",
};

function PrivacyPolicyPage() {
	const language = useUiStore((state) => state.language);

	return (
		<LegalPageLayout title={TITLE[language]} updatedAt={UPDATED_AT[language]}>
			{language === "en" ? (
				<>
					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							1. Overview
						</h2>
						<p className="text-muted-foreground">
							<strong className="text-foreground">Umastagram</strong> (Made By{" "}
							<strong className="text-foreground">AndraZero121</strong>) is an
							unofficial fan-made gallery and social media mockup web app
							inspired by <em>Umamusume: Pretty Derby</em> and{" "}
							<strong className="text-foreground">Instagram</strong>. This
							project is not affiliated with{" "}
							<strong className="text-foreground">Cygames, Inc.</strong> or{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>
							, runs entirely client-side in your browser, and does not collect,
							sell, or store personal data on any backend server.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							2. Data Stored Locally
						</h2>
						<p className="text-muted-foreground">
							The app only stores demo state directly inside your browser via{" "}
							<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
								localStorage
							</code>
							:
						</p>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								<strong className="text-foreground">Theme preference</strong> (
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-theme
								</code>
								) to remember a manual light or dark selection. Otherwise, the
								app automatically follows your device&apos;s system color scheme
								(
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									prefers-color-scheme
								</code>
								).
							</li>
							<li>
								<strong className="text-foreground">Language preference</strong>{" "}
								(
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-language
								</code>
								) to remember a manual language choice (English, Japanese, or
								Indonesian). When unset, IP-detected defaults are kept only in
								session memory and are not written to{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									localStorage
								</code>
								.
							</li>
							<li>
								<strong className="text-foreground">Local UI state</strong> (
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-ui-state
								</code>
								) for likes, saved posts, following list, edited profile, notes,
								and non-blob posts/statuses kept locally in your browser.
							</li>
							<li>
								<strong className="text-foreground">
									Initial notice status
								</strong>{" "}
								(
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-disclaimer-accepted-v1
								</code>
								) so the fan-project mockup disclaimer does not reappear on
								every visit.
							</li>
						</ul>
						<p className="text-muted-foreground">
							None of this data is sent to <strong>Cygames, Inc.</strong>,{" "}
							<strong>Instagram / Meta Platforms, Inc.</strong>, or any backend
							controlled by Umastagram.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							3. Media &amp; Local Uploads
						</h2>
						<p className="text-muted-foreground">
							Bundled images and videos live directly in the project assets
							folder (no external object storage such as S3 or R2). Photos or
							videos you add through the Create Post (up to 12 media items),
							Create Reels, or Create Status modals stay strictly in local
							browser memory as temporary object URLs and are never uploaded to
							any external server.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							4. Cookies &amp; Tracking
						</h2>
						<p className="text-muted-foreground">
							Umastagram does not use advertising cookies, cross-site trackers,
							or third-party analytics services.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							5. Third-Party Requests &amp; External Links
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								<strong className="text-foreground">
									Automatic language detection
								</strong>
								: Only when no manual language preference is saved, your browser
								makes a lightweight read-only request to{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									ipapi.co
								</code>{" "}
								(with fallback to{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									api.country.is
								</code>
								) solely to map your country code to Indonesian, Japanese, or
								English. Your IP address and country are never stored or logged
								by Umastagram.
							</li>
							<li>
								<strong className="text-foreground">Web fonts</strong>: The app
								may load Google Fonts when available on your device.
							</li>
							<li>
								<strong className="text-foreground">External links</strong>:
								Links to GitHub, the creator&apos;s website, and optional
								support via Saweria are governed by each service&apos;s own
								privacy policy.
							</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							6. Policy Updates
						</h2>
						<p className="text-muted-foreground">
							This Privacy Policy may be updated whenever new features are
							introduced (such as authentication, a database, or remote media
							storage). Revisions will appear on this page with an updated date.
						</p>
					</section>
				</>
			) : language === "ja" ? (
				<>
					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">1. 概要</h2>
						<p className="text-muted-foreground">
							<strong className="text-foreground">Umastagram</strong>（Made By{" "}
							<strong className="text-foreground">AndraZero121</strong>）は、
							<em>ウマ娘 プリティーダービー</em> および{" "}
							<strong className="text-foreground">Instagram</strong>{" "}
							から着想を得た非公式のファンメイド・ギャラリー／SNSモックアップWebアプリです。
							本プロジェクトは{" "}
							<strong className="text-foreground">Cygames, Inc.</strong> および{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>{" "}
							とは一切提携しておらず、すべてブラウザ側（クライアントサイド）で動作し、個人データをサーバーに収集・送信・販売しません。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							2. ローカルに保存されるデータ
						</h2>
						<p className="text-muted-foreground">
							本アプリはデモ用の状態のみをお使いのブラウザの{" "}
							<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
								localStorage
							</code>{" "}
							に保存します:
						</p>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								<strong className="text-foreground">テーマ設定</strong>（
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-theme
								</code>
								）:
								手動でライト／ダークを切り替えた場合のみ保存されます。未設定の場合は端末のシステム設定（
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									prefers-color-scheme
								</code>
								）に自動追従します。
							</li>
							<li>
								<strong className="text-foreground">言語設定</strong>（
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-language
								</code>
								）:
								手動で言語（英語・日本語・インドネシア語）を選択した場合のみ保存されます。未設定時にIP判定で選んだ言語はセッションメモリ内のみで保持され、
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									localStorage
								</code>{" "}
								には記録されません。
							</li>
							<li>
								<strong className="text-foreground">ローカルUI状態</strong>（
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-ui-state
								</code>
								）:
								いいね、保存済み、フォロー一覧、プロフィール編集内容、ノート、およびblob以外の投稿・ステータスをブラウザ内にのみ保存します。
							</li>
							<li>
								<strong className="text-foreground">初回案内の確認状態</strong>
								（
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-disclaimer-accepted-v1
								</code>
								）:
								ファンプロジェクトである旨のモーダルを毎回表示しないためのフラグです。
							</li>
						</ul>
						<p className="text-muted-foreground">
							これらのデータが <strong>Cygames, Inc.</strong>、
							<strong>Instagram / Meta Platforms, Inc.</strong>
							、またはUmastagram側のサーバーに送信されることはありません。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							3. メディアとローカルアップロード
						</h2>
						<p className="text-muted-foreground">
							同梱の画像・動画はプロジェクト内のアセットフォルダに配置されており、S3やR2などの外部ストレージは使用していません。投稿作成（最大12件）・リール作成・ステータス作成モーダルで追加した写真や動画は、ブラウザ内の一時的なオブジェクトURLとしてのみ処理され、外部サーバーへアップロードされることはありません。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							4. Cookieとトラッキング
						</h2>
						<p className="text-muted-foreground">
							Umastagramは広告Cookie、クロスサイトトラッカー、およびサードパーティ製アクセス解析を使用していません。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							5. 外部リクエストとリンク
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								<strong className="text-foreground">言語の自動判定</strong>:
								手動の言語設定が未保存の場合のみ、国コードから表示言語（インドネシア語・日本語・英語）を選ぶために{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									ipapi.co
								</code>
								（フォールバック:{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									api.country.is
								</code>
								）へ読み取り専用の軽量リクエストを送信します。IPアドレスや位置情報がUmastagramに保存・記録されることはありません。
							</li>
							<li>
								<strong className="text-foreground">Webフォント</strong>:
								端末環境に応じてGoogle Fontsを読み込む場合があります。
							</li>
							<li>
								<strong className="text-foreground">外部リンク</strong>:
								GitHub、制作者サイト、任意の応援リンク（Saweria）は各サービスのプライバシーポリシーが適用されます。
							</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							6. ポリシーの変更
						</h2>
						<p className="text-muted-foreground">
							今後新機能（認証、データベース、リモートメディア保存など）が追加された場合、本プライバシーポリシーは更新されることがあります。変更内容と最終更新日は本ページに掲載されます。
						</p>
					</section>
				</>
			) : (
				<>
					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							1. Ringkasan
						</h2>
						<p className="text-muted-foreground">
							<strong className="text-foreground">Umastagram</strong> (Made By{" "}
							<strong className="text-foreground">AndraZero121</strong>) adalah
							aplikasi web galeri dan mockup media sosial non-resmi yang
							terinspirasi dari <em>Umamusume: Pretty Derby</em> dan{" "}
							<strong className="text-foreground">Instagram</strong>. Proyek ini
							tidak berafiliasi dengan{" "}
							<strong className="text-foreground">Cygames, Inc.</strong> maupun{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>
							, berjalan sepenuhnya di sisi klien (browser), serta tidak
							mengumpulkan, menjual, atau mengirim data pribadi ke server mana
							pun.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							2. Data yang Disimpan Secara Lokal
						</h2>
						<p className="text-muted-foreground">
							Aplikasi hanya menyimpan data demo langsung di browser kamu
							menggunakan{" "}
							<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
								localStorage
							</code>
							:
						</p>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								<strong className="text-foreground">Preferensi tema</strong> (
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-theme
								</code>
								) untuk mengingat pilihan mode terang atau gelap manual. Jika
								belum diatur, tema otomatis mengikuti pengaturan perangkat (
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									prefers-color-scheme
								</code>
								).
							</li>
							<li>
								<strong className="text-foreground">Preferensi bahasa</strong> (
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-language
								</code>
								) untuk mengingat pilihan bahasa manual (Inggris, Jepang, atau
								Indonesia). Jika belum diatur, hasil deteksi IP hanya dipakai di
								memori sesi dan tidak ditulis ke{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									localStorage
								</code>
								.
							</li>
							<li>
								<strong className="text-foreground">State UI lokal</strong> (
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-ui-state
								</code>
								) untuk menyimpan suka, tersimpan, daftar ikuti, pengaturan
								profil, catatan, dan postingan/status non-blob secara lokal di
								browser.
							</li>
							<li>
								<strong className="text-foreground">
									Status informasi awal
								</strong>{" "}
								(
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									umastagram-disclaimer-accepted-v1
								</code>
								) agar modal informasi fan project tidak terus muncul setiap
								kunjungan.
							</li>
						</ul>
						<p className="text-muted-foreground">
							Tidak ada data tersebut yang dikirim ke{" "}
							<strong>Cygames, Inc.</strong>,{" "}
							<strong>Instagram / Meta Platforms, Inc.</strong>, maupun server
							pihak ketiga lainnya milik Umastagram.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							3. Media dan Unggahan Lokal
						</h2>
						<p className="text-muted-foreground">
							Gambar dan video bawaan disimpan secara lokal di folder aset
							proyek (tanpa layanan penyimpanan eksternal seperti S3 atau R2).
							Foto atau video yang kamu pilih melalui modal Buat Postingan
							(maksimal 12 media), Buat Reels, atau Buat Status hanya berada di
							memori browser sebagai URL objek sementara dan tidak pernah
							diunggah ke server luar.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							4. Cookie dan Pelacakan
						</h2>
						<p className="text-muted-foreground">
							Umastagram tidak menggunakan cookie iklan, pelacak lintas situs,
							maupun layanan analitik pihak ketiga.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							5. Layanan Pihak Ketiga dan Tautan Eksternal
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								<strong className="text-foreground">
									Deteksi bahasa otomatis
								</strong>
								: Hanya saat preferensi bahasa manual belum disimpan, browser
								melakukan permintaan baca ringan ke{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									ipapi.co
								</code>{" "}
								(dengan cadangan{" "}
								<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
									api.country.is
								</code>
								) semata-mata untuk memilih bahasa Indonesia, Jepang, atau
								Inggris. Alamat IP dan negara tidak disimpan atau dicatat oleh
								Umastagram.
							</li>
							<li>
								<strong className="text-foreground">Font web</strong>: Aplikasi
								ini dapat memuat Google Fonts jika tersedia di perangkat
								pengguna.
							</li>
							<li>
								<strong className="text-foreground">Tautan eksternal</strong>:
								Tautan ke GitHub, situs web kreator, dan dukungan sukarela
								melalui Saweria tunduk pada kebijakan privasi masing-masing
								layanan.
							</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							6. Perubahan Kebijakan
						</h2>
						<p className="text-muted-foreground">
							Kebijakan privasi ini dapat diperbarui sewaktu-waktu seiring
							penambahan fitur baru (misalnya autentikasi, basis data, atau
							penyimpanan media). Setiap perubahan akan dicantumkan di halaman
							ini beserta tanggal pembaruan terbaru.
						</p>
					</section>
				</>
			)}
		</LegalPageLayout>
	);
}
