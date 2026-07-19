import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AppLayout from '../../components/layout/AppLayout';
import { SongRow } from '../../components/ui/SongCard';
import { usePlayerStore, useAuthStore } from '../../context/store';
import api from '../../lib/api';
import { FiPlay, FiPause, FiUserPlus, FiUserCheck, FiMusic, FiDisc, FiUpload, FiX } from 'react-icons/fi';
import Equalizer from '../../components/ui/Equalizer';
import Link from 'next/link';

const EMPTY_UPLOAD_FORM = {
  title: '',
  albumId: '',
  genre: '',
  trackNumber: '',
  lyrics: '',
};

export default function ArtistPage() {
  const router  = useRouter();
  const { id }  = router.query;
  const [artist,    setArtist]    = useState(null);
  const [songs,     setSongs]     = useState([]);
  const [albums,    setAlbums]    = useState([]);
  const [following, setFollowing] = useState(false);
  const [loading,   setLoading]   = useState(true);
  const { user }  = useAuthStore();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayerStore();

  // --- Upload modal state ---
  const [showUpload,   setShowUpload]   = useState(false);
  const [uploadForm,   setUploadForm]   = useState(EMPTY_UPLOAD_FORM);
  const [audioFile,    setAudioFile]    = useState(null);
  const [coverFile,    setCoverFile]    = useState(null);
  const [uploading,    setUploading]    = useState(false);
  const [uploadError,  setUploadError]  = useState('');

  const isAdmin = user?.role === 'admin';

  const fetchArtistData = () => {
    if (!id) return;
    return Promise.all([
      api.get(`/artists/${id}`),
      api.get('/albums'),
    ]).then(([ar, al]) => {
      setArtist(ar.data.artist);
      setSongs(ar.data.songs);
      setAlbums(al.data.albums.filter((a) => String(a.artist?._id) === String(id)));
    });
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchArtistData().finally(() => setLoading(false));

    if (user) {
      api.get('/users/following').then((r) => {
        setFollowing(r.data.artists.some((a) => String(a._id) === String(id)));
      }).catch(() => {});
    }
  }, [id, user]);

  const toggleFollow = async () => {
    if (!user) return;
    try {
      const { data } = await api.patch(`/users/follow/${id}`);
      setFollowing(data.following);
      setArtist((prev) => ({
        ...prev,
        followers: prev.followers + (data.following ? 1 : -1),
      }));
    } catch { }
  };

  const resetUploadForm = () => {
    setUploadForm(EMPTY_UPLOAD_FORM);
    setAudioFile(null);
    setCoverFile(null);
    setUploadError('');
  };

  const closeUploadModal = () => {
    if (uploading) return;
    setShowUpload(false);
    resetUploadForm();
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploadError('');

    if (!uploadForm.title.trim()) {
      setUploadError('Title is required');
      return;
    }
    if (!audioFile) {
      setUploadError('Audio file is required');
      return;
    }

    const formData = new FormData();
    formData.append('title', uploadForm.title.trim());
    formData.append('artistId', id);
    if (uploadForm.albumId)     formData.append('albumId', uploadForm.albumId);
    if (uploadForm.genre)       formData.append('genre', uploadForm.genre);
    if (uploadForm.trackNumber) formData.append('trackNumber', uploadForm.trackNumber);
    if (uploadForm.lyrics)      formData.append('lyrics', uploadForm.lyrics);
    formData.append('audio', audioFile);
    if (coverFile) formData.append('cover', coverFile);

    setUploading(true);
    try {
      await api.post('/songs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await fetchArtistData();
      setShowUpload(false);
      resetUploadForm();
    } catch (err) {
      setUploadError(err?.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!artist) {
    return (
      <AppLayout>
        <p className="text-gray-400">Artist not found.</p>
      </AppLayout>
    );
  }

  const currentSongArtistId = currentSong?.artist?._id || currentSong?.artist;
  const isCurrentArtistActive = currentSongArtistId && String(currentSongArtistId) === String(id);
  const isCurrentArtistPlaying = isCurrentArtistActive && isPlaying;

  const handleMainPlayClick = () => {
    if (isCurrentArtistActive) {
      togglePlay();
    } else if (songs[0]) {
      playSong(songs[0], songs);
    }
  };

  return (
    <AppLayout>
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden mb-8" style={{ minHeight: '280px' }}>
        <div className="absolute inset-0">
          {artist.imageUrl ? (
            <img
              src={artist.imageUrl}
              alt={artist.name}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-cyan-800 to-dark-400" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        </div>

        <div
          className="relative flex flex-col justify-end p-6 md:p-10"
          style={{ minHeight: '280px' }}
        >
          {artist.verified && (
            <span className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-3 w-fit">
              ✓ Verified Artist
            </span>
          )}
          <h1 className="text-white text-4xl md:text-7xl font-black mb-3 leading-none">
            {artist.name}
          </h1>
          <p className="text-gray-300 text-sm mb-1">
            {artist.followers?.toLocaleString()} followers
          </p>
          {artist.genres?.length > 0 && (
            <p className="text-gray-400 text-xs">
              {artist.genres.join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={handleMainPlayClick}
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-all"
          style={{
            background: 'linear-gradient(135deg, #22d3ee, #0e7490)',
            boxShadow: '0 0 20px rgba(34,211,238,0.5), 0 0 40px rgba(34,211,238,0.25)',
          }}
        >
          {isCurrentArtistPlaying ? (
            <FiPause size={24} className="text-black" fill="currentColor" />
          ) : (
            <FiPlay size={24} className="text-black ml-1" fill="currentColor" />
          )}
        </button>

        {user && (
          <button
            onClick={toggleFollow}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full border text-sm font-semibold transition-all ${
              following
                ? 'border-cyan-500 text-cyan-400 hover:border-white hover:text-white'
                : 'border-white/30 text-white hover:border-white'
            }`}
          >
            {following
              ? <><FiUserCheck size={16} /> Following</>
              : <><FiUserPlus size={16} /> Follow</>}
          </button>
        )}

        {isAdmin && (
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-cyan-500 text-cyan-400 text-sm font-semibold hover:bg-cyan-500 hover:text-black transition-all ml-auto"
          >
            <FiUpload size={16} /> Upload Song
          </button>
        )}
      </div>

      {/* Bio */}
      {artist.bio && (
        <div className="bg-white/5 rounded-2xl p-5 mb-8 border border-white/5">
          <p className="text-gray-300 text-sm leading-relaxed">{artist.bio}</p>
        </div>
      )}

      {/* Popular songs */}
      {songs.length > 0 && (
        <section className="mb-10">
          <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
            <FiMusic size={20} className="text-cyan-500" /> Popular
          </h2>
          <div className="flex flex-col gap-2">
            {songs.slice(0, 5).map((song, i) => (
              <SongRow key={song._id} song={song} index={i} queue={songs} />
            ))}
          </div>
        </section>
      )}

      {/* Albums */}
      {albums.length > 0 && (
        <section className="mb-10">
          <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
            <FiDisc size={20} className="text-cyan-500" /> Albums
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {albums.map((album) => (
              <Link
                key={album._id}
                href={`/albums/${album._id}`}
                className="bg-white/5 hover:bg-white/10 p-4 rounded-xl cursor-pointer group transition-all border border-white/5"
              >
                <img
                  src={album.coverUrl || '/placeholder.png'}
                  alt={album.title}
                  className="w-full aspect-square object-cover rounded-lg mb-3 shadow-lg"
                />
                <p className="text-white text-sm font-semibold truncate">{album.title}</p>
                <p className="text-gray-500 text-xs mt-0.5">
                  {album.releaseDate
                    ? new Date(album.releaseDate).getFullYear()
                    : ''}{' '}
                  · Album
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {songs.length === 0 && (
        <div className="text-center py-16">
          <FiMusic size={40} className="mx-auto mb-4 text-gray-700" />
          <p className="text-gray-500">No songs available yet</p>
        </div>
      )}

      {/* Upload Song Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-dark-300 border border-white/10 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <h3 className="text-white text-lg font-bold">
                Upload Song — {artist.name}
              </h3>
              <button
                onClick={closeUploadModal}
                className="text-gray-400 hover:text-white transition-colors"
                disabled={uploading}
              >
                <FiX size={22} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-5 flex flex-col gap-4">
              {uploadError && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2">
                  {uploadError}
                </div>
              )}

              <div>
                <label className="text-gray-400 text-xs font-semibold mb-1.5 block">
                  Title *
                </label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500"
                  placeholder="Song title"
                  disabled={uploading}
                  required
                />
              </div>

              <div>
                <label className="text-gray-400 text-xs font-semibold mb-1.5 block">
                  Album
                </label>
                <select
                  value={uploadForm.albumId}
                  onChange={(e) => setUploadForm((f) => ({ ...f, albumId: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500"
                  disabled={uploading}
                >
                  <option value="">No album (single)</option>
                  {albums.map((a) => (
                    <option key={a._id} value={a._id}>{a.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 text-xs font-semibold mb-1.5 block">
                    Genre
                  </label>
                  <input
                    type="text"
                    value={uploadForm.genre}
                    onChange={(e) => setUploadForm((f) => ({ ...f, genre: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500"
                    placeholder="Afrobeats"
                    disabled={uploading}
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs font-semibold mb-1.5 block">
                    Track #
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={uploadForm.trackNumber}
                    onChange={(e) => setUploadForm((f) => ({ ...f, trackNumber: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500"
                    placeholder="1"
                    disabled={uploading}
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-xs font-semibold mb-1.5 block">
                  Lyrics
                </label>
                <textarea
                  value={uploadForm.lyrics}
                  onChange={(e) => setUploadForm((f) => ({ ...f, lyrics: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 resize-none"
                  rows={3}
                  placeholder="Optional"
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="text-gray-400 text-xs font-semibold mb-1.5 block">
                  Audio File *
                </label>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-500 file:text-black file:text-xs file:font-semibold file:cursor-pointer"
                  disabled={uploading}
                  required
                />
              </div>

              <div>
                <label className="text-gray-400 text-xs font-semibold mb-1.5 block">
                  Cover Art
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-white/10 file:text-white file:text-xs file:font-semibold file:cursor-pointer"
                  disabled={uploading}
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="mt-2 w-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FiUpload size={16} /> Upload Song
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}