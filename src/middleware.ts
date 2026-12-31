import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const PUBLIC_MARKETING_PREFIXES = [
  '/gorusme-talebi',
  '/hakkimizda',
  '/koclarimiz',
  '/hizmetlerimiz',
  '/yks',
  '/lgs',
  '/dil-sinav-koclugu',
  '/diger-sinavlar',
  // Arama odaklı tanıtım sayfaları (src/lib/landing-content.ts)
  '/koc-defterim',
  '/yks-kocu',
  '/online-yks-kocu',
  '/lgs-kocu',
  '/egitim-kocu',
  '/ders-takibi',
  // Uygulama kurulum rehberi
  '/uygulama',
  // Web sitesi panelinden eklenen sayfalar (src/app/sayfa/[slug])
  '/sayfa',
  // Yasal metinler (src/lib/legal.ts): kayıt formundan giriş yapmadan da açılır
  '/kvkk',
  '/acik-riza',
  '/gizlilik',
  '/kullanim-kosullari',
];

// /sifre-sifirla sayfasıyla aynı ad (orada tarayıcıda yazılıyor)
const RECOVERY_COOKIE = 'pw_recovery';

function isPublicMarketingPath(pathname: string) {
  return PUBLIC_MARKETING_PREFIXES.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  // Ajanda adresi küçük harfe taşındı. next.config yönlendirmeleri harf duyarsız olduğu için
  // (/ajanda'yı da yakalayıp döngüye girer) eski adres burada, birebir eşleşmeyle yönlendirilir.
  if (pathname === '/Ajanda') {
    const url = request.nextUrl.clone();
    url.pathname = '/ajanda';
    return NextResponse.redirect(url, 308);
  }

  const isAuthPage =
    pathname.startsWith('/giris') ||
    (pathname.startsWith('/kayit') && !pathname.startsWith('/kayit-formu')) ||
    pathname.startsWith('/sifremi-unuttum') ||
    pathname.startsWith('/sifre-sifirla');

  const isPublicPage =
    pathname.startsWith('/anket') ||
    pathname.startsWith('/kayit-formu') ||
    pathname === '/api/gorusme-talebi' ||
    pathname === '/api/ogrenci/kayit' ||
    pathname === '/api/ogrenci/sifre-sifirla' ||
    pathname === '/api/ogrenci/kocler' ||
    // Veliye gönderilen rapor linki: giriş gerektirmez, erişim linkteki tahmin edilemez anahtarla
    pathname.startsWith('/rapor/') ||
    // Arama motoru dosyaları: oturumsuz istekte /giris'e yönlenirse Google robots/sitemap okuyamaz
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/manifest.json' ||
    // PWA: service worker, çevrimdışı sayfası ve veritabanının telefon bildirimi çağrısı (kendi parolasıyla doğrulanır)
    pathname === '/sw.js' ||
    pathname === '/offline.html' ||
    pathname === '/api/push/send' ||
    // Hesap onay e-postası: veritabanı tetikleyicisi çağırır (aynı parolayla doğrulanır)
    pathname === '/api/eposta/hesap-onay' ||
    /^\/google[0-9a-f]+\.html$/.test(pathname) ||
    isPublicMarketingPath(pathname);

  const isOnayPage = pathname.startsWith('/onay-bekleniyor');
  const isResetPage = pathname.startsWith('/sifre-sifirla');
  // Şifre sıfırlama linkiyle açılan oturum: yeni şifre belirlenene kadar yalnızca /sifre-sifirla kullanılabilir.
  const recoveryPending = request.cookies.get(RECOVERY_COOKIE)?.value === '1';

  if (isPublicPage) {
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && recoveryPending) {
    // Oturum kapanmış: bayrak artık geçersiz (aynı tarayıcıda giriş yapacak başka kullanıcıyı etkilemesin)
    response.cookies.delete(RECOVERY_COOKIE);
  }

  if (!user && !isAuthPage && !isOnayPage && pathname !== '/') {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/veli' || pathname.startsWith('/veli/') ? '/giris/veli' : '/giris';
    return NextResponse.redirect(url);
  }

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_approved, is_admin, role, must_change_password')
      .eq('id', user.id)
      .single();

    if (recoveryPending && !isResetPage) {
      const url = request.nextUrl.clone();
      url.pathname = '/sifre-sifirla';
      url.search = '';
      return NextResponse.redirect(url);
    }

    const isStudent = profile?.role === 'ogrenci';
    const isParent = profile?.role === 'veli';
    const isStudentArea = pathname === '/ogrenci' || pathname.startsWith('/ogrenci/') || pathname.startsWith('/api/ogrenci/');
    // '/veli-gorusmeleri' koç sayfasıdır; veli alanı yalnızca '/veli' ve '/veli/...'
    const isParentArea = pathname === '/veli' || pathname.startsWith('/veli/');
    // Her rolün kullandığı ortak API (telefon bildirimi aboneliği)
    // Hesap silme de her rolün kendi hesabı için (öğrenci / veli dahil)
    // "Bize bildir" fotoğrafı da her rol için
    const isSharedApi = pathname.startsWith('/api/push/') || pathname === '/api/hesap/sil' || pathname === '/api/geri-bildirim/foto';

    // Giriş yapmış kullanıcı giriş/kayıt sayfasına gelirse rolüne göre yönlendir
    if (isAuthPage && !isResetPage) {
      const url = request.nextUrl.clone();
      const davet = request.nextUrl.searchParams.get('davet');
      // Hesabı olan koç kurum davet bağlantısını açtı: Abonelik sayfasında "Kuruma katıl"
      url.pathname = isStudent ? '/ogrenci' : isParent ? '/veli' : davet ? '/abonelik' : '/anasayfa';
      url.search = davet && !isStudent && !isParent ? `?davet=${encodeURIComponent(davet)}` : '';
      return NextResponse.redirect(url);
    }

    if (!isOnayPage && !isResetPage) {
      // Profili olmayan hesap (ör. kayıt yarıda kaldı ya da API ile doğrudan açıldı) onaylı sayılmaz
      if (!profile || !profile.is_approved) {
        const url = request.nextUrl.clone();
        url.pathname = '/onay-bekleniyor';
        return NextResponse.redirect(url);
      }

      // Öğrenci yalnızca öğrenci alanına girebilir (koç sayfaları ve koç API'leri kapalı)
      if (isStudent && !isStudentArea && !isSharedApi && pathname !== '/') {
        const url = request.nextUrl.clone();
        url.pathname = '/ogrenci';
        return NextResponse.redirect(url);
      }

      // Veli yalnızca veli alanına girebilir
      if (isParent && !isParentArea && !isSharedApi && pathname !== '/') {
        const url = request.nextUrl.clone();
        url.pathname = '/veli';
        return NextResponse.redirect(url);
      }
      if (!isParent && isParentArea) {
        const url = request.nextUrl.clone();
        url.pathname = isStudent ? '/ogrenci' : '/anasayfa';
        return NextResponse.redirect(url);
      }

      // Koç/öğretmen öğrenci sayfalarına girmesin (öğrenci hesap-oluştur API'si koç içindir)
      if (!isStudent && !isParent && (pathname === '/ogrenci' || pathname.startsWith('/ogrenci/'))) {
        const url = request.nextUrl.clone();
        url.pathname = '/anasayfa';
        return NextResponse.redirect(url);
      }

      // Telefonla açılan personel hesabı: ilk girişte şifre değiştirme ve e-posta adımı (/hesap-kurulumu)
      const isSetupPage = pathname.startsWith('/hesap-kurulumu') || pathname.startsWith('/api/personel/kurulum');
      if (!isStudent && !isParent && (profile as { must_change_password?: boolean } | null)?.must_change_password
          && !isSetupPage && !isSharedApi && !pathname.startsWith('/_next')) {
        const url = request.nextUrl.clone();
        url.pathname = '/hesap-kurulumu';
        url.search = '';
        return NextResponse.redirect(url);
      }

      if (pathname.startsWith('/kazanim-havuzu') && !profile?.is_admin) {
        const url = request.nextUrl.clone();
        url.pathname = '/anasayfa';
        return NextResponse.redirect(url);
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
