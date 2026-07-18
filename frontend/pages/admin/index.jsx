import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AppLayout from '../../components/layout/AppLayout';
import { useAuthStore } from '../../context/store';
import api from '../../lib/api';
import { FiUpload, FiUserPlus, FiShield, FiDisc, FiTrash2, FiEdit2, FiX } from 'react-icons/fi';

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

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#181818] border border-white/10 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <FiX size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [tab, setTab] = useState('song');
  const [manageSubTab, setManageSubTab] = useState('songs');

  const [artists, setArtists] = useState([]);
  const [albums,  setAlbums]  = useState([]);
  const [songs,   setSongs]   = useState([]);
  const [deletingId, setDeletingId] = useState(null);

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

  // --- Edit Artist state ---
  const [editingArtistId, setEditingArtistId] = useState(null);
  const [editArtistForm, setEditArtistForm] = useState(EMPTY_ARTIST_FORM);
  const [editArtistImage, setEditArtistImage] = useState(null);
  const [editArtistBusy, setEditArtistBusy] = useState(false);
  const [editArtistError, setEditArtistError] = useState('');

  // --- Edit Album state ---
  const [editingAlbumId, setEditingAlbumId] = useState(null);
  const [editAlbumForm, setEditAlbumForm] = useState(EMPTY_ALBUM_FORM);
  const [editAlbumCover, setEditAlbumCover] = useState(null);
  const [editAlbumBusy, setEditAlbumBusy] = useState(false);
  const [editAlbumError, setEditAlbumError] = useState('');

  // --- Edit Song state ---
  const [editingSongId, setEditingSongId] = useState(null);
  const [editSongForm, setEditSongForm] = useState(EMPTY_SONG_FORM);
  const [editSongCover, setEditSongCover] = useState(null);
  const [editSongBusy, setEditSongBusy] = useState(false);
  const [editSongError, setEditSongError] = useState('');

  useEffect(() => {
    if (user && user.role !== 'admin') router.replace('/');
  }, [user, router]);

  const loadArtists = () => {
    api.get('/artists').then((r) => setArtists(r.data.artists)).catch(() => {});
  };

  const loadAlbums = () => {
    api.get('/albums').then((r) => setAlbums(r.data.albums)).catch(() => {});
  };

  const loadSongs = () => {
    api.get('/songs').then((r) => setSongs(r.data.songs)).catch(() => {});
  };

  useEffect(() => {
    loadArtists();
    loadAlbums();
    loadSongs();
  }, []);

  const artistAlbums = albums.filter(
    (a) => String(a.artist?._id || a.artist) === String(songForm.artistId)
  );

  const editSongArtistAlbums = albums.filter(
    (a) => String(a.artist?._id || a.artist) === String(editSongForm.artistId)
  );

  // ===== Create handlers (unchanged) =====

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
      loadSongs();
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

  // ===== Delete handlers =====

  const handleDeleteSong = async (id) => {
    if (!confirm('Delete this song? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/songs/${id}`);
      setSongs((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert(err?.response?.data?.error || 'Delete failed. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteArtist = async (id) => {
    if (!confirm('Delete this artist? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/artists/${id}`);
      setArtists((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      alert(err?.response?.data?.error || 'Delete failed. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteAlbum = async (id) => {
    if (!confirm('Delete this album? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/albums/${id}`);
      setAlbums((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      alert(err?.response?.data?.error || 'Delete failed. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  // ===== Edit: open modal handlers =====

  const openEditArtist = (artist) => {
    setEditArtistForm({
      name: artist.name || '',
      bio: artist.bio || '',
      genres: (artist.genres || []).join(', '),
      verified: !!artist.verified,
    });
    setEditArtistImage(null);
    setEditArtistError('');
    setEditingArtistId(artist._id);
  };

  const openEditAlbum = (album) => {
    setEditAlbumForm({
      artistId: album.artist?._id || album.artist || '',
      title: album.title || '',
      releaseDate: album.releaseDate ? album.releaseDate.slice(0, 10) : '',
      genre: album.genre || '',
      description: album.description || '',
    });
    setEditAlbumCover(null);
    setEditAlbumError('');
    setEditingAlbumId(album._id);
  };

  const openEditSong = (song) => {
    setEditSongForm({
      artistId: song.artist?._id || song.artist || '',
      albumId: song.album?._id || song.album || '',
      title: song.title || '',
      genre: song.genre || '',
      trackNumber: song.trackNumber || '',
      lyrics: song.lyrics || '',
    });
    setEditSongCover(null);
    setEditSongError('');
    setEditingSongId(song._id);
  };

  // ===== Edit: submit handlers =====

  const handleEditArtistSubmit = async (e) => {
    e.preventDefault();
    setEditArtistError('');
    if (!editArtistForm.name.trim()) return setEditArtistError('Name is required');

    const formData = new FormData();
    formData.append('name', editArtistForm.name.trim());
    formData.append('bio', editArtistForm.bio);
    formData.append('genres', editArtistForm.genres);
    formData.append('verified', editArtistForm.verified);
    if (editArtistImage) formData.append('image', editArtistImage);

    setEditArtistBusy(true);
    try {
      const res = await api.patch(`/artists/${editingArtistId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setArtists((prev) =>
        prev.map((a) => (a._id === editingArtistId ? res.data.artist : a))
      );
      setEditingArtistId(null);
    } catch (err) {
      setEditArtistError(err?.response?.data?.error || 'Update failed. Please try again.');
    } finally {
      setEditArtistBusy(false);
    }
  };

  const handleEditAlbumSubmit = async (e) => {
    e.preventDefault();
    setEditAlbumError('');
    if (!editAlbumForm.artistId) return setEditAlbumError('Please select an artist');
    if (!editAlbumForm.title.trim()) return setEditAlbumError('Title is required');

    const formData = new FormData();
    formData.append('title', editAlbumForm.title.trim());
    formData.append('artist', editAlbumForm.artistId);
    if (editAlbumForm.releaseDate) formData.append('releaseDate', editAlbumForm.releaseDate);
    if (editAlbumForm.genre)       formData.append('genre', editAlbumForm.genre);
    if (editAlbumForm.description) formData.append('description', editAlbumForm.description);
    if (editAlbumCover) formData.append('cover', editAlbumCover);

    setEditAlbumBusy(true);
    try {
      const res = await api.patch(`/albums/${editingAlbumId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAlbums((prev) =>
        prev.map((a) => (a._id === editingAlbumId ? res.data.album : a))
      );
      setEditingAlbumId(null);
    } catch (err) {
      setEditAlbumError(err?.response?.data?.error || 'Update failed. Please try again.');
    } finally {
      setEditAlbumBusy(false);
    }
  };

  const handleEditSongSubmit = async (e) => {
    e.preventDefault();
    setEditSongError('');
    if (!editSongForm.artistId) return setEditSongError('Please select an artist');
    if (!editSongForm.title.trim()) return setEditSongError('Title is required');

    const formData = new FormData();
    formData.append('title', editSongForm.title.trim());
    formData.append('artist', editSongForm.artistId);
    formData.append('album', editSongForm.albumId || '');
    if (editSongForm.genre)       formData.append('genre', editSongForm.genre);
    if (editSongForm.trackNumber) formData.append('trackNumber', editSongForm.trackNumber);
    formData.append('lyrics', editSongForm.lyrics || '');
    if (editSongCover) formData.append('cover', editSongCover);

    setEditSongBusy(true);
    try {
      const res = await api.patch(`/songs/${editingSongId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSongs((prev) =>
        prev.map((s) => (s._id === editingSongId ? res.data.song : s))
      );
      setEditingSongId(null);
    } catch (err) {
      setEditSongError(err?.response?.data?.error || 'Update failed. Please try again.');
    } finally {
      setEditSongBusy(false);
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
      <div className="flex gap-2 mb-6 border-b border-white/10 flex-wrap">
        <button
          onClick={() => setTab('song')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            tab === 'song' ? 'border-green-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <FiUpload size={16} /> Upload Song
        </button>
        <button
          onClick={() => setTab('artist')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            tab === 'artist' ? 'border-green-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <FiUserPlus size={16} /> Create Artist
        </button>
        <button
          onClick={() => setTab('album')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            tab === 'album' ? 'border-green-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <FiDisc size={16} /> Create Album
        </button>
        <button
          onClick={() => setTab('manage')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            tab === 'manage' ? 'border-green-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <FiEdit2 size={16} /> Manage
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
              onChange={(e) => setSongForm((f) => ({ ...f, artistId: e.target.value, albumId: '' }))}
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

      {/* Manage tab */}
      {tab === 'manage' && (
        <div>
          <div className="flex gap-2 mb-5">
            <button
              onClick={() => setManageSubTab('songs')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                manageSubTab === 'songs' ? 'bg-green-500 text-black' : 'bg-white/5 text-gray-400'
              }`}
            >
              Songs
            </button>
            <button
              onClick={() => setManageSubTab('artists')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                manageSubTab === 'artists' ? 'bg-green-500 text-black' : 'bg-white/5 text-gray-400'
              }`}
            >
              Artists
            </button>
            <button
              onClick={() => setManageSubTab('albums')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                manageSubTab === 'albums' ? 'bg-green-500 text-black' : 'bg-white/5 text-gray-400'
              }`}
            >
              Albums
            </button>
          </div>

          {/* Songs list */}
          {manageSubTab === 'songs' && (
            <div className="max-w-2xl flex flex-col gap-2">
              {songs.length === 0 && <p className="text-gray-400 text-sm">No songs found.</p>}
              {songs.map((song) => (
                <div
                  key={song._id}
                  className="flex items-center justify-between gap-3 bg-white/5 border border-white/10 rounded-lg px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={song.coverUrl || '/placeholder.png'}
                      alt={song.title}
                      className="w-10 h-10 rounded object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{song.title}</p>
                      <p className="text-gray-400 text-xs truncate">{song.artist?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEditSong(song)}
                      className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
                    >
                      <FiEdit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteSong(song._id)}
                      disabled={deletingId === song._id}
                      className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed text-red-400 text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
                    >
                      {deletingId === song._id ? (
                        <div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <FiTrash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Artists list */}
          {manageSubTab === 'artists' && (
            <div className="max-w-2xl flex flex-col gap-2">
              {artists.length === 0 && <p className="text-gray-400 text-sm">No artists found.</p>}
              {artists.map((artist) => (
                <div
                  key={artist._id}
                  className="flex items-center justify-between gap-3 bg-white/5 border border-white/10 rounded-lg px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={artist.imageUrl || '/placeholder.png'}
                      alt={artist.name}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{artist.name}</p>
                      <p className="text-gray-400 text-xs truncate">
                        {(artist.genres || []).join(', ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEditArtist(artist)}
                      className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
                    >
                      <FiEdit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteArtist(artist._id)}
                      disabled={deletingId === artist._id}
                      className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed text-red-400 text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
                    >
                      {deletingId === artist._id ? (
                        <div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <FiTrash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Albums list */}
          {manageSubTab === 'albums' && (
            <div className="max-w-2xl flex flex-col gap-2">
              {albums.length === 0 && <p className="text-gray-400 text-sm">No albums found.</p>}
              {albums.map((album) => (
                <div
                  key={album._id}
                  className="flex items-center justify-between gap-3 bg-white/5 border border-white/10 rounded-lg px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={album.coverUrl || '/placeholder.png'}
                      alt={album.title}
                      className="w-10 h-10 rounded object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{album.title}</p>
                      <p className="text-gray-400 text-xs truncate">{album.artist?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEditAlbum(album)}
                      className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
                    >
                      <FiEdit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteAlbum(album._id)}
                      disabled={deletingId === album._id}
                      className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed text-red-400 text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
                    >
                      {deletingId === album._id ? (
                        <div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <FiTrash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Artist modal */}
      {editingArtistId && (
        <Modal title="Edit Artist" onClose={() => setEditingArtistId(null)}>
          <form onSubmit={handleEditArtistSubmit} className="flex flex-col gap-4">
            {editArtistError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2">
                {editArtistError}
              </div>
            )}
            <div>
              <label className={labelClass}>Name *</label>
              <input
                type="text"
                value={editArtistForm.name}
                onChange={(e) => setEditArtistForm((f) => ({ ...f, name: e.target.value }))}
                className={inputClass}
                disabled={editArtistBusy}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Bio</label>
              <textarea
                value={editArtistForm.bio}
                onChange={(e) => setEditArtistForm((f) => ({ ...f, bio: e.target.value }))}
                className={`${inputClass} resize-none`}
                rows={3}
                disabled={editArtistBusy}
              />
            </div>
            <div>
              <label className={labelClass}>Genres</label>
              <input
                type="text"
                value={editArtistForm.genres}
                onChange={(e) => setEditArtistForm((f) => ({ ...f, genres: e.target.value }))}
                className={inputClass}
                placeholder="Afrobeats, R&B (comma separated)"
                disabled={editArtistBusy}
              />
            </div>
            <div>
              <label className={labelClass}>Replace Profile Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEditArtistImage(e.target.files?.[0] || null)}
                className={fileClassNeutral}
                disabled={editArtistBusy}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer w-fit">
              <input
                type="checkbox"
                checked={editArtistForm.verified}
                onChange={(e) => setEditArtistForm((f) => ({ ...f, verified: e.target.checked }))}
                disabled={editArtistBusy}
                className="accent-green-500"
              />
              Verified artist
            </label>
            <button
              type="submit"
              disabled={editArtistBusy}
              className="mt-2 w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2"
            >
              {editArtistBusy ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Album modal */}
      {editingAlbumId && (
        <Modal title="Edit Album" onClose={() => setEditingAlbumId(null)}>
          <form onSubmit={handleEditAlbumSubmit} className="flex flex-col gap-4">
            {editAlbumError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2">
                {editAlbumError}
              </div>
            )}
            <div>
              <label className={labelClass}>Artist *</label>
              <select
                value={editAlbumForm.artistId}
                onChange={(e) => setEditAlbumForm((f) => ({ ...f, artistId: e.target.value }))}
                className={inputClass}
                disabled={editAlbumBusy}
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
                value={editAlbumForm.title}
                onChange={(e) => setEditAlbumForm((f) => ({ ...f, title: e.target.value }))}
                className={inputClass}
                disabled={editAlbumBusy}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Release Date</label>
                <input
                  type="date"
                  value={editAlbumForm.releaseDate}
                  onChange={(e) => setEditAlbumForm((f) => ({ ...f, releaseDate: e.target.value }))}
                  className={inputClass}
                  disabled={editAlbumBusy}
                />
              </div>
              <div>
                <label className={labelClass}>Genre</label>
                <input
                  type="text"
                  value={editAlbumForm.genre}
                  onChange={(e) => setEditAlbumForm((f) => ({ ...f, genre: e.target.value }))}
                  className={inputClass}
                  disabled={editAlbumBusy}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                value={editAlbumForm.description}
                onChange={(e) => setEditAlbumForm((f) => ({ ...f, description: e.target.value }))}
                className={`${inputClass} resize-none`}
                rows={3}
                disabled={editAlbumBusy}
              />
            </div>
            <div>
              <label className={labelClass}>Replace Cover Art</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEditAlbumCover(e.target.files?.[0] || null)}
                className={fileClassNeutral}
                disabled={editAlbumBusy}
              />
            </div>
            <button
              type="submit"
              disabled={editAlbumBusy}
              className="mt-2 w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2"
            >
              {editAlbumBusy ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Song modal */}
      {editingSongId && (
        <Modal title="Edit Song" onClose={() => setEditingSongId(null)}>
          <form onSubmit={handleEditSongSubmit} className="flex flex-col gap-4">
            {editSongError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2">
                {editSongError}
              </div>
            )}
            <div>
              <label className={labelClass}>Artist *</label>
              <select
                value={editSongForm.artistId}
                onChange={(e) =>
                  setEditSongForm((f) => ({ ...f, artistId: e.target.value, albumId: '' }))
                }
                className={inputClass}
                disabled={editSongBusy}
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
                value={editSongForm.title}
                onChange={(e) => setEditSongForm((f) => ({ ...f, title: e.target.value }))}
                className={inputClass}
                disabled={editSongBusy}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Album</label>
              <select
                value={editSongForm.albumId}
                onChange={(e) => setEditSongForm((f) => ({ ...f, albumId: e.target.value }))}
                className={inputClass}
                disabled={editSongBusy || !editSongForm.artistId}
              >
                <option value="">No album (single)</option>
                {editSongArtistAlbums.map((a) => (
                  <option key={a._id} value={a._id}>{a.title}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Genre</label>
                <input
                  type="text"
                  value={editSongForm.genre}
                  onChange={(e) => setEditSongForm((f) => ({ ...f, genre: e.target.value }))}
                  className={inputClass}
                  disabled={editSongBusy}
                />
              </div>
              <div>
                <label className={labelClass}>Track #</label>
                <input
                  type="number"
                  min="1"
                  value={editSongForm.trackNumber}
                  onChange={(e) => setEditSongForm((f) => ({ ...f, trackNumber: e.target.value }))}
                  className={inputClass}
                  disabled={editSongBusy}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Lyrics</label>
              <textarea
                value={editSongForm.lyrics}
                onChange={(e) => setEditSongForm((f) => ({ ...f, lyrics: e.target.value }))}
                className={`${inputClass} resize-none`}
                rows={4}
                disabled={editSongBusy}
              />
            </div>
            <div>
              <label className={labelClass}>Replace Cover Art</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEditSongCover(e.target.files?.[0] || null)}
                className={fileClassNeutral}
                disabled={editSongBusy}
              />
            </div>
            <button
              type="submit"
              disabled={editSongBusy}
              className="mt-2 w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2"
            >
              {editSongBusy ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        </Modal>
      )}
    </AppLayout>
  );
}