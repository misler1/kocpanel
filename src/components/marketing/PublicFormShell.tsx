import Image from 'next/image';
import Link from 'next/link';
import { IconArrowLeft, IconArrowUpRight, IconShieldCheck } from '@tabler/icons-react';

export function PublicFormShell({ children, consultation = false }: { children: React.ReactNode; consultation?: boolean }) {
  return (
    <div className="kd-premium kd-public-form">
      <header className="kd-public-form-header">
        <Link href="/" aria-label="KoçDefterim ana sayfa">
          <Image src="/brand/kocdefterim-logo.png?v=2" width={260} height={75} alt="KoçDefterim" priority />
        </Link>
        <Link href="/" className="kd-form-home"><IconArrowLeft size={17} aria-hidden="true" /> Ana sayfa</Link>
      </header>
      <div className="kd-public-form-grid">
        <aside className="kd-form-editorial">
          <div>
            <p className="kd-form-eyebrow">{consultation ? 'BİREBİR KOÇLUK' : 'KOÇDEFTERİM · HESAP'}</p>
            <p className="kd-form-editorial-title">{consultation ? <>Her öğrencinin<br />{' '}yolu <em>farklı.</em></> : <>Hedeflerine<br />{' '}bir adım <em>daha yakın.</em></>}</p>
            <p className="kd-form-editorial-text">{consultation ? 'Öğrencinin ihtiyaçlarını ve hedeflerini birlikte konuşalım. Görüşme talebi kayıt yükümlülüğü oluşturmaz.' : 'Öğrenci, veli ve koçların aynı çalışma düzeninde buluştuğu KoçDefterim.'}</p>
          </div>
          <div className="kd-form-editorial-foot">
            <IconShieldCheck size={22} stroke={1.5} aria-hidden="true" />
            <Link href="/gizlilik">Gizlilik ve kişisel veriler <IconArrowUpRight size={14} aria-hidden="true" /></Link>
          </div>
        </aside>
        <div className="kd-form-pane">{children}</div>
      </div>
      <footer className="kd-public-form-footer"><span>KoçDefterim</span><div><Link href="/gizlilik">Gizlilik</Link><Link href="/kvkk">KVKK</Link><Link href="/kullanim-kosullari">Kullanım koşulları</Link></div></footer>
    </div>
  );
}
