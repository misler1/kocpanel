'use client';

import { useEffect, useRef, useState } from 'react';
import { MEETING_AUDIO_EXTENSIONS, MEETING_AUDIO_MAX_BYTES, MEETING_AUDIO_MAX_MS } from '@/lib/meeting-audio';

export const recordingSupported = () =>
  typeof MediaRecorder !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function';

const audioTypes = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
const button = 'rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-800 disabled:opacity-50';

export function RecordedDictation({ onText }: { onText: (text: string) => void }) {
  const [phase, setPhase] = useState<'idle' | 'permission' | 'recording' | 'sending'>('idle');
  const [audio, setAudio] = useState<Blob | null>(null);
  const [error, setError] = useState('');
  const capture = useRef<{ recorder: MediaRecorder; stream: MediaStream; timer: number } | null>(null);
  const generation = useRef(0);
  const upload = useRef<AbortController | null>(null);

  useEffect(() => () => {
    generation.current += 1;
    upload.current?.abort();
    const current = capture.current;
    capture.current = null;
    if (current) {
      window.clearTimeout(current.timer);
      current.stream.getTracks().forEach(track => track.stop());
    }
  }, []);

  async function start() {
    setError('');
    setPhase('permission');
    const attempt = ++generation.current;
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tracks = stream.getTracks();
      if (attempt !== generation.current) {
        tracks.forEach(track => track.stop());
        return;
      }
      const mimeType = audioTypes.find(type => MediaRecorder.isTypeSupported?.(type));
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 48_000 });
      const chunks: Blob[] = [];
      let size = 0;
      const finish = () => {
        window.clearTimeout(capture.current?.timer);
        capture.current = null;
        tracks.forEach(track => track.stop());
        setPhase('idle');
      };
      recorder.ondataavailable = ({ data }) => {
        if (capture.current?.recorder !== recorder || !data.size) return;
        size += data.size;
        if (size <= MEETING_AUDIO_MAX_BYTES) chunks.push(data);
        else if (recorder.state === 'recording') recorder.stop();
      };
      recorder.onstop = () => {
        if (capture.current?.recorder !== recorder) return;
        finish();
        if (size > MEETING_AUDIO_MAX_BYTES) {
          setError('Kayıt çok büyük. Daha kısa bir kayıt deneyin.');
          return;
        }
        if (!size) {
          setError('Ses kaydı alınamadı. Mikrofonu kontrol edip tekrar deneyin.');
          return;
        }
        const type = (recorder.mimeType || chunks[0]?.type || mimeType || '').split(';')[0].toLowerCase();
        if (!MEETING_AUDIO_EXTENSIONS.has(type)) {
          setError('Bu tarayıcının kayıt biçimi kullanılamıyor. Klavyenin mikrofon tuşuyla dikte edebilirsiniz.');
          return;
        }
        setAudio(new Blob(chunks, { type }));
      };
      recorder.onerror = () => {
        if (capture.current?.recorder !== recorder) return;
        finish();
        setError('Mikrofondan kayıt alınamadı. Tekrar deneyin.');
      };
      recorder.start(1000);
      const timer = window.setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, MEETING_AUDIO_MAX_MS);
      capture.current = { recorder, stream, timer };
      setPhase('recording');
    } catch (e) {
      stream?.getTracks().forEach(track => track.stop());
      if (attempt !== generation.current) return;
      setPhase('idle');
      setError(e instanceof DOMException && e.name === 'NotAllowedError'
        ? 'Tarayıcı ayarlarından KoçDefterim için mikrofon iznini açıp tekrar deneyin.'
        : 'Mikrofona erişilemedi. Mikrofonu ve tarayıcı izinlerini kontrol edin.');
    }
  }

  async function transcribe() {
    if (!audio) return;
    const controller = new AbortController();
    upload.current = controller;
    setError('');
    setPhase('sending');
    const data = new FormData();
    data.append('audio', audio, 'dikte');
    try {
      const response = await fetch('/api/gorusme/dikte', { method: 'POST', body: data, signal: controller.signal });
      const result = await response.json().catch(() => null);
      if (controller.signal.aborted) return;
      if (!response.ok || typeof result?.text !== 'string') {
        setError(result?.error ?? 'Kayıt yazıya çevrilemedi. Tekrar deneyin.');
        return;
      }
      onText(result.text);
      setAudio(null);
    } catch {
      if (!controller.signal.aborted) setError('Bağlantı kurulamadı. Kayıt hazır, yeniden gönderebilirsiniz.');
    } finally {
      if (!controller.signal.aborted) setPhase('idle');
      upload.current = null;
    }
  }

  return (
    <div className="mt-2 rounded-lg border border-violet-200 bg-violet-50/40 p-3 text-sm">
      <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
        En fazla 60 saniye kendi notunuzu dikte edin. «Yazıya çevir» seçilince ses Groq’a gönderilir. Öğrenci adı ve kişisel bilgi söylemeyin.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {phase === 'recording' ? (
          <button type="button" className={button} onClick={() => {
            const recorder = capture.current?.recorder;
            if (recorder?.state === 'recording') recorder.stop();
          }}>Kaydı durdur</button>
        ) : audio ? (
          <>
            <button type="button" className={button} disabled={phase === 'sending'} onClick={transcribe}>
              {phase === 'sending' ? 'Yazıya çevriliyor…' : 'Yazıya çevir'}
            </button>
            <button type="button" className={button} disabled={phase === 'sending'} onClick={() => { setAudio(null); setError(''); }}>Kaydı sil</button>
          </>
        ) : (
          <button type="button" className={button} disabled={phase === 'permission'} onClick={start}>
            {phase === 'permission' ? 'Mikrofon izni bekleniyor…' : 'Ses kaydını başlat'}
          </button>
        )}
      </div>
      {phase === 'recording' && <p role="status" className="mt-1 text-xs text-rose-700">Kayıt sürüyor.</p>}
      {error && <p role="alert" className="mt-1 text-xs text-rose-700">{error}</p>}
    </div>
  );
}
