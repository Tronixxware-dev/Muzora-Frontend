import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AppLayout from '../../components/layout/AppLayout';
import { useAuthStore } from '../../context/store';
import api from '../../lib/api';
import { FiUpload, FiUserPlus, FiShield, FiDisc } from 'react-icons/fi';

const EMPTY_SONG_FORM = {
  artistId: '',
  albumId: '',
  title: '',
  genre: '',
  trackNumber: '',
  lyrics: '',
};

const EMPTY_ARTIST_FORM = {
  name: '',
  bio: '',
  genres: '',
  verified: false,
};

const EMPTY_ALBUM_FORM = {
  artistId: '',
  title: '',
  releaseDate: '',
  genre: '',
  description: '',
};

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [tab, setTab] = useState('song');

  const [artists, setArtists] = useState([]);
  const [albums,  setAlbums]  = useState([]);

  // --- Song upload state ---
  const [songForm,   setSongForm]   = useState(EMPTY_SONG_FORM);
  const [audioFile,  setAudioFile]  = useState(null);
  const [coverFile,  setCoverFile]  = useState(null);
  const [songBusy,   setSongBusy]   = useState(false);
  const [songError,  setSongError]  = useState('');
  const [songSuccess, setSongSuccess] = useState('');

  // --- Create artist state ---
  const [artistForm,  setArtistForm]  = useState(EMPTY_ARTIST_FORM);
  const [artistImage, setArtistImage] = useState(null);
  const [artistBusy,  setArtistBusy]  = useState(false);
  const [artistError, setArtistError] = useState('');
  const [artistSuccess, setArtistSuccess] = useState('');

  // --- Create album state ---
  const [albumForm,   setAlbumForm]   = useState(EMPTY_ALBUM_FORM);
  const [albumCover,  setAlbumCover]  = useState(null);
  const [albumBusy,   setAlbumBusy]   = useState(false);
  const [albumError,  setAlbumError]  = useState('');
  const [albumSuccess, setAlbumSuccess] = useState('');

  useEffect(() => {
    if (user && user.role !== 'admin') router.replace('/');
  }, [user, router]);

  const loadArtists = () => {
    api.get('/artists').then((r) => setArtists(r.data.artists)).catch(() => {});
  };

  const loadAlbums = () => {
    api.get('/albums').then((r) => setAlbums(r.data.albums)).catch(() => {});
  };

  useEffect(() => {
    loadArtists();
    loadAlbums();
  }, []);

  const artistAlbums = albums.filter(
    (a) => String(a.artist?._id || a.artist) === String(songForm.artistId)
  );

  const handleSongSubmit = async (e) => {
    e.preventDefault();
    setSongError('');
    setSongSuccess('');

    if (!songForm.artistId) return setSongError('Please select an artist');
    if (!songForm.title.trim()) return setSongError('Title is required');
    if (!audioFile) return setSongError('Audio file is required');

    const formData = new FormData();
    formData.append('title', songForm.title.trim());
    formData.append('artistId', songForm.artistId);
    if (songForm.albumId)     formData.append('albumId', songForm.albumId);
    if (songForm.genre)       formData.append('genre', songForm.genre);
    if (songForm.trackNumber) formData.append('trackNumber', songForm.trackNumber);
    if (songForm.lyrics)      formData.append('lyrics', songForm.lyrics);
    formData.append('audio', audioFile);
    if (coverFile) formData.append('cover', coverFile);

    setSongBusy(true);
    try {
      await api.post('/songs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSongSuccess('Song uploaded successfully.');
      setSongForm(EMPTY_SONG_FORM);
      setAudioFile(null);
      setCoverFile(null);
    } catch (err) {
      setSongError(err?.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setSongBusy(false);
    }
  };

  const handleArtistSubmit = async (e) => {
    e.preventDefault();
    setArtistError('');
    setArtistSuccess('');

    if (!artistForm.name.trim()) return setArtistError('Name is required');

    const formData = new FormData();
    formData.append('name', artistForm.name.trim());
    formData.append('bio', artistForm.bio);
    formData.append('genres', artistForm.genres);
    formData.append('verified', artistForm.verified);
    if (artistImage) formData.append('image', artistImage);

    setArtistBusy(true);
    try {
      await api.post('/artists', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setArtistSuccess('Artist created successfully.');
      setArtistForm(EMPTY_ARTIST_FORM);
      setArtistImage(null);
      loadArtists();
    } catch (err) {
      setArtistError(err?.response?.data?.error || 'Creation failed. Please try again.');
    } finally {
      setArtistBusy(false);
    }
  };

  const handleAlbumSubmit = async (e) => {
    e.preventDefault();
    setAlbumError('');
    setAlbumSuccess('');

    if (!albumForm.artistId) return setAlbumError('Please select an artist');
    if (!albumForm.title.trim()) return setAlbumError('Title is required');

    const formData = new FormData();
    formData.append('title', albumForm.title.trim());
    formData.append('artistId', albumForm.artistId);
    if (albumForm.releaseDate)  formData.append('releaseDate', albumForm.releaseDate);
    if (albumForm.genre)        formData.append('genre', albumForm.genre);
    if (albumForm.description)  formData.append('description', albumForm.description);
    if (albumCover) formData.append('cover', albumCover);

    setAlbumBusy(true);
    try {
      await api.post('/albums', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAlbumSuccess('Album created successfully.');
      setAlbumForm(EMPTY_ALBUM_FORM);
      setAlbumCover(null);
      loadAlbums();
    } catch (err) {
      setAlbumError(err?.response?.data?.error || 'Creation failed. Please try again.');
    } finally {
      setAlbumBusy(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  const inputClass =
    'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500';
  const labelClass = 'text-gray-400 text-xs font-semibold mb-1.5 block';
  const fileClassGreen =
    'w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-green-500 file:text-black file:text-xs file:font-semibold file:cursor-pointer';
  const fileClassNeutral =
    'w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-white/10 file:text-white file:text-xs file:font-semibold file:cursor-pointer';

  return (
    <AppLayout>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-600 to-yellow-400 flex items-center justify-center">
          <FiShield size={20} className="text-black" />
        </div>
        <h1 className="text-white text-2xl font-bold">Admin panel</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-white/10">
        <button
          onClick={() => setTab('song')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            tab === 'song'
              ? 'border-green-500 text-white'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <FiUpload size={16} /> Upload Song
        </button>
        <button
          onClick={() => setTab('artist')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            tab === 'artist'
              ? 'border-green-500 text-white'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <FiUserPlus size={16} /> Create Artist
        </button>
        <button
          onClick={() => setTab('album')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            tab === 'album'
              ? 'border-green-500 text-white'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <FiDisc size={16} /> Create Album
        </button>
      </div>

      {/* Upload Song tab */}
      {tab === 'song' && (
        <form onSubmit={handleSongSubmit} className="max-w-lg flex flex-col gap-4">
          {songError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2">
              {songError}
            </div>
          )}
          {songSuccess && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg px-3 py-2">
              {songSuccess}
            </div>
          )}

          <div>
            <label className={labelClass}>Artist *</label>
            <select
              value={songForm.artistId}
              onChange={(e) =>
                setSongForm((f) => ({ ...f, artistId: e.target.value, albumId: '' }))
              }
              className={inputClass}
              disabled={songBusy}
              required
            >
              <option value="">Select an artist</option>
              {artists.map((a) => (
                <option key={a._id} value={a._id}>{a.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Title *</label>
            <input
              type="text"
              value={songForm.title}
              onChange={(e) => setSongForm((f) => ({ ...f, title: e.target.value }))}
              className={inputClass}
              placeholder="Song title"
              disabled={songBusy}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Album</label>
            <select
              value={songForm.albumId}
              onChange={(e) => setSongForm((f) => ({ ...f, albumId: e.target.value }))}
              className={inputClass}
              disabled={songBusy || !songForm.artistId}
            >
              <option value="">No album (single)</option>
              {artistAlbums.map((a) => (
                <option key={a._id} value={a._id}>{a.title}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Genre</label>
              <input
                type="text"
                value={songForm.genre}
                onChange={(e) => setSongForm((f) => ({ ...f, genre: e.target.value }))}
                className={inputClass}
                placeholder="Afrobeats"
                disabled={songBusy}
              />
            </div>
            <div>
              <label className={labelClass}>Track #</label>
              <input
                type="number"
                min="1"
                value={songForm.trackNumber}
                onChange={(e) => setSongForm((f) => ({ ...f, trackNumber: e.target.value }))}
                className={inputClass}
                placeholder="1"
                disabled={songBusy}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Lyrics</label>
            <textarea
              value={songForm.lyrics}
              onChange={(e) => setSongForm((f) => ({ ...f, lyrics: e.target.value }))}
              className={`${inputClass} resize-none`}
              rows={3}
              placeholder="Optional"
              disabled={songBusy}
            />
          </div>

          <div>
            <label className={labelClass}>Audio File *</label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
              className={fileClassGreen}
              disabled={songBusy}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Cover Art</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              className={fileClassNeutral}
              disabled={songBusy}
            />
          </div>

          <button
            type="submit"
            disabled={songBusy}
            className="mt-2 w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2"
          >
            {songBusy ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Uploading...
              </>
            ) : (
              <><FiUpload size={16} /> Upload Song</>
            )}
          </button>
        </form>
      )}

      {/* Create Artist tab */}
      {tab === 'artist' && (
        <form onSubmit={handleArtistSubmit} className="max-w-lg flex flex-col gap-4">
          {artistError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2">
              {artistError}
            </div>
          )}
          {artistSuccess && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg px-3 py-2">
              {artistSuccess}
            </div>
          )}

          <div>
            <label className={labelClass}>Name *</label>
            <input
              type="text"
              value={artistForm.name}
              onChange={(e) => setArtistForm((f) => ({ ...f, name: e.target.value }))}
              className={inputClass}
              placeholder="Artist name"
              disabled={artistBusy}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Bio</label>
            <textarea
              value={artistForm.bio}
              onChange={(e) => setArtistForm((f) => ({ ...f, bio: e.target.value }))}
              className={`${inputClass} resize-none`}
              rows={3}
              placeholder="Optional"
              disabled={artistBusy}
            />
          </div>

          <div>
            <label className={labelClass}>Genres</label>
            <input
              type="text"
              value={artistForm.genres}
              onChange={(e) => setArtistForm((f) => ({ ...f, genres: e.target.value }))}
              className={inputClass}
              placeholder="Afrobeats, R&B (comma separated)"
              disabled={artistBusy}
            />
          </div>

          <div>
            <label className={labelClass}>Profile Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setArtistImage(e.target.files?.[0] || null)}
              className={fileClassNeutral}
              disabled={artistBusy}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={artistForm.verified}
              onChange={(e) => setArtistForm((f) => ({ ...f, verified: e.target.checked }))}
              disabled={artistBusy}
              className="accent-green-500"
            />
            Verified artist
          </label>

          <button
            type="submit"
            disabled={artistBusy}
            className="mt-2 w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2"
          >
            {artistBusy ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <><FiUserPlus size={16} /> Create Artist</>
            )}
          </button>
        </form>
      )}

      {/* Create Album tab */}
      {tab === 'album' && (
        <form onSubmit={handleAlbumSubmit} className="max-w-lg flex flex-col gap-4">
          {albumError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2">
              {albumError}
            </div>
          )}
          {albumSuccess && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg px-3 py-2">
              {albumSuccess}
            </div>
          )}

          <div>
            <label className={labelClass}>Artist *</label>
            <select
              value={albumForm.artistId}
              onChange={(e) => setAlbumForm((f) => ({ ...f, artistId: e.target.value }))}
              className={inputClass}
              disabled={albumBusy}
              required
            >
              <option value="">Select an artist</option>
              {artists.map((a) => (
                <option key={a._id} value={a._id}>{a.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Title *</label>
            <input
              type="text"
              value={albumForm.title}
              onChange={(e) => setAlbumForm((f) => ({ ...f, title: e.target.value }))}
              className={inputClass}
              placeholder="Album title"
              disabled={albumBusy}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Release Date</label>
              <input
                type="date"
                value={albumForm.releaseDate}
                onChange={(e) => setAlbumForm((f) => ({ ...f, releaseDate: e.target.value }))}
                className={inputClass}
                disabled={albumBusy}
              />
            </div>
            <div>
              <label className={labelClass}>Genre</label>
              <input
                type="text"
                value={albumForm.genre}
                onChange={(e) => setAlbumForm((f) => ({ ...f, genre: e.target.value }))}
                className={inputClass}
                placeholder="Afrobeats"
                disabled={albumBusy}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              value={albumForm.description}
              onChange={(e) => setAlbumForm((f) => ({ ...f, description: e.target.value }))}
              className={`${inputClass} resize-none`}
              rows={3}
              placeholder="Optional"
              disabled={albumBusy}
            />
          </div>

          <div>
            <label className={labelClass}>Cover Art</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAlbumCover(e.target.files?.[0] || null)}
              className={fileClassNeutral}
              disabled={albumBusy}
            />
          </div>

          <button
            type="submit"
            disabled={albumBusy}
            className="mt-2 w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2"
          >
            {albumBusy ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <><FiDisc size={16} /> Create Album</>
            )}
          </button>
        </form>
      )}
    </AppLayout>
  );
}