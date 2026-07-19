import { usePlayerStore } from '../../context/store';
import { FiPlay, FiPause, FiHeart, FiMoreHorizontal } from 'react-icons/fi';
import Equalizer from './Equalizer';

function fmt(sec) {
  if (!sec) return '--';
  return `${Math.floor(sec / 60)}:${Math.floor(sec % 60).toString().padStart(2, '0')}`;
}

export function SongRow({ song, index, queue = [] }) {
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayerStore();
  const isActive = currentSong && String(currentSong._id) === String(song._id);

  const handleClick = () => {
    if (isActive) togglePlay();
    else playSong(song, queue.length > 0 ? queue : [song]);
  };

  return (
    <div
      onClick={handleClick}
      className="flex items-center gap-3 md:gap-4 px-3 md:px-4 py-2.5 rounded-xl cursor-pointer group transition-all"
      style={{
        background: 'linear-gradient(135deg, #0e2a33 0%, #06131a 100%)',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #164654 0%, #0d232b 100%)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #0e2a33 0%, #06131a 100%)')}
    >
      {/* Index / Play-Pause */}
      <div className="w-5 flex-shrink-0 flex items-center justify-center">
        {isActive ? (
          isPlaying ? (
            <FiPause size={14} className="text-[#22d3ee]" fill="currentColor" />
          ) : (
            <FiPlay size={14} className="text-[#22d3ee]" fill="currentColor" />
          )
        ) : (
          <>
            <span className="text-gray-300 text-sm group-hover:hidden block">{index + 1}</span>
            <FiPlay size={13} className="text-white hidden group-hover:block" fill="currentColor" />
          </>
        )}
      </div>

      {/* Cover */}
      <img
        src={song.coverUrl || '/placeholder.png'}
        alt={song.title}
        className="w-10 h-10 rounded-lg object-cover flex-shrink-0 shadow-md"
      />

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold truncate ${isActive ? 'text-[#22d3ee]' : 'text-white'}`}>
          {song.title}
        </p>
        <p className="text-xs text-gray-300 truncate hover:text-white cursor-pointer transition-colors">
          {song.artist?.name}
        </p>
      </div>

      {/* Album - hidden on mobile */}
      <p className="text-xs text-gray-300 hidden md:block truncate max-w-[150px] hover:text-white cursor-pointer transition-colors">
        {song.album?.title}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
        {isActive && (
          <Equalizer isPlaying={isPlaying} size="sm" color="#22d3ee" />
        )}
        <button
          onClick={(e) => e.stopPropagation()}
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-[#22d3ee] transition-all"
        >
          <FiHeart size={15} />
        </button>
        <span className="text-gray-300 text-xs tabular-nums w-8 md:w-10 text-right">
          {fmt(song.duration)}
        </span>
        <button
          onClick={(e) => e.stopPropagation()}
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-white transition-all hidden md:block"
        >
          <FiMoreHorizontal size={16} />
        </button>
      </div>
    </div>
  );
}

export function SongCard({ song, queue = [] }) {
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayerStore();
  const isActive = currentSong && String(currentSong._id) === String(song._id);

  const handleClick = () => {
    if (isActive) togglePlay();
    else playSong(song, queue.length > 0 ? queue : [song]);
  };

  return (
    <div
      onClick={handleClick}
      className="p-3 md:p-4 rounded-xl cursor-pointer group transition-all duration-300"
      style={{
        background: 'linear-gradient(135deg, #0e2a33 0%, #06131a 100%)',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #164654 0%, #0d232b 100%)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #0e2a33 0%, #06131a 100%)')}
    >
      <div className="relative mb-3 md:mb-4">
        <img
          src={song.coverUrl || '/placeholder.png'}
          alt={song.title}
          className="w-full aspect-square object-cover rounded-lg shadow-lg"
        />
        <div className={`absolute bottom-2 right-2 w-9 h-9 md:w-10 md:h-10 bg-green-500 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${
          isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100'
        }`}>
          {isActive && isPlaying
            ? <FiPause size={16} className="text-black" fill="currentColor" />
            : <FiPlay size={16} className="text-black ml-0.5" fill="currentColor" />}
        </div>
      </div>
      <p className={`text-sm font-semibold truncate mb-0.5 ${isActive ? 'text-[#22d3ee]' : 'text-white'}`}>
        {song.title}
      </p>
      <p className="text-xs text-gray-300 truncate">{song.artist?.name}</p>
    </div>
  );
}