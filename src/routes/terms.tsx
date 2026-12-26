import { createFileRoute } from "@tanstack/react-router";
import { LegalPageLayout } from "#/components/LegalPageLayout";
import type { AppLanguage } from "#/lib/i18n";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/terms")({
	component: TermsOfServicePage,
});

const UPDATED_AT: Record<AppLanguage, string> = {
	id: "26 Desember 2026",
	en: "December 26, 2026",
	ja: "2026年12月26日",
};

const TITLE: Record<AppLanguage, string> = {
	id: "Terms Of Service",
	en: "Terms Of Service",
	ja: "利用規約（Terms Of Service）",
};

function TermsOfServicePage() {
	const language = useUiStore((state) => state.language);

	return (
		<LegalPageLayout title={TITLE[language]} updatedAt={UPDATED_AT[language]}>
			{language === "en" ? (
				<>
					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							1. Acceptance of Terms
						</h2>
						<p className="text-muted-foreground">
							By accessing and using Umastagram, you agree to comply with these
							Terms Of Service. If you do not agree with any part of these
							terms, please stop using this application.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							2. Project Purpose
						</h2>
						<p className="text-muted-foreground">
							<strong className="text-foreground">Umastagram</strong> (Made By{" "}
							<strong className="text-foreground">AndraZero121</strong>) is a
							fan-made web project and social media gallery mockup inspired by{" "}
							<em>Umamusume: Pretty Derby</em> and{" "}
							<strong className="text-foreground">Instagram</strong> for
							learning, UI exploration, and personal documentation. This app is
							not affiliated with, sponsored by, or officially endorsed by{" "}
							<strong className="text-foreground">Cygames, Inc.</strong> or{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							3. Intellectual Property Rights
						</h2>
						<p className="text-muted-foreground">
							All characters, names, illustrations, screenshots, videos, and
							assets related to{" "}
							<strong className="text-foreground">
								Umamusume: Pretty Derby
							</strong>{" "}
							remain the property of their original owners (
							<strong className="text-foreground">Cygames, Inc.</strong> and
							respective creators). Likewise, the{" "}
							<strong className="text-foreground">Instagram</strong> brand name,
							trademarks, and platform concepts remain the exclusive property of{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>{" "}
							The web interface source code is owned by{" "}
							<strong className="text-foreground">
								Umastagram, Made By AndraZero121
							</strong>{" "}
							and licensed separately under the{" "}
							<strong className="text-foreground">LICENSE</strong> page.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							4. Local Mockup Features &amp; Language Detection
						</h2>
						<p className="text-muted-foreground">
							Interactive features—including posts, multi-media uploads (up to
							12 items per post), UmaReels, statuses, notes, comments, likes,
							saved items, and messages—run strictly as a local mockup without a
							database. Uploaded files remain inside your browser session and
							are never uploaded externally. Multi-language support (English,
							Japanese, and Indonesian) may perform a read-only IP country
							lookup when no language preference has been saved manually.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							5. Acceptable Use &amp; Voluntary Support
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								Do not use this application for unlawful activity, spam,
								harassment, or sharing harmful content.
							</li>
							<li>
								Do not claim third-party characters, artwork, or assets as your
								own.
							</li>
							<li>
								Give appropriate credit whenever resharing other creators&apos;
								work.
							</li>
							<li>
								Optional support links (such as Saweria) are purely voluntary
								donations to support development and are not affiliated with{" "}
								<strong>Cygames, Inc.</strong> or{" "}
								<strong>Instagram / Meta Platforms, Inc.</strong>
							</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							6. Disclaimer of Warranties
						</h2>
						<p className="text-muted-foreground">
							This application is provided &ldquo;as is&rdquo; without any
							express or implied warranties. Because it operates as a local
							mockup, interactive state and temporary media previews may be
							reset whenever the page reloads or updates.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							7. Changes to Terms
						</h2>
						<p className="text-muted-foreground">
							These terms may be updated at any time without prior notice.
							Continued use after changes are posted constitutes acceptance of
							the updated terms.
						</p>
					</section>
				</>
			) : language === "ja" ? (
				<>
					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							1. 規約への同意
						</h2>
						<p className="text-muted-foreground">
							Umastagramにアクセス・利用することで、本利用規約に同意したものとみなされます。いずれかの条項に同意できない場合は、利用を中止してください。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							2. プロジェクトの目的
						</h2>
						<p className="text-muted-foreground">
							<strong className="text-foreground">Umastagram</strong>（Made By{" "}
							<strong className="text-foreground">AndraZero121</strong>）は、
							<em>ウマ娘 プリティーダービー</em> および{" "}
							<strong className="text-foreground">Instagram</strong>{" "}
							から着想を得た、学習・UI探索・個人記録向けのファンメイドWebプロジェクトおよびSNSギャラリーモックアップです。
							本アプリは{" "}
							<strong className="text-foreground">Cygames, Inc.</strong> および{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>{" "}
							とは一切提携・後援・公式承認されていません。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							3. 知的財産権
						</h2>
						<p className="text-muted-foreground">
							<strong className="text-foreground">
								ウマ娘 プリティーダービー
							</strong>{" "}
							に関連するすべてのキャラクター、名称、イラスト、スクリーンショット、動画、その他アセットの権利は元の権利者（
							<strong className="text-foreground">Cygames, Inc.</strong>{" "}
							および各制作者）に帰属します。同様に、
							<strong className="text-foreground">Instagram</strong>{" "}
							のブランド名、商標、プラットフォーム概念は{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>{" "}
							の独占的財産です。Webインターフェースのソースコードは{" "}
							<strong className="text-foreground">
								Umastagram, Made By AndraZero121
							</strong>{" "}
							が権利を保有し、
							<strong className="text-foreground">LICENSE</strong>{" "}
							ページに基づき個別にライセンスされています。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							4. ローカルモックアップ機能と言語自動判定
						</h2>
						<p className="text-muted-foreground">
							投稿、複数メディア追加（1投稿あたり最大12件）、UmaReels、ステータス、ノート、コメント、いいね、保存、メッセージ等の機能はすべてデータベースを使用しないローカルモックアップとして動作します。追加したファイルはブラウザのセッション内でのみ扱われ、外部サーバーには送信されません。また、多言語表示（英語・日本語・インドネシア語）において手動設定が未保存の場合は、読み取り専用のIP国コード判定を使用する場合があります。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							5. 適切な利用と任意のサポート
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								違法行為、スパム、嫌がらせ、他者に損害を与えるコンテンツの拡散に本アプリを利用しないでください。
							</li>
							<li>
								第三者のキャラクター、作品、アセットを自身の制作物として主張しないでください。
							</li>
							<li>
								他者の作品を共有する際は、適切なクレジットを表記してください。
							</li>
							<li>
								Saweria等の応援リンクは開発支援のための任意寄付であり、
								<strong>Cygames, Inc.</strong> および{" "}
								<strong>Instagram / Meta Platforms, Inc.</strong>{" "}
								とは関係ありません。
							</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							6. 保証の否認
						</h2>
						<p className="text-muted-foreground">
							本アプリは明示・黙示を問わずいかなる保証もなく「現状有姿（as
							is）」で提供されます。ローカルモックアップのため、再読み込みや更新時に操作状態や一時的なメディアプレビューが失われる場合があります。
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							7. 規約の更新
						</h2>
						<p className="text-muted-foreground">
							本規約は事前通知なく変更される場合があります。変更後も引き続き利用された場合、更新後の規約に同意したものとみなされます。
						</p>
					</section>
				</>
			) : (
				<>
					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							1. Penerimaan Ketentuan
						</h2>
						<p className="text-muted-foreground">
							Dengan mengakses dan menggunakan Umastagram, kamu menyetujui untuk
							mematuhi Terms Of Service ini. Jika kamu tidak menyetujui salah
							satu ketentuan di bawah, mohon hentikan penggunaan aplikasi ini.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							2. Tujuan Proyek
						</h2>
						<p className="text-muted-foreground">
							<strong className="text-foreground">Umastagram</strong> (Made By{" "}
							<strong className="text-foreground">AndraZero121</strong>) dibuat
							sebagai proyek web penggemar (<em>fan-made</em>) dan mockup galeri
							media sosial yang terinspirasi oleh{" "}
							<em>Umamusume: Pretty Derby</em> dan{" "}
							<strong className="text-foreground">Instagram</strong> untuk
							keperluan pembelajaran, eksplorasi desain, dan dokumentasi
							pribadi. Aplikasi ini tidak berafiliasi dengan, disponsori oleh,
							atau didukung secara resmi oleh{" "}
							<strong className="text-foreground">Cygames, Inc.</strong> maupun{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							3. Hak Kekayaan Intelektual
						</h2>
						<p className="text-muted-foreground">
							Seluruh karakter, nama, ilustrasi, screenshot, video, dan aset
							terkait{" "}
							<strong className="text-foreground">
								Umamusume: Pretty Derby
							</strong>{" "}
							tetap menjadi hak milik pemilik aslinya (
							<strong className="text-foreground">Cygames, Inc.</strong> dan
							kreator terkait). Demikian pula nama merek, merek dagang, serta
							konsep layanan{" "}
							<strong className="text-foreground">Instagram</strong> tetap
							menjadi hak milik eksklusif{" "}
							<strong className="text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>{" "}
							Kode sumber antarmuka web dimiliki oleh{" "}
							<strong className="text-foreground">
								Umastagram, Made By AndraZero121
							</strong>{" "}
							dan dilisensikan terpisah sesuai halaman{" "}
							<strong className="text-foreground">LICENSE</strong>.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							4. Fitur Mockup Lokal dan Deteksi Bahasa
						</h2>
						<p className="text-muted-foreground">
							Fitur interaktif—termasuk postingan, unggahan multi-media (hingga
							12 item per postingan), UmaReels, status, catatan, komentar, suka,
							tersimpan, dan pesan—berjalan sebagai mockup lokal tanpa basis
							data. File yang dipilih tetap berada di sesi browser pengguna dan
							tidak diunggah ke server eksternal. Dukungan multi-bahasa
							(Inggris, Jepang, dan Indonesia) dapat melakukan pemeriksaan kode
							negara berbasis IP secara baca-saja apabila bahasa manual belum
							disimpan.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							5. Penggunaan yang Wajar dan Dukungan Sukarela
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
							<li>
								Jangan menggunakan aplikasi ini untuk tujuan melanggar hukum,
								spam, pelecehan, atau menyebarkan konten yang merugikan pihak
								lain.
							</li>
							<li>
								Jangan mengklaim karya, karakter, atau aset milik pihak lain
								sebagai karya pribadi.
							</li>
							<li>
								Cantumkan kredit yang sesuai apabila membagikan ulang karya
								kreator lain.
							</li>
							<li>
								Tautan dukungan opsional (seperti Saweria) bersifat sukarela
								untuk mendukung pengembangan proyek dan tidak terkait dengan{" "}
								<strong>Cygames, Inc.</strong> maupun{" "}
								<strong>Instagram / Meta Platforms, Inc.</strong>
							</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							6. Penafian Jaminan
						</h2>
						<p className="text-muted-foreground">
							Aplikasi ini disediakan sebagaimana adanya (&ldquo;as is&rdquo;)
							tanpa jaminan apa pun, baik tersurat maupun tersirat. Karena masih
							berupa mockup lokal, data interaksi dan pratinjau media sementara
							dapat hilang kapan saja saat halaman dimuat ulang atau diperbarui.
						</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-semibold text-foreground">
							7. Pembaruan Ketentuan
						</h2>
						<p className="text-muted-foreground">
							Ketentuan ini dapat diubah sewaktu-waktu tanpa pemberitahuan
							sebelumnya. Penggunaan berkelanjutan setelah perubahan dianggap
							sebagai bentuk persetujuan terhadap ketentuan yang diperbarui.
						</p>
					</section>
				</>
			)}
		</LegalPageLayout>
	);
}
