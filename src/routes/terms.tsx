import { createFileRoute } from "@tanstack/react-router";
import { LegalPageLayout } from "#/components/LegalPageLayout";

export const Route = createFileRoute("/terms")({
	component: TermsOfServicePage,
});

function TermsOfServicePage() {
	return (
		<LegalPageLayout title="Terms Of Service" updatedAt="26 Desember 2026">
			<section className="space-y-2">
				<h2 className="text-base font-semibold text-foreground">
					1. Penerimaan Ketentuan
				</h2>
				<p className="text-muted-foreground">
					Dengan mengakses dan menggunakan Umastagram, kamu menyetujui untuk
					mematuhi Terms Of Service ini. Jika kamu tidak menyetujui salah satu
					ketentuan di bawah, mohon hentikan penggunaan aplikasi ini.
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
					<strong className="text-foreground">Instagram</strong> untuk keperluan
					pembelajaran, eksplorasi desain, dan dokumentasi pribadi. Aplikasi ini
					tidak berafiliasi dengan, disponsori oleh, atau didukung secara resmi
					oleh <strong className="text-foreground">Cygames, Inc.</strong> maupun{" "}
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
					Seluruh karakter, nama, ilustrasi, screenshot, video, dan aset terkait{" "}
					<strong className="text-foreground">
						Umamusume: Pretty Derby
					</strong>{" "}
					tetap menjadi hak milik pemilik aslinya (
					<strong className="text-foreground">Cygames, Inc.</strong> dan kreator
					terkait). Demikian pula nama merek, merek dagang, serta konsep layanan{" "}
					<strong className="text-foreground">Instagram</strong> tetap menjadi
					hak milik eksklusif{" "}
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
					4. Penggunaan yang Wajar
				</h2>
				<ul className="list-disc space-y-1 pl-5 text-muted-foreground">
					<li>
						Jangan menggunakan aplikasi ini untuk tujuan melanggar hukum,
						spam, pelecehan, atau menyebarkan konten yang merugikan pihak lain.
					</li>
					<li>
						Jangan mengklaim karya, karakter, atau aset milik pihak lain sebagai
						karya pribadi.
					</li>
					<li>
						Cantumkan kredit yang sesuai apabila membagikan ulang karya kreator
						lain.
					</li>
				</ul>
			</section>

			<section className="space-y-2">
				<h2 className="text-base font-semibold text-foreground">
					5. Penafian Jaminan
				</h2>
				<p className="text-muted-foreground">
					Aplikasi ini disediakan sebagaimana adanya (&ldquo;as is&rdquo;)
					tanpa jaminan apa pun, baik tersurat maupun tersirat. Karena masih
					berupa mockup lokal, data interaksi dapat hilang kapan saja saat
					halaman dimuat ulang atau diperbarui.
				</p>
			</section>

			<section className="space-y-2">
				<h2 className="text-base font-semibold text-foreground">
					6. Pembaruan Ketentuan
				</h2>
				<p className="text-muted-foreground">
					Ketentuan ini dapat diubah sewaktu-waktu tanpa pemberitahuan
					sebelumnya. Penggunaan berkelanjutan setelah perubahan dianggap
					sebagai bentuk persetujuan terhadap ketentuan yang diperbarui.
				</p>
			</section>
		</LegalPageLayout>
	);
}
