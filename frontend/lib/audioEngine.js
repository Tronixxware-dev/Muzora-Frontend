let audio = null;

export function getAudio() {
  if (typeof window === 'undefined') return null;
  if (!audio) {
    audio = new Audio();
  }
  return audio;
}