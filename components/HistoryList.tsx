
import React from 'react';
import { GeneratedClip } from '../types';
import { VOICES } from '../constants';

interface HistoryListProps {
  clips: GeneratedClip[];
  onPlay: (clip: GeneratedClip) => void;
  onClear: () => void;
  onDelete?: (id: string) => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ clips, onPlay, onClear, onDelete }) => {
  if (clips.length === 0) {
    return (
      <div className="mt-12 glass p-12 rounded-[2.5rem] border border-white/5 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-gray-900/50 flex items-center justify-center mb-6 border border-white/5 shadow-inner">
          <svg className="w-10 h-10 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h4 className="text-gray-400 font-bold uppercase tracking-[0.2em] text-sm">Library Empty</h4>
        <p className="text-xs text-gray-600 mt-2 max-w-[200px] leading-relaxed">Your professional speech generations will appear here for playback and download.</p>
      </div>
    );
  }

  const handleDownload = (e: React.MouseEvent, clip: GeneratedClip) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = clip.audioUrl;
    link.download = `AbTah_${clip.id}.${clip.format.toLowerCase()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mt-16 space-y-8 pb-20">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
            <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-2xl font-outfit font-bold text-white leading-tight">Vocal Library</h3>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Session History • {clips.length} Clips</p>
          </div>
        </div>
        <button 
          onClick={onClear}
          className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all border border-white/5 hover:border-red-500/20"
        >
          Wipe Cache
        </button>
      </div>
      
      <div className="grid gap-4">
        {clips.map((clip) => {
          const voice = VOICES.find(v => v.id === clip.voiceId);
          return (
            <div 
              key={clip.id} 
              className="glass group p-6 rounded-[2rem] flex items-center justify-between hover:border-indigo-500/30 hover:bg-white/[0.02] transition-all cursor-pointer relative overflow-hidden"
              onClick={() => onPlay(clip)}
            >
              <div className="flex-1 min-w-0 pr-8 relative z-10">
                <p className="text-gray-200 text-lg font-light leading-relaxed mb-3 line-clamp-1 italic">
                  "{clip.text}"
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${voice?.language === 'Amharic' ? 'bg-amber-500' : 'bg-indigo-500'}`}></span>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{voice?.name}</span>
                  </div>
                  <span className="text-gray-800 text-xs">|</span>
                  <span className="text-[10px] font-bold text-gray-600 uppercase tracking-tighter">
                    {new Date(clip.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className="text-[10px] font-black bg-white/5 px-2 py-0.5 rounded text-indigo-400 border border-white/5">
                    {clip.format}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 relative z-10">
                <button 
                  onClick={(e) => handleDownload(e, clip)}
                  className="w-12 h-12 bg-white/5 text-gray-400 rounded-2xl flex items-center justify-center hover:bg-white/10 hover:text-white transition-all border border-white/5"
                  title="Download Clip"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                <button 
                  className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center hover:bg-indigo-500 hover:text-white transition-all shadow-xl group-hover:scale-110 border border-indigo-500/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlay(clip);
                  }}
                >
                  <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </button>
              </div>
              
              {/* Subtle background glow on hover */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full translate-x-16 -translate-y-16 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HistoryList;
