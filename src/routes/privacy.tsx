import { createFileRoute } from "@tanstack/react-router";
import { LegalPageLayout } from "#/components/LegalPageLayout";

export const Route = createFileRoute("/privacy")({
	component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
	return (
		<LegalPageLayout title="Privacy Policy" updatedAt="26 Desember 2026">
			<section className="space-y-2">
				<h2 className="text-base font-semibold text-foreground">
					1. Ringkasan
				</h2>
				<p className="text-muted-foreground">
					<strong className="text-foreground">Umastagram</strong> (Made By{" "}
					<strong className="text-foreground">AndraZero121</strong>) adalah
					aplikasi web galeri dan mockup media sosial non-resmi yang terinspirasi
					dari <em>Umamusume: Pretty Derby</em> dan{" "}
					<strong className="text-foreground">Instagram</strong>. Proyek ini
					tidak berafiliasi dengan{" "}
					<strong className="text-foreground">Cygames, Inc.</strong> maupun{" "}
					<strong className="text-foreground">
						Instagram / Meta Platforms, Inc.
					</strong>
					, berjalan sepenuhnya di sisi klien (browser), serta tidak
					mengumpulkan, menjual, atau mengirim data pribadi ke server mana pun.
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
						) untuk mengingat pilihan mode terang atau gelap.
					</li>
					<li>
						<strong className="text-foreground">State UI lokal</strong> (
						<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
							umastagram-ui-state
						</code>
						) untuk menyimpan suka, tersimpan, daftar ikuti, pengaturan profil,
						catatan, dan postingan/status non-blob secara lokal di browser.
					</li>
					<li>
						<strong className="text-foreground">Status informasi awal</strong> (
						<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
							umastagram-disclaimer-accepted-v1
						</code>
						) agar modal informasi fan project tidak terus muncul setiap kunjungan.
					</li>
				</ul>
				<p className="text-muted-foreground">
					Tidak ada data tersebut yang dikirim ke{" "}
					<strong>Cygames, Inc.</strong>,{" "}
					<strong>Instagram / Meta Platforms, Inc.</strong>, maupun server pihak
					ketiga lainnya.
				</p>
			</section>

			<section className="space-y-2">
				<h2 className="text-base font-semibold text-foreground">
					3. Media dan Penyimpanan File
				</h2>
				<p className="text-muted-foreground">
					Gambar dan video yang ditampilkan disimpan secara lokal di folder aset
					proyek (tanpa layanan penyimpanan eksternal seperti S3 atau R2).
					Tidak ada unggahan file ke server luar yang dilakukan oleh aplikasi
					ini.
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
					5. Layanan Pihak Ketiga
				</h2>
				<p className="text-muted-foreground">
					Aplikasi ini dapat memuat font web (Google Fonts) jika tersedia di
					perangkat pengguna. Tautan eksternal (seperti GitHub atau situs web
					terkait) tunduk pada kebijakan privasi masing-masing layanan.
				</p>
			</section>

			<section className="space-y-2">
				<h2 className="text-base font-semibold text-foreground">
					6. Perubahan Kebijakan
				</h2>
				<p className="text-muted-foreground">
					Kebijakan privasi ini dapat diperbarui sewaktu-waktu seiring
					penambahan fitur baru (misalnya autentikasi, basis data, atau
					penyimpanan media). Setiap perubahan akan dicantumkan di halaman ini
					beserta tanggal pembaruan terbaru.
				</p>
			</section>
		</LegalPageLayout>
	);
}
