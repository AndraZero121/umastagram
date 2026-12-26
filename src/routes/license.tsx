import { createFileRoute } from "@tanstack/react-router";
import { LegalPageLayout } from "#/components/LegalPageLayout";

export const Route = createFileRoute("/license")({
	component: LicensePage,
});

const MIT_LICENSE_TEXT = `MIT License

Copyright (c) 2026 Umastagram, Made By AndraZero121

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

function LicensePage() {
	return (
		<LegalPageLayout title="LICENSE" updatedAt="26 Desember 2026">
			<p className="text-muted-foreground">
				Kode sumber{" "}
				<strong className="text-foreground">
					Umastagram, Made By AndraZero121
				</strong>{" "}
				dirilis di bawah lisensi MIT berikut. Pemegang hak cipta kode sumber
				tercantum pula pada file{" "}
				<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
					LICENSE
				</code>{" "}
				di root proyek.
			</p>

			<pre className="overflow-x-auto whitespace-pre-wrap rounded-2xl border border-border bg-muted/60 p-5 font-mono text-xs leading-relaxed text-foreground">
				{MIT_LICENSE_TEXT}
			</pre>

			<section className="rounded-2xl border border-border bg-card p-4">
				<h2 className="text-sm font-semibold text-foreground">
					Catatan Aset &amp; Merek Pihak Ketiga
				</h2>
				<p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
					Lisensi MIT di atas hanya berlaku untuk kode sumber antarmuka buatan{" "}
					<strong className="text-foreground">AndraZero121</strong>. Seluruh
					karakter, gambar, video, ikon, merek dagang, nama produk, dan konsep
					platform pihak ketiga — termasuk hak milik{" "}
					<strong className="text-foreground">Cygames, Inc.</strong> (
					<em>Umamusume: Pretty Derby</em>) serta{" "}
					<strong className="text-foreground">
						Instagram / Meta Platforms, Inc.
					</strong>{" "}
					— tidak tercakup dalam lisensi ini dan sepenuhnya tetap menjadi milik
					pemilik serta kreator masing-masing.
				</p>
			</section>
		</LegalPageLayout>
	);
}
