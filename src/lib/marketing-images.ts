export type MarketingImage = { src: string; alt: string };

function cover(file: string, alt: string): MarketingImage {
  return { src: `/images/marketing/${file}.webp`, alt };
}

export const marketingImages = {
  home: cover('home-musa-isler-gorusme-v4', 'Psikolojik Danışman Musa İşler, bir öğrenciyle aynı masada otururken kameraya bakıyor'),
  hakkimizda: cover('hakkimizda', 'Bir okulun rehberlik odasında defter ve iki görüşme koltuğu'),
  hizmetlerimiz: cover('hizmetlerimiz', 'Haftalık plan, işaretlenmiş deneme kâğıdı ve gelişim raporu'),
  koclarimiz: cover('koclarimiz', 'Birebir görüşmeler için hazırlanmış iki koltuklu çalışma alanı'),
  uygulama: cover('uygulama', 'Yan yana duran iki farklı akıllı telefon'),
  yks: cover('yks-rehberi', 'Üniversite sınavı denemesi çözen öğrencilerin bulunduğu salon'),
  'yks-kocu': cover('yks', 'Açık matematik defterinde soru üzerinde çalışan öğrenci'),
  lgs: cover('lgs-rehberi', 'Okul koridorunda çalışma kitabını taşıyan bir ortaokul öğrencisi'),
  'lgs-kocu': cover('lgs', 'Birlikte deftere bakan öğrenci ve velisi'),
  'egitim-kocu': cover('istanbul', 'Çalışma masasının arkasındaki pencereden görünen İstanbul Boğazı'),
  'dil-sinav-koclugu': cover('dil', 'Dil çalışması için masada duran kulaklık, kelime kartları ve defter'),
  'diger-sinavlar': cover('diger-sinavlar', 'İşten döndükten sonra lambasını yakıp sınava çalışan yetişkin'),
  'koc-defterim': cover('koc-defterim', 'Çalışma defterinin yanına telefonunu bırakan öğrenci'),
  'ders-takibi': cover('ders-takibi', 'Haftalık çalışma çizelgesine ilerleme notu ekleyen bir el'),
  kvkk: cover('kvkk', 'Kalkan simgesi taşıyan kapalı öğrenci dosyası'),
  'acik-riza': cover('acik-riza', 'İşaretlenmemiş seçim kutularının üzerinde duran kalem'),
  gizlilik: cover('gizlilik', 'Kapalı dizüstü bilgisayarın yanında küçük bir metal kilit'),
  'kullanim-kosullari': cover('kullanim-kosullari', 'Bir arada tutulan sözleşme sayfaları ve dolma kalem'),
};

const articleCovers: Readonly<Record<string, MarketingImage>> = {
  'yks/son-yilin-istatistikleri': cover('yks-istatistikleri', 'Sınav verilerini temsil eden farklı boylarda mavi sütunlar ve optik form'),
  'yks/en-iyi-universiteler': cover('en-iyi-universiteler', 'Çağdaş bir üniversite kütüphanesinin dış avlusundan geçen öğrenciler'),
  'yks/en-cok-kazanan-bolumler-2026': cover('en-cok-kazanan-bolumler', 'Diploma, hesap makinesi ve farklı uzmanlık alanlarını temsil eden araçlar'),
  'yks/gelecegin-meslekleri': cover('gelecegin-meslekleri', 'Bir üniversite laboratuvarında robot kolun ayarını yapan mühendis adayı'),
  'yks/netlerim-neden-artmiyor': cover('netlerim-neden-artmiyor', 'Yan yana incelenen üç işaretli deneme kitapçığı'),
  'yks/tyt-mi-ayt-mi-oncelikli': cover('tyt-mi-ayt-mi-oncelikli', 'Bir saatin iki yanında duran farklı sınav çalışma kitapları'),
  'yks/yksde-zaman-yetmiyor-ne-yapmaliyim': cover('yks-zaman-yonetimi', 'Deneme kitapçığı ve sınav süresini izlemek için kullanılan analog saat'),
  'lgs/en-iyi-liseler': cover('en-iyi-liseler', 'Ağaçlarla çevrili tarihî bir lise avlusu'),
  'lgs/lgs-ogrencisi-gunluk-kac-saat-calismali': cover('lgs-gunluk-calisma', 'Akşam çalışmasını bitirip masa lambasını kapatan öğrenci'),
  'lgs/son-senenin-taban-puanlari': cover('lgs-taban-puanlari', 'Ekrandaki okul tablosunu karşılaştıran öğrenci ve velinin elleri'),
  'lgs/lgs-matematik-fen-turkce-nasil-calisilir': cover('lgs-dersler', 'Matematik, fen ve Türkçe çalışmasını temsil eden pergel, yaprak örneği ve kitap'),
  'lgs/lgsde-stres-oluyorum-sinav-korkusu': cover('lgs-sinav-stresi', 'Sınav sabahı mutfak masasında kupasını tutan öğrenci'),
  'lgs/ders-calismak-istemiyorum-motivasyonum-dustu': cover('ders-motivasyonu-v2', 'Çalışma masasında ara verip pencereden dışarı bakan öğrenci'),
  'lgs/yuzdelik-dilim-nedir-lise-tercihi-nasil-yapilir': cover('lgs-yuzdelik-dilim', 'Bir ulaşım haritası üzerinde farklı lise seçeneklerini temsil eden okul maketleri'),
  'dil-sinav-koclugu/ydt-nedir-soru-dagilimi': cover('ydt-soru-dagilimi', 'Farklı soru bölümlerine ayrılmış dil sınavı kitapçığı ve optik form'),
  'dil-sinav-koclugu/gunde-kac-kelime-ogrenilmeli-kelime-nasil-kalici-ogrenilir': cover('dil-kelime-ogrenme', 'Tekrar durumuna göre renkli gruplara ayrılan kelime kartları'),
  'dil-sinav-koclugu/ydtde-60-netten-70-nete-nasil-cikilir': cover('ydt-60-70-net', 'Öğrencinin yanlışlarını işaretlediği üç dil denemesi'),
  'dil-sinav-koclugu/reading-hizini-artirma-yontemleri': cover('reading-hizi', 'Açık kitaptaki satırı cetvelle takip eden bir el'),
  'dil-sinav-koclugu/ydtde-gunluk-kac-soru-cozulmeli': cover('ydt-gunluk-soru', 'Günlük soru setleri, açık haftalık çizelge ve kronometre'),
  'dil-sinav-koclugu/dil-puaniyla-hangi-bolumler-tercih-edilebilir': cover('dil-puani-bolumler', 'Üniversitenin çeviri laboratuvarındaki bir öğrencinin çalışma kabini'),
};

export function getArticleCover(category: string, slug: string): MarketingImage | undefined {
  return articleCovers[`${category}/${slug}`];
}
