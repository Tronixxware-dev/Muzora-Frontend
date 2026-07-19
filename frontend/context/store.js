import { create } from 'zustand';
import api from '../lib/api';
import { getAudio } from '../lib/audioEngine';

let listenersAttached = false;
const STORAGE_KEY = 'muzora_player_state';

function saveToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      currentSong: state.currentSong,
      queue: state.queue,
      queueIndex: state.queueIndex,
      progress: state.progress,
      volume: state.volume,
    }));
  } catch { }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const usePlayerStore = create((set, get) => ({
  currentSong:   null,
  queue:         [],
  queueIndex:    0,
  isPlaying:     false,
  volume:        0.8,
  progress:      0,
  duration:      0,
  shuffle:       false,
  repeat:        'none',
  showLyrics:    false,
  dominantColor: '18, 18, 18',

  initPlayer: () => {
    const audio = getAudio();
    if (!audio || listenersAttached) return;
    listenersAttached = true;

    // Restore last-played song (loaded, paused, at saved progress) without autoplaying
    const saved = loadFromStorage();
    if (saved?.currentSong) {
      audio.src = saved.currentSong.audioUrl;
      audio.volume = saved.volume ?? 0.8;
      audio.load();

      const restoreTime = () => {
        audio.currentTime = saved.progress || 0;
        audio.removeEventListener('loadedmetadata', restoreTime);
      };
      audio.addEventListener('loadedmetadata', restoreTime);

      set({
        currentSong: saved.currentSong,
        queue: saved.queue || [],
        queueIndex: saved.queueIndex || 0,
        progress: saved.progress || 0,
        volume: saved.volume ?? 0.8,
        isPlaying: false,
      });
    } else {
      audio.volume = get().volume;
    }

    audio.addEventListener('timeupdate', () => {
      set({ progress: audio.currentTime });
      saveToStorage(get());
    });
    audio.addEventListener('loadedmetadata', () => set({ duration: audio.duration }));
    audio.addEventListener('ended', () => get().playNext());
  },

  playSong: (song, queue = []) => {
    const audio = getAudio();
    const idx = queue.findIndex((s) => s._id === song._id);
    set({
      currentSong: song,
      queue,
      queueIndex:  idx >= 0 ? idx : 0,
      isPlaying:   true,
      progress:    0,
    });
    if (audio) {
      audio.src = song.audioUrl;
      audio.load();
      audio.play().catch(() => {});
    }
    saveToStorage(get());
    api.post(`/songs/${song._id}/play`).catch(() => {});
  },

  togglePlay: () => {
    const audio = getAudio();
    const playing = !get().isPlaying;
    set({ isPlaying: playing });
    if (audio) {
      if (playing) audio.play().catch(() => {});
      else audio.pause();
    }
    saveToStorage(get());
  },

  playNext: () => {
    const { queue, queueIndex, shuffle, repeat } = get();
    if (!queue.length) return;
    const audio = getAudio();

    if (repeat === 'one') {
      if (audio) { audio.currentTime = 0; audio.play().catch(() => {}); }
      set({ progress: 0 });
      return;
    }

    let nextIndex;
    if (shuffle) {
      const others = queue.map((_, i) => i).filter((i) => i !== queueIndex);
      nextIndex = others[Math.floor(Math.random() * others.length)];
    } else {
      nextIndex = queueIndex + 1;
    }

    if (nextIndex >= queue.length) {
      if (repeat === 'all') nextIndex = 0;
      else {
        set({ isPlaying: false });
        if (audio) audio.pause();
        return;
      }
    }

    const next = queue[nextIndex];
    set({ currentSong: next, queueIndex: nextIndex, isPlaying: true, progress: 0 });
    if (audio) {
      audio.src = next.audioUrl;
      audio.load();
      audio.play().catch(() => {});
    }
    saveToStorage(get());
    api.post(`/songs/${next._id}/play`).catch(() => {});
  },

  playPrev: () => {
    const { queue, queueIndex, progress } = get();
    const audio = getAudio();

    if (progress > 3) {
      if (audio) audio.currentTime = 0;
      set({ progress: 0 });
      return;
    }
    if (queueIndex > 0) {
      const prev = queue[queueIndex - 1];
      set({ currentSong: prev, queueIndex: queueIndex - 1, isPlaying: true, progress: 0 });
      if (audio) {
        audio.src = prev.audioUrl;
        audio.load();
        audio.play().catch(() => {});
      }
      saveToStorage(get());
      api.post(`/songs/${prev._id}/play`).catch(() => {});
    }
  },

  seek: (time) => {
    const audio = getAudio();
    if (audio) audio.currentTime = time;
    set({ progress: time });
    saveToStorage(get());
  },

  toggleShuffle:    () => set((s) => ({ shuffle: !s.shuffle })),
  toggleRepeat:     () => set((s) => ({
    repeat: s.repeat === 'none' ? 'all' : s.repeat === 'all' ? 'one' : 'none',
  })),
  toggleLyrics:     () => set((s) => ({ showLyrics: !s.showLyrics })),
  setDominantColor: (color) => set({ dominantColor: color }),
  setProgress:      (p) => set({ progress: p }),
  setDuration:      (d) => set({ duration: d }),
  setVolume:        (v) => {
    const audio = getAudio();
    if (audio) audio.volume = v;
    set({ volume: v });
    saveToStorage(get());
  },
  addToQueue:       (song) => {
    const { queue } = get();
    if (!queue.find((s) => s._id === song._id))
      set({ queue: [...queue, song] });
  },
}));

export const useAuthStore = create((set) => ({
  user:      null,
  token:     null,
  isLoading: true,

  login: (token, user) => {
    localStorage.setItem('muzora_token', token);
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('muzora_token');
    set({ token: null, user: null });
    window.location.href = '/login';
  },

  initAuth: async () => {
    const token = localStorage.getItem('muzora_token');
    if (!token) return set({ isLoading: false });
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user, token, isLoading: false });
    } catch {
      localStorage.removeItem('muzora_token');
      set({ isLoading: false });
    }
  },
}));