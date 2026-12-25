import { createClient } from '@/lib/supabase/server';
import { MEETING_AUDIO_EXTENSIONS, MEETING_AUDIO_MAX_BYTES } from '@/lib/meeting-audio';
import { rateLimit } from '@/lib/spam-guard';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Oturumunuz kapandı. Yeniden giriş yapın.' }, { status: 401 });

  const { data: profile } = await supabase.from('profiles').select('role, is_approved').eq('id', user.id).single();
  if (!profile?.is_approved || (profile.role !== 'koc' && profile.role !== 'ogretmen')) {
    return Response.json({ error: 'Bu işlem için koç veya öğretmen erişimi gerekir.' }, { status: 403 });
  }

  if (Number(request.headers.get('content-length')) > MEETING_AUDIO_MAX_BYTES + 65_536) {
    return Response.json({ error: 'Ses kaydı çok büyük. Daha kısa bir kayıt deneyin.' }, { status: 413 });
  }
  const file = (await request.formData().catch(() => null))?.get('audio');
  if (!(file instanceof File) || !file.size) {
    return Response.json({ error: 'Ses kaydı bulunamadı.' }, { status: 400 });
  }
  if (file.size > MEETING_AUDIO_MAX_BYTES) {
    return Response.json({ error: 'Ses kaydı çok büyük. Daha kısa bir kayıt deneyin.' }, { status: 413 });
  }
  const extension = MEETING_AUDIO_EXTENSIONS.get(file.type.split(';')[0].toLowerCase());
  if (!extension) return Response.json({ error: 'Bu ses biçimi desteklenmiyor.' }, { status: 415 });

  const key = process.env.GROQ_API_KEY;
  if (!key) return Response.json({ error: 'Ses yazıya çevirme hizmeti şu anda kullanılamıyor.' }, { status: 503 });
  if (!rateLimit(`meeting-dictation:${user.id}`, 90, 60 * 60 * 1000)) {
    return Response.json({ error: 'Çok fazla kayıt gönderildi. Biraz sonra tekrar deneyin.' }, { status: 429 });
  }

  const form = new FormData();
  form.set('file', file, `dikte.${extension}`);
  form.set('model', 'whisper-large-v3-turbo');
  form.set('language', 'tr');
  form.set('response_format', 'json');
  form.set('temperature', '0');

  try {
    const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) {
      if (response.status === 400 || response.status === 422) {
        return Response.json({ error: 'Ses kaydı okunamadı. Birkaç saniye konuşup yeniden deneyin.' }, { status: 422 });
      }
      throw new Error(`Transcription status ${response.status}`);
    }
    const result = await response.json();
    const text = typeof result?.text === 'string' ? result.text.trim() : '';
    if (!text) return Response.json({ error: 'Anlaşılır bir konuşma bulunamadı.' }, { status: 422 });
    return Response.json({ text });
  } catch {
    return Response.json({ error: 'Ses yazıya çevrilemedi. Kaydı yeniden gönderebilirsiniz.' }, { status: 502 });
  }
}
