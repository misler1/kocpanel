const rows = [
  { subject: 'TYT Matematik', tasks: '5/6', questions: '90 / 120' },
  { subject: 'TYT Türkçe', tasks: '4/6', questions: '70 / 90' },
  { subject: 'AYT Fizik', tasks: '3/4', questions: '45 / 60' },
];

/** Public, static illustration only; never reads a student's report or records. */
export function PremiumTrackingExample() {
  return (
    <section aria-labelledby="kd-tracking-example-title" className="border-y border-[var(--kd-line)] bg-[var(--kd-paper)]">
      <div className="mx-auto grid max-w-6xl items-center gap-9 px-5 py-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:py-16">
        <div>
          <p className="kd-kicker">Takip sistemi</p>
          <h2 id="kd-tracking-example-title" className="mt-4 font-[family-name:var(--font-display)] text-3xl leading-tight text-[var(--kd-ink)] lg:text-4xl">Çalışma süreci, somut verilerle görünür.</h2>
          <p className="mt-5 text-base leading-relaxed text-[var(--kd-muted)]">Birebir koçlukta sadece program hazırlanmaz. Tamamlanan görevler, çalışma hedefleri ve deneme sonuçları birlikte değerlendirilir; bir sonraki adım öğrencinin ihtiyacına göre belirlenir.</p>
          <ul className="mt-6 space-y-3 text-[15px] leading-relaxed text-[var(--kd-ink)]">
            <li className="border-l-2 border-[var(--kd-brass)] pl-3">Ders bazında plan, hedef ve gerçekleşen çalışma</li>
            <li className="border-l-2 border-[var(--kd-brass)] pl-3">TYT–AYT deneme sonuçları ve hedef net takibi</li>
            <li className="border-l-2 border-[var(--kd-brass)] pl-3">Veli bilgilendirmesinde değerlendirilebilen takip raporu</li>
          </ul>
        </div>
        <figure className="min-w-0 border border-[var(--kd-line)] border-t-4 border-t-[var(--kd-brass)] bg-[var(--kd-white)] px-4 py-5 shadow-[0_16px_45px_#172d3b0b] sm:p-7">
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--kd-line)] pb-4">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-[var(--kd-brass)]">Temsili görünüm</p><h3 className="mt-2 font-[family-name:var(--font-display)] text-xl text-[var(--kd-ink)] sm:text-2xl">Öğrenci gelişim raporu</h3></div>
            <span className="border border-[var(--kd-line)] px-2 py-1 text-xs font-semibold text-[var(--kd-muted)]">Örnek veri</span>
          </figcaption>
          <dl className="grid grid-cols-2 gap-3 border-b border-[var(--kd-line)] py-5 sm:gap-6">
            <div><dt className="text-sm text-[var(--kd-muted)]">Tamamlanan görev</dt><dd className="mt-1 text-xl font-semibold tabular-nums text-[var(--kd-ink)] sm:text-2xl">12 / 16</dd></div>
            <div><dt className="text-sm text-[var(--kd-muted)]">Çözülen / hedef soru</dt><dd className="mt-1 text-xl font-semibold tabular-nums text-[var(--kd-ink)] sm:text-2xl">205 / 270</dd></div>
          </dl>
          <table className="mt-5 w-full table-fixed text-left text-xs sm:text-sm">
            <caption className="sr-only">Temsili haftalık program takibi, ders bazında</caption>
            <thead><tr className="border-b border-[var(--kd-line)] text-[var(--kd-muted)]"><th scope="col" className="w-[40%] pb-2 font-medium">Ders</th><th scope="col" className="w-[23%] pb-2 pr-1 text-right font-medium">Görev</th><th scope="col" className="w-[37%] pb-2 text-right font-medium">Çözülen / hedef</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.subject} className="border-b border-[var(--kd-line)] text-[var(--kd-ink)]"><th scope="row" className="py-3 pr-1 font-medium">{row.subject}</th><td className="py-3 pr-1 text-right tabular-nums">{row.tasks}</td><td className="py-3 text-right tabular-nums">{row.questions}</td></tr>)}</tbody>
          </table>
          <p className="mt-4 text-xs leading-relaxed text-[var(--kd-muted)]">Tamamen kurgusal örnek değerlerdir; gerçek öğrenci bilgisi, başarı sonucu veya başarı taahhüdü içermez. Gerçek takip, öğrencinin kendi verilerine göre oluşturulur.</p>
        </figure>
      </div>
    </section>
  );
}
