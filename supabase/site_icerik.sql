-- ============================================================
-- WEB SİTESİ DÜZENLEME PANELİ (Ayarlar > Web sitesi)
-- İçerikler (tema, üst menü, alt bilgi, ana sayfa, sayfalar) burada saklanır.
-- Tarayıcıdan doğrudan erişim YOK: okuma/yazma yalnızca sunucudaki yönetici kontrollü adreslerden
-- (servis anahtarıyla) yapılır. Bu yüzden tablolarda kural (policy) yoktur = herkese kapalı.
-- Görseller "site-media" deposunda: herkes görebilir (sitede gösterilir), yalnızca sunucu yükler/siler.
-- ============================================================

create table if not exists site_content (
  key text primary key,                 -- 'theme', 'header', 'footer', 'home', 'page:hakkimizda' ...
  data jsonb,                           -- yayındaki içerik (null = koddaki varsayılan)
  draft jsonb,                          -- kaydedilmiş ama yayınlanmamış taslak
  updated_at timestamptz not null default now(),
  updated_by uuid references profiles(id) on delete set null,
  published_at timestamptz,
  published_by uuid references profiles(id) on delete set null
);

-- Her yayında önceki hâl saklanır (geri yükleme için); anahtar başına son 30 kayıt tutulur
create table if not exists site_content_versions (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  data jsonb,
  created_at timestamptz not null default now(),
  created_by uuid references profiles(id) on delete set null
);
create index if not exists site_content_versions_key_idx on site_content_versions (key, created_at desc);

alter table site_content enable row level security;
alter table site_content_versions enable row level security;
revoke all on site_content, site_content_versions from anon, authenticated;
-- Panel sunucudan servis rolüyle okur/yazar: yeni tablolar bu role kendiliğinden açılmıyor, açıkça verilir
grant select, insert, update, delete on site_content, site_content_versions to service_role;

-- Görsel deposu: herkese açık okuma (sitede görünür), yükleme/silme yalnızca sunucu (servis anahtarı)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

notify pgrst, 'reload schema';
