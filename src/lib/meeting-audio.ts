export const MEETING_AUDIO_MAX_BYTES = 3 * 1024 * 1024;
export const MEETING_AUDIO_MAX_MS = 60_000;

export const MEETING_AUDIO_EXTENSIONS: ReadonlyMap<string, string> = new Map([
  ['audio/webm', 'webm'],
  ['video/webm', 'webm'],
  ['audio/mp4', 'mp4'],
  ['video/mp4', 'mp4'],
  ['audio/ogg', 'ogg'],
]);
