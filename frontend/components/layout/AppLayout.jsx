import Link from 'next/link';
import { useRouter } from 'next/router';
import Player from '../player/Player';
import SidebarCarousel from './SidebarCarousel';
import { useAuthStore, usePlayerStore } from '../../context/store';
import { useTheme } from '../../context/ThemeContext';
import {
  FiHome, FiSearch, FiHeart, FiClock,
  FiList, FiLogOut, FiShield, FiMusic,
  FiPlusSquare, FiBell, FiUser, FiSun, FiMoon,
  FiTrendingUp, FiStar, FiZap,
} from 'react-icons/fi';

const libraryItems = [
  { href: '/playlists', label: 'My playlists',    icon: FiList,  type: 'Playlist' },
  { href: '/liked',     label: 'Liked songs',     icon: FiHeart, type: 'Playlist' },
  { href: '/history',   label: 'Recently played', icon: FiClock, type: 'Playlist' },
];

const topNavItems = [
  { href: '/',              icon: FiHome,        label: 'Home' },
  { href: '/search',        icon: FiSearch,      label: 'Search' },
  { href: '/trending',      icon: FiTrendingUp,  label: 'Trending' },
  { href: '/new-releases',  icon: FiStar,        label: 'New releases' },
  { href: '/recommended',   icon: FiZap,         label: 'Recommended' },
  { href: '/notifications', icon: FiBell,        label: 'Notifications' },
];

function ProfileAvatar({ user, size = 32, active = false }) {
  return (
    <div
      className="flex items-center justify-center overflow-hidden flex-shrink-0 rounded-full"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: 'linear-gradient(135deg, #22d3ee 0%, #0e7490 100%)',
        border: active ? '2px solid #22d3ee' : '2px solid rgba(255,255,255,0.15)',
        boxShadow: active ? '0 0 12px rgba(34,211,238,0.6)' : 'none',
      }}
    >
      {user?.avatar ? (
        <img src={user.avatar} className="w-full h-full object-cover" />
      ) : (
        <FiUser size={size * 0.55} className="text-white" />
      )}
    </div>
  );
}

function TopIconNav({ router, isDark, toggleTheme, user, logout }) {
  return (
    <div
      className="hidden md:flex items-center justify-between sticky top-0 z-10 px-4 py-3"
      style={{
        background: 'rgba(10,10,10,0.75)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(34,211,238,0.12)',
      }}
    >
      <div
        className="flex items-center gap-1 rounded-full px-2 py-1.5"
        style={{ background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.12)' }}
      >
        {topNavItems.map(({ href, icon: Icon, label }) => {
          const active = router.pathname === href;
          return (
            <Link
              key={href}
              href={href}
              title={label}
              className="relative flex items-center justify-center rounded-full transition-all"
              style={{
                width: '38px',
                height: '38px',
                color: active ? '#22d3ee' : 'rgba(255,255,255,0.55)',
                background: active ? 'rgba(34,211,238,0.15)' : 'transparent',
                boxShadow: active ? '0 0 12px rgba(34,211,238,0.5)' : 'none',
              }}
            >
              <Icon size={18} />
            </Link>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="flex items-center justify-center rounded-full transition-all"
          style={{ width: '38px', height: '38px', color: 'rgba(255,255,255,0.55)' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#22d3ee')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.55)')}
        >
          {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>

        {user?.role === 'admin' && (
          <Link
            href="/admin"
            title="Admin panel"
            className="flex items-center justify-center rounded-full transition-all"
            style={{
              width: '38px',
              height: '38px',
              color: router.pathname.startsWith('/admin') ? '#facc15' : 'rgba(250,204,21,0.6)',
              background: router.pathname.startsWith('/admin') ? 'rgba(250,204,21,0.15)' : 'transparent',
              boxShadow: router.pathname.startsWith('/admin') ? '0 0 12px rgba(250,204,21,0.5)' : 'none',
            }}
          >
            <FiShield size={18} />
          </Link>
        )}

        <Link href="/profile" title="Profile">
          <ProfileAvatar user={user} size={36} active={router.pathname === '/profile'} />
        </Link>

        {user && (
          <button
            onClick={logout}
            title="Log out"
            className="flex items-center justify-center rounded-full transition-all"
            style={{ width: '38px', height: '38px', color: 'rgba(255,255,255,0.4)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
          >
            <FiLogOut size={17} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function AppLayout({ children }) {
  const router             = useRouter();
  const { user, logout }   = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const { currentSong }    = usePlayerStore();
  const isDark = theme === 'dark';

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>

      {/* Top row: sidebar + main + right panel */}
      <div className="flex flex-1 min-h-0 gap-2 p-2 pb-0">

        {/* LEFT SIDEBAR */}
        <aside className="hidden md:flex flex-col gap-2 w-64 flex-shrink-0">

          {/* Logo + carousel */}
          <div className="rounded-xl p-4" style={{ background: 'var(--bg-secondary)' }}>
            <Link href="/" className="flex items-center gap-3 mb-4 px-2">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #22d3ee, #0e7490)',
                  boxShadow: '0 0 12px rgba(34,211,238,0.6), 0 0 24px rgba(34,211,238,0.3)',
                }}
              >
                <FiMusic className="text-white" size={18} />
              </div>
              <span className="logo-shimmer font-bold text-xl tracking-tight">Muzora</span>
            </Link>

            <SidebarCarousel />
          </div>

          {/* Library */}
          <div className="rounded-xl flex-1 overflow-hidden flex flex-col" style={{ background: 'var(--bg-secondary)' }}>
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <span className="text-white font-bold text-sm flex items-center gap-2">
                <FiList size={18} /> Your Library
              </span>
              <Link href="/playlists" className="text-gray-400 hover:text-white transition-colors">
                <FiPlusSquare size={18} />
              </Link>
            </div>

            {/* Library items with album art thumbnails */}
            <div className="flex-1 overflow-y-auto px-2 pb-4">
              {libraryItems.map(({ href, label, icon: Icon, type }) => (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 px-2 py-2 rounded-lg cursor-pointer transition-all hover:bg-white/10 ${
                    router.pathname === href ? 'bg-white/10' : ''
                  }`}
                >
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    href === '/liked' ? 'bg-gradient-to-br from-blue-700 to-purple-500' :
                    href === '/history' ? 'bg-gradient-to-br from-green-700 to-green-400' :
                    'bg-gradient-to-br from-gray-700 to-gray-500'
                  }`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">{label}</p>
                    <p className="text-gray-500 text-xs">{type}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 rounded-xl overflow-y-auto min-w-0 flex flex-col" style={{ background: 'var(--bg-secondary)' }}>

          {/* Desktop icon nav header */}
          <TopIconNav router={router} isDark={isDark} toggleTheme={toggleTheme} user={user} logout={logout} />

          {/* Mobile header */}
          <div
            className="md:hidden flex items-center justify-between px-4 pt-6 pb-4 sticky top-0 z-10"
            style={{ background: 'var(--bg-secondary)' }}
          >
            <Link href="/" className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #22d3ee, #0e7490)',
                  boxShadow: '0 0 12px rgba(34,211,238,0.6), 0 0 24px rgba(34,211,238,0.3)',
                }}
              >
                <FiMusic className="text-white" size={16} />
              </div>
              <span className="logo-shimmer font-bold text-lg">Muzora</span>
            </Link>
            <div className="flex items-center gap-3">
              <button onClick={toggleTheme} className="text-[#22d3ee]">
                {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
              </button>
              <Link href="/notifications" className="text-[#22d3ee]">
                <FiBell size={20} />
              </Link>
              {user?.role === 'admin' && (
                <Link href="/admin" className="text-yellow-400">
                  <FiShield size={20} />
                </Link>
              )}
              {user && (
                <button onClick={logout} className="text-[#22d3ee]">
                  <FiLogOut size={20} />
                </button>
              )}
              <Link href="/profile">
                <ProfileAvatar user={user} size={28} active={router.pathname === '/profile'} />
              </Link>
            </div>
          </div>

          <div className="px-4 md:px-6 py-4 md:py-6 pb-6 flex-1">
            {children}
          </div>
        </main>

        {/* RIGHT PANEL — Now playing */}
        {currentSong && (
          <aside className="hidden lg:flex w-72 flex-shrink-0 flex-col gap-2">
            <NowPlayingPanel song={currentSong} />
          </aside>
        )}
      </div>

      {/* PLAYER — fixed at bottom */}
      <div className="flex-shrink-0">
        <Player />
      </div>
    </div>
  );
}

function NowPlayingPanel({ song }) {
  return (
    <div className="rounded-xl flex flex-col overflow-hidden h-full" style={{ background: 'var(--bg-secondary)' }}>
      <div className="p-4 border-b border-white/10">
        <p className="text-white font-bold text-sm">Now playing</p>
      </div>

      {/* Large album art */}
      <div className="p-4">
        <img
          src={song.coverUrl || '/placeholder.png'}
          alt={song.title}
          className="w-full aspect-square object-cover rounded-xl shadow-2xl"
        />
      </div>

      {/* Song info */}
      <div className="px-4 pb-4">
        <p className="text-white font-bold text-lg truncate">{song.title}</p>
        <p className="text-gray-400 text-sm truncate mt-0.5">{song.artist?.name}</p>
        {song.genre && (
          <span className="inline-block mt-2 bg-white/10 text-gray-300 text-xs px-2 py-0.5 rounded-full">
            {song.genre}
          </span>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-white/10 mx-4" />

      {/* Related / Up next placeholder */}
      <div className="p-4 flex-1 overflow-y-auto">
        <p className="text-white font-bold text-sm mb-3">Up next</p>
        <p className="text-gray-600 text-xs">Play a queue to see upcoming songs</p>
      </div>
    </div>
  );
}