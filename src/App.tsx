import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Music, Play, Pause, AlertCircle, Disc3, Volume2 } from 'lucide-react';
import { useDebounce } from './hooks/useDebounce';

interface Song {
  wrapperType: string;
  kind: string;
  artistId: number;
  collectionId: number;
  trackId: number;
  artistName: string;
  collectionName: string;
  trackName: string;
  previewUrl: string;
  artworkUrl30: string;
  artworkUrl60: string;
  artworkUrl100: string;
  trackTimeMillis: number;
  primaryGenreName: string;
}

interface SearchResponse {
  resultCount: number;
  results: Song[];
}

export default function App() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  const [results, setResults] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setError(null);
      return;
    }

    const fetchMusic = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(debouncedQuery)}&entity=song&limit=24`);
        if (!response.ok) throw new Error('Failed to fetch data');
        const data: SearchResponse = await response.json();
        setResults(data.results.filter(song => song.previewUrl)); // Only keep songs with preview
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMusic();
  }, [debouncedQuery]);

  const togglePlay = (previewUrl: string) => {
    if (currentlyPlaying === previewUrl) {
      audioRef.current?.pause();
      setCurrentlyPlaying(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      audioRef.current = new Audio(previewUrl);
      audioRef.current.play();
      setCurrentlyPlaying(previewUrl);
      
      audioRef.current.onended = () => {
        setCurrentlyPlaying(null);
      };
    }
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <>
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none fixed">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[35%] h-[35%] bg-purple-600/20 rounded-full blur-[120px]"></div>
      </div>
      <div className="min-h-screen flex flex-col relative z-10 w-full max-w-[1280px] mx-auto text-slate-100 font-sans">
        
        {/* Navbar */}
        <nav className="relative z-10 flex items-center justify-between px-8 py-4 border-b border-white/5 bg-black/20 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"></path></svg>
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              NEONSYNC
            </span>
          </motion.div>
          <div className="hidden sm:flex gap-8 text-sm font-medium text-slate-400">
            <a href="#" className="text-cyan-400">Discover</a>
            <a href="#" className="hover:text-white transition-colors">Browse</a>
            <a href="#" className="hover:text-white transition-colors">Charts</a>
            <a href="#" className="hover:text-white transition-colors">Library</a>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-xs font-bold shadow-lg">JD</div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="relative z-10 flex-1 flex flex-col px-4 sm:px-8 py-6 w-full">
          {/* Search Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8 w-full"
          >
            <h1 className="text-3xl font-bold mb-4 tracking-tight">Find your sound.</h1>

            <div className="relative max-w-2xl group">
              <input
                type="text"
                placeholder="Search for artists, songs, or albums..."
                value={query}
                onChange={(e: { target: { value: any; }; }) => setQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-16 text-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 backdrop-blur-xl transition-all text-slate-100 placeholder:text-slate-500"
              />
              <svg className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-cyan-400 shadow-cyan-500/50 drop-shadow-sm pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              {query && (
                <button 
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-full transition-colors text-xs uppercase font-semibold tracking-wider text-slate-400"
                >
                  Clear
                </button>
              )}
            </div>
          </motion.div>

          {/* Results Area */}
          <div className="flex-1">
            {results.length > 0 && !isLoading && (
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm uppercase tracking-widest text-slate-500 font-bold">Top Results</h2>
                <div className="hidden sm:flex gap-2">
                  <button className="px-3 py-1 bg-white/10 border border-cyan-500/50 rounded-full text-xs text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]">Songs</button>
                  <button className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs hover:bg-white/10 transition-colors">Albums</button>
                  <button className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs hover:bg-white/10 transition-colors">Artists</button>
                </div>
              </div>
            )}
            
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                >
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-3xl backdrop-blur-sm">
                      <div className="aspect-square mb-4 rounded-2xl bg-white/5 animate-pulse"></div>
                      <div className="h-4 w-3/4 bg-white/10 rounded mb-2 animate-pulse"></div>
                      <div className="h-3 w-1/2 bg-white/5 rounded animate-pulse"></div>
                    </div>
                  ))}
                </motion.div>
              ) : error ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center justify-center py-20 text-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-red-500 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-100">Oops! Something went wrong</h3>
                  <p className="text-slate-400">{error}</p>
                </motion.div>
              ) : query.trim() !== '' && results.length === 0 && !isLoading && debouncedQuery === query ? (
                <motion.div 
                  key="empty-results"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center justify-center py-20 text-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
                    <Search className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-100">No results found for "{query}"</h3>
                  <p className="text-slate-400">Try adjusting your search terms</p>
                </motion.div>
              ) : results.length > 0 ? (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-24"
                >
                  {results.map((song: { trackId: any; artworkUrl100: string; collectionName: any; trackName: any; previewUrl: string; artistName: any; }, i: number) => (
                    <motion.div
                      key={`${song.trackId}-${i}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: (i % 8) * 0.05 }}
                      className="group relative bg-white/5 border border-white/10 p-4 rounded-3xl backdrop-blur-sm hover:bg-white/10 transition-colors"
                    >
                      <div className="relative aspect-square mb-4 rounded-2xl overflow-hidden bg-white/5">
                        <img 
                          src={song.artworkUrl100.replace('100x100', '600x600')} 
                          alt={song.collectionName || song.trackName}
                          className="object-cover w-full h-full opacity-80 group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          onError={(e: { target: HTMLImageElement; }) => {
                            (e.target as HTMLImageElement).src = song.artworkUrl100;
                          }}
                        />
                        <div className={`absolute inset-0 transition-opacity duration-300 flex items-center justify-center pointer-events-none ${currentlyPlaying === song.previewUrl ? 'bg-black/60 opacity-100' : 'bg-black/40 opacity-0 group-hover:opacity-100'}`}>
                          <button 
                            onClick={() => togglePlay(song.previewUrl)}
                            className="w-12 h-12 bg-cyan-400 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.6)] pointer-events-auto hover:scale-110 transition-transform"
                          >
                            {currentlyPlaying === song.previewUrl ? (
                              <Pause className="w-6 h-6 text-black fill-current" />
                            ) : (
                              <Play className="w-6 h-6 text-black fill-current ml-1" />
                            )}
                          </button>
                        </div>
                        
                        {currentlyPlaying === song.previewUrl && (
                          <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/60 px-2 py-1 rounded-full backdrop-blur-md">
                            <Volume2 className="w-3 h-3 text-cyan-400" />
                            <div className="flex items-end gap-[2px] h-3">
                              <motion.div animate={{ height: ['4px', '12px', '4px'] }} transition={{ duration: 0.8, repeat: Infinity }} className="w-1 bg-cyan-400" />
                              <motion.div animate={{ height: ['8px', '4px', '10px'] }} transition={{ duration: 0.9, repeat: Infinity }} className="w-1 bg-cyan-400" />
                              <motion.div animate={{ height: ['6px', '12px', '6px'] }} transition={{ duration: 0.7, repeat: Infinity }} className="w-1 bg-cyan-400" />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col min-w-0">
                        <h3 className="font-bold truncate text-slate-100 group-hover:text-cyan-400 transition-colors">
                          {song.trackName}
                        </h3>
                        <p className="text-sm text-slate-400 truncate">
                          {song.artistName}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div 
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-32 text-center opacity-70"
                >
                  <div className="w-20 h-20 mb-4 bg-white/5 border border-white/10 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.15)] text-cyan-400">
                    <Music className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight text-slate-200">Start exploring</h3>
                  <p className="text-slate-400 mt-2">Search for millions of songs at your fingertips.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </>
  );
}
