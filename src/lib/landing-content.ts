import { learningReview, lgsGuide, yksGuide, type EditorialSource } from './editorial-sources';

export type LandingPage = {
  slug: string;
  navLabel: string;
  metaTitle: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: readonly string[];
  sections: readonly { title: string; body: readonly string[] }[];
  faq: readonly { q: string; a: string }[];
  sources: readonly EditorialSource[];
  coaching?: boolean;
};

export const LANDING_PAGES = [
  {
    slug: 'koc-defterim',
    navLabel: 'KoçDefterim nedir?',
    metaTitle: 'KoçDefterim Nedir? Program, Deneme ve Veli Takibi',
    description: 'KoçDefterim’in öğrenci, koç ve veli ekranları nasıl çalışır? Bir haftalık programdan deneme analizine, örnek bir çalışma gününe göz atın.',
    eyebrow: 'KoçDefterim uygulaması',
    h1: 'Bir haftalık çalışma KoçDefterim’de nasıl görünür?',
    intro: [
      'Pazartesi programı açtın. Çarşamba o programa uymadın. Pazar günü ise neyi neden değiştirdiğini hatırlamak için üç ayrı mesajlaşmayı karıştırıyorsun. Tanıdık mı?',
      'KoçDefterim’de haftalık plan, günlük çalışma kaydı ve deneme sonuçları aynı öğrenci ekranında durur. Koçuyla çalışan bir öğrenci, görüşmede alınan kararın ertesi günkü görevine nasıl dönüştüğünü görebilir.',
    ],
    sections: [
      {
        title: 'Öğrenci ekranında bir çarşamba',
        body: [
          'Diyelim ki programda 20 problem ve bir paragraf testi var. Paragraf bitti, problemlerin yarısında durdun. Uygulamada yaptığın çalışmayı kaydedersin. Plan dışı bir tekrar yaptıysan onu da eklersin. Görüşme günü geldiğinde yalnızca tamamlanan kutular görünmez. Yarım kalan işe de geri dönebilirsiniz.',
          'Bu örnekte bakılacak ilk şey 10 sorunun eksik kalması olmayabilir. Belki ilk dört soru aynı adımda takıldı. O ayrıntı görünür olduğunda, ertesi gün için 20 yeni soru yazmak yerine nereden başlanacağı belli olur.',
        ],
      },
      {
        title: 'Koç ve veli aynı haftadan ne görür?',
        body: [
          'Koç, haftalık görevleri ve günlük çalışma kayıtlarını denemelerle birlikte inceler. Örneğin geometride net düşmüşse, önceki haftalarda çalışılan konulara bakıp tekrarın planın neresine gireceğine karar verebilir.',
          'Veli, kendisine açılan hesapta bağlı öğrencinin program ve gelişim özetine ulaşabilir. Koç, uygun olduğunda paylaşılabilir bir rapor bağlantısı da oluşturabilir. Akşam evde işe yarayacak soru bazen grafikten daha basittir. “Bu hafta seni en çok ne uğraştırdı?”',
        ],
      },
      {
        title: 'Telefon, bilgisayar ve koçluk görüşmesi',
        body: [
          'Defter tarayıcıdan açılır. Telefonuna kurmak istersen sitedeki uygulama rehberi iPhone ve Android adımlarını gösterir. Öğrenci okuldan sonra programına telefondan bakabilir, koç da bir sonraki görüşmeye aynı haftanın kayıtlarıyla hazırlanır.',
          'Koçluk görüşmeleri İstanbul Ümraniye’de yüz yüze veya online yapılır. Görevler, denemeler ve yazışmalar görüşmeler arasındaki takibi kolaylaştırır.',
        ],
      },
    ],
    faq: [
      { q: 'KoçDefterim’e telefonumdan girebilir miyim?', a: 'Evet. Tarayıcıdan açabilir veya sitedeki uygulama kurulum rehberinden ana ekrana ekleme adımlarını izleyebilirsin.' },
      { q: 'Veli, öğrencinin hesabını mı kullanır?', a: 'Veliye kendi hesabı açılabilir. Veli bu hesaptan yalnızca kendisine bağlanan öğrencilerin özetini görür.' },
    ],
    sources: [{ title: 'KoçDefterim uygulama kurulum rehberi', detail: 'iPhone ve Android’de kurulum ve giriş adımları.', url: '/uygulama' }],
  },
  {
    slug: 'yks-kocu',
    navLabel: 'İstanbul YKS Koçu',
    metaTitle: 'İstanbul YKS Koçu ve TYT–AYT Koçluğu | KoçDefterim',
    description: 'İstanbul Ümraniye’de yüz yüze ve Türkiye geneli online YKS koçluğu. TYT–AYT programını, deneme takibini ve koç seçme ölçütlerini inceleyin.',
    eyebrow: 'Ümraniye’de yüz yüze · Türkiye geneli online',
    h1: 'İstanbul YKS koçu ile TYT ve AYT hazırlığı',
    intro: [
      'Deneme bitti. Türkçe beklediğinden iyi, matematik yine aynı yerde. Bir de arkadaşının “AYT’ye hâlâ başlamadın mı?” demesi var. Eve dönerken programı baştan yazmaya karar verdin. O program, kaçıncısı acaba?',
      'KoçDefterim’de YKS görüşmelerini Psikolojik Danışman Musa İşler yürütüyor. İlk görüşmede hedefin, son denemelerin ve okul ya da iş düzenin konuşulur. Oradan, elindeki gerçek zamana sığan bir ilk hafta çıkar.',
    ],
    sections: [
      {
        title: 'Bir deneme, iki ayrı çalışma kararı',
        body: [
          'Bir TYT matematik denemesinde boş bıraktığın beş soruyu önüne koy. Üçünü eve gelince çözebildin, ikisinde çözümü izledikten sonra bile nereden başlayacağını bulamadın diyelim. İlk üç soru için süreli kısa bir set, diğer ikisi için konuya dönüp birkaç benzer soru çözmek mantıklı olabilir.',
          'Görüşmede bu ayrımı birlikte yaparız. Sonra haftalık programa hangi kaynağı hangi gün açacağını yazarsın. Bir sonraki denemede aynı tür soruyu tanıyabiliyor musun, ona bakılır. Toplam net bazen olduğu yerde kalır. Yine de nereden ilerleyeceğini bilirsin.',
        ],
      },
      {
        title: 'TYT ile AYT aynı haftaya nasıl sığar?',
        body: [
          'Bir mezun öğrenci sabah iki kesintisiz çalışma bloğu açabilir. Okuldan geç dönen bir 12. sınıf öğrencisinin salı akşamı ise belki tek bir bloğu vardır. İki öğrencinin denemesi benzer gelse bile programları böylece ayrı yollara gider.',
          'Hedef bölümün puan türü için ÖSYM kılavuzuna bakılır. Ardından hangi AYT konusunun temel eksiği yüzünden beklediğine, hangi TYT çalışmasının kısa tekrarlarla sürdürülebileceğine karar verilir. Hafta aksadığında yapılacak ilk iş, kalan saatlere yeniden bakmaktır.',
        ],
      },
      {
        title: 'En iyi YKS koçu nasıl seçilir?',
        body: [
          'İlk görüşmede son denemeni yanında götür ve şu soruyu sor. “Önümüzdeki hafta tek bir şeyi değiştirecek olsak neyi seçerdiniz?” Yanıtın senin kâğıdındaki bir örneğe dayanması, çalışma biçimi hakkında fikir verir.',
          'Görüşmeler arasında iletişimin nasıl yürüdüğünü, program aksarsa kimin nasıl güncelleyeceğini ve ücretin hangi görüşmeleri kapsadığını konuş. Sonra kendine daha kişisel bir soru sor. Yapamadığın bir görevi, bir mazeret hazırlamadan, bu kişiye anlatabilecek misin? YKS yılı boyunca işinize yarayacak bilgi bazen tam oradadır.',
        ],
      },
      {
        title: 'Ümraniye’de yüz yüze veya online görüşme',
        body: [
          'İstanbul’da yüz yüze görüşmek istersen Ümraniye seçeneğini değerlendirebilirsin. Okul çıkışındaki ulaşımı da hesaba kat. Online görüşmede son denemeni ve haftalık programı ekranda birlikte açabilirsiniz. İki görüşme biçiminde de çalışma kaydın KoçDefterim’de kalır.',
          'Ön kayıt formundan sonra tanışma görüşmesi için iletişime geçilir. Yanına son bir veya iki deneme sonucunu ve normal bir okul haftasını gösteren kısa bir not alman yeterli bir başlangıç.',
        ],
      },
    ],
    faq: [
      { q: 'İstanbul’da YKS koçluğu nerede yapılıyor?', a: 'Yüz yüze görüşmeler İstanbul Ümraniye’de, online görüşmeler Türkiye genelinde yapılabiliyor.' },
      { q: 'Mezun öğrenciler YKS koçluğuna başvurabilir mi?', a: 'Evet. Mezun öğrencinin programı önceki hazırlığı, son denemeleri, mevcut zamanı ve hedef bölümü üzerinden hazırlanır.' },
    ],
    sources: [yksGuide, learningReview],
    coaching: true,
  },
  {
    slug: 'lgs-kocu',
    navLabel: 'İstanbul LGS Koçu',
    metaTitle: 'İstanbul LGS Koçu ve 8. Sınıf Koçluğu | KoçDefterim',
    description: 'İstanbul Ümraniye’de yüz yüze veya online LGS koçluğu. Okula uygun haftalık plan, deneme incelemesi ve veli görüşmeleri nasıl ilerler?',
    eyebrow: 'Ümraniye’de yüz yüze · Türkiye geneli online',
    h1: 'İstanbul LGS koçu ile okul ve sınav hazırlığını planlamak',
    intro: [
      'Akşam yemeği bitmiş, matematik defteri açık. “Biraz daha çözsen?” diyorsunuz. Çocuğunuz “Zaten çözdüm” diyor. İkiniz de aynı akşamdan söz ediyorsunuz, ama biriniz defterdeki boş sayfayı, diğeriniz orada geçirdiği zamanı görüyor.',
      'LGS koçluğunda o iki bakışa da yer açıyoruz. Psikolojik Danışman Musa İşler, öğrenciyle okul temposuna uyan bir plan hazırlıyor. Veli de görüşmelerde neyin işe yaradığını ve nerede desteğe gerek olduğunu konuşabiliyor.',
    ],
    sections: [
      {
        title: 'İlk hafta okul çantasından başlar',
        body: [
          'Önce okulda hangi konuların işlendiğine, kurs ve ödev günlerine, öğrencinin eve kaçta döndüğüne bakarız. Perşembe ödevi ağırsa o akşama bir deneme daha eklemek kolaydır, masada oturup yapmak zor. İlk program bu farkı hesaba katar.',
          'Öğrenci programdaki görevleri KoçDefterim’de görür. Neyi tamamladığını kaydedebilir, zorlandığı soruyu görüşmeye getirebilir. “Fen kötü” cümlesi zamanla yerini daha açık bir cümleye bırakır. “Grafiği okuyorum ama sorunun hangisini istediğini kaçırıyorum.” Şimdi çalışacak bir şeyimiz var.',
        ],
      },
      {
        title: 'Deneme günü eve hangi soru gelsin?',
        body: [
          '“Kaç net?” merak edilir elbette. Öğrenci eve gelir gelmez sorulduğunda, denemeyi anlatacağı alan daralabilir. Sakin bir anda “Bugün seni şaşırtan soru hangisiydi?” diye sorun. Bazen iyi yaptığı bir şeyi de ilk kez o sırada duyarsınız.',
          'Veli panelinde çalışma özeti ve deneme sonuçları görülebilir. Görüşmede ise rapordaki bir değişime bakıp evde uygulanabilecek küçük bir karar alırız. Örneğin iki haftadır aksayan akşam çalışmasını yeniden hatırlatmak yerine, çocuğun daha rahat başladığı bir saat seçilebilir.',
        ],
      },
      {
        title: 'En iyi LGS koçu nasıl seçilir?',
        body: [
          'İlk görüşmede koçun çocuğunuza da söz verip vermediğini izleyin. Çocuğunuz “matematiği sevmiyorum” derse ardından ne geliyor? Hazır bir öğüt mü, hangi sorularda takıldığını merak eden bir soru mu? O kısa an, aylar sürecek iletişime dair fikir verir.',
          'Okulla uyumlu haftalık planın nasıl değiştirildiğini, denemelerin nasıl okunduğunu ve veliye hangi aralıklarla bilgi verildiğini sorun. Görüşmeden sonra çocuğunuza da fikrini sorun. “Bir daha görüşsen ona ne anlatmak isterdin?” cevabı, ilk izlenimini çoğu zaman doğrudan söyler.',
        ],
      },
      {
        title: 'İstanbul’da ilk görüşmeye gelirken',
        body: [
          'Yüz yüze görüşmeler Ümraniye’de yapılır. Okul çıkışı ulaşım süresi ağır geliyorsa online görüşme de mümkün. İlk buluşmada son deneme sonucu, ders ve kurs saatleri ile çocuğunuzun kendi sorusu işimizi kolaylaştırır.',
          'Sınavın başvuru koşulları, oturumları ve yerleştirme kuralları için MEB’in ilgili yıl kılavuzunu kullanın. Çalışma planı ise daha küçük kararlarla kurulur. Bu hafta neyi deneyeceğiz? Pazar günü neye bakıp işe yaradı diyeceğiz?',
        ],
      },
    ],
    faq: [
      { q: 'İstanbul LGS koçluğunda veli ilk görüşmeye katılabilir mi?', a: 'İlk görüşmede öğrenci ve veliyle hedef, okul düzeni ve takip biçimi konuşulabilir.' },
      { q: 'Okul veya kurs programı değiştiğinde ne olur?', a: 'Haftalık plan güncellenirken öğrencinin okul, kurs ve dinlenme düzeni yeniden değerlendirilir.' },
    ],
    sources: [lgsGuide, learningReview],
    coaching: true,
  },
  {
    slug: 'egitim-kocu',
    navLabel: 'İstanbul Eğitim Koçluğu',
    metaTitle: 'İstanbul Eğitim Koçluğu | Ümraniye ve Online',
    description: 'İstanbul Ümraniye’de birebir eğitim koçluğu. İlk görüşme, haftalık çalışma planı, öğrenci takibi ve veli iletişiminin nasıl ilerlediğini öğrenin.',
    eyebrow: 'İstanbul · Ümraniye',
    h1: 'İstanbul’da birebir eğitim koçluğu',
    intro: [
      'İstanbul’da okuldan eve dönmek de günün bir parçası. Bazen kitapla baş başa geçireceğin bir saat, iki aktarma ve eve varınca yenecek bir yemeğin arkasında durur. Masaya oturmadan önce de başlamıştır günün, çoktan.',
      'KoçDefterim’de eğitim koçluğu bu günü olduğu haliyle ele alır. Psikolojik Danışman Musa İşler ile yüz yüze görüşmeler Ümraniye’de yapılır. Ulaşım ya da okul saatleri elvermiyorsa online görüşme seçeneği de var.',
    ],
    sections: [
      {
        title: 'Eğitim koçu ilk görüşmede ne sorar?',
        body: [
          '“Son bir haftada hangi gün çalışman kolay oldu?” sorusu iyi bir başlangıç olabilir. Cevap çoğu kez programı kurmak için işe yarayan bir ayrıntı içerir. Pazartesi kurs varmış mesela, perşembe kütüphane daha sakininmiş. Görüşmede hedef, okul düzeni ve eldeki deneme sonuçları yan yana gelir.',
          'Doğan Cüceloğlu’nun İletişim Donanımları kitabındaki dinleme vurgusu burada bir çağrışım yapıyor. Öğrencinin haftasını kendi kelimeleriyle duymadan o haftaya görev yerleştirmek kolay. Yerine getirilmesi zor olan da genellikle o görev.',
        ],
      },
      {
        title: 'Özel dersle eğitim koçluğu arasındaki fark',
        body: [
          'Özel derste bir denklem adım adım açıklanabilir. Koçluk görüşmesinde o denklemin neden üçüncü haftadır ertelendiğine, öğrencinin hangi kaynakla ilerlediğine ve ne zaman yardım isteyeceğine bakılır. İhtiyaca göre ikisi bir arada yürüyebilir.',
          'Koçlukta okul yaşantısı ve sınav hazırlığının öğrenciyi nasıl etkilediği de konuşulabilir. Görüşmenin kapsamı eğitim ve çalışma düzenidir. Psikoterapi veya sağlık hizmeti gerekiyorsa bunun için ilgili uzmana başvurulur.',
        ],
      },
      {
        title: 'Yüz yüze mi, online mı?',
        body: [
          'Kararı verirken bir haftayı gözünüzün önüne getirin. Ümraniye’ye geliş gidiş okul çıkışı sizi zorluyor mu? Evde yarım saat kesintisiz konuşabileceğiniz bir yer var mı? Görüşme biçimini düzenli sürdürebilmek, ilk buluşmanın rahat geçmesi kadar önemli.',
          'İlk görüşmede takip düzenini, görüşme sıklığını ve veliye nasıl bilgi verileceğini konuşabilirsiniz. Sınava göre ayrıntıları İstanbul YKS koçu ve İstanbul LGS koçu sayfalarında bulabilirsiniz.',
        ],
      },
    ],
    faq: [
      { q: 'İstanbul’da yüz yüze eğitim koçluğu nerede?', a: 'Yüz yüze görüşmeler Ümraniye’de yapılır. Tanışma görüşmesinin ayrıntıları başvuru sonrası paylaşılır.' },
      { q: 'İstanbul dışında yaşayanlar başvurabilir mi?', a: 'Evet. Türkiye’nin her yerinden online görüşme yapılabilir.' },
    ],
    sources: [
      { title: 'Doğan Cüceloğlu, İletişim Donanımları', detail: 'Dinleme ve kişiyi kendi bağlamı içinde anlamaya ilişkin okuma önerisi.' },
      { title: 'Engin Geçtan, İnsan Olmak', detail: 'Kişinin kendi beklentileriyle çevresinin beklentileri arasındaki ilişki üzerine okuma önerisi.' },
    ],
    coaching: true,
  },
  {
    slug: 'ders-takibi',
    navLabel: 'Ders Takibi',
    metaTitle: 'Ders Takibi Nasıl Yapılır? Öğrenci ve Veli Rehberi',
    description: 'Haftalık planı, günlük çalışma kaydını ve deneme sonuçlarını birlikte okuyun. Öğrenci ve veli için örnek haftayla ders takip rehberi.',
    eyebrow: 'Öğrenci ve veli rehberi',
    h1: 'Ders takibi nasıl yapılır? Bir haftayı birlikte okuyalım',
    intro: [
      '“Bu hafta 240 soru çözdüm.” Güzel. Peki perşembe takıldığın soruya pazar günü geri döndün mü? Sayı emeği gösterir. Bazen emeğin nereye gittiğini anlamak için defterin kenarına yazılmış tek bir cümleye ihtiyaç duyarsın.',
      'Ders takibi, o cümleyi bir sonraki haftanın programına taşıyabildiğinde işe yarar. Bir örnek üzerinden bakalım.',
    ],
    sections: [
      {
        title: 'Pazartesi planla, çarşamba bir not bırak',
        body: [
          'Pazartesi iki kısa problem oturumu ve cuma bir branş denemesi yaz. Çarşamba problem oturumundan sonra kaç soru çözdüğünü ve bir zorlanma nedenini kaydet. “Oranla yüzdeyi ayırmakta zorlandım” gibi. Böyle bir not, pazar günü “çalıştım” tikinden daha çok iş görür.',
          'Plan elbette her zaman böyle terbiyeli davranmaz. Kâğıdın üstünde bir haftaya altı kaynak, üç deneme, bir de yepyeni hayat sığdırmış olabilirsin. Oğuz Atay okurken insanın kendi ciddiyetine gülmesi gibi, o listeye bir de uzaktan bak. Yarın açacağın ilk kitabı seçmen yeter, şimdilik.',
          'KoçDefterim’de planlı görevlerle gün içinde yaptığın ek çalışmaları aynı haftada görebilirsin. Cuma zor bir deneme geldiyse, çarşamba tuttuğun notu açıp hangi soruların yeniden inceleneceğine karar ver.',
        ],
      },
      {
        title: 'Pazar günü üç satırlık değerlendirme',
        body: [
          'İlk satıra sürdüreceğin bir işi yaz. İkinciye değiştireceğin bir şeyi. Üçüncüye, aradan birkaç gün geçince defteri kapatıp kendine soracağın bir soru ekle. Dunlosky ve arkadaşlarının derlemesi, kendini sınamayı ve çalışmayı zamana yaymayı farklı öğrenme koşullarında inceliyor. Bu üçüncü satır ikisini bir araya getirmek için küçük bir fırsat.',
          'Aileyle paylaşılan raporda da önce bir örnek seçilebilir. Bir konuda üç hafta boyunca kaydedilen çalışma, tek bir denemeden daha uzun bir hikâye anlatır. Konuşmaya oradan başlamak yeter bazen.',
        ],
      },
    ],
    faq: [
      { q: 'Ders takibinde sadece soru sayısı yeterli mi?', a: 'Soru sayısının yanına çalışılan konu ve nerede zorlanıldığı da yazıldığında, sonraki haftanın planını değiştirmek kolaylaşır.' },
      { q: 'Plan dışı çalışma da kaydedilebilir mi?', a: 'Evet. KoçDefterim’de öğrenci, programında yer almayan bir çalışmayı da günlük kaydına ekleyebilir.' },
    ],
    sources: [
      learningReview,
      { title: 'Oğuz Atay, Tutunamayanlar', detail: 'Gündelik hayatın ciddiyetine mizahla bakma üzerine edebî bir gönderme.', url: 'https://iletisim.com.tr/kitap/tutunamayanlar/7279' },
    ],
  },
] as const satisfies readonly LandingPage[];

export type LandingSlug = (typeof LANDING_PAGES)[number]['slug'];

export function getLandingPage(slug: LandingSlug): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.slug === slug);
}
