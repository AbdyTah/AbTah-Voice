
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { VOICES, ACTOR_STYLES } from './constants';
import { GeneratedClip, GenerationSettings, VoiceGender, ExportFormat, VoiceLanguage } from './types';
import { generateTTS, previewVoice } from './services/geminiService';
import Visualizer from './components/Visualizer';
import HistoryList from './components/HistoryList';

const App: React.FC = () => {
  const [settings, setSettings] = useState<GenerationSettings>({
    text: '',
    voiceId: VOICES[0].id,
    style: 'Neutral',
    format: 'WAV',
    speed: 1.0,
    pitch: 1.0
  });
  
  const [activeGender, setActiveGender] = useState<VoiceGender | 'All'>('All');
  const [activeLanguage, setActiveLanguage] = useState<VoiceLanguage>('Global');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedClip[]>([]);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const historyRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('abtah_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        // Blob URLs are not persistent across reloads, so we filter them out or handle them
        // For this demo, we'll keep the metadata but warn the user or just clear if they are invalid
        setHistory(parsed);
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Persist history to localStorage
  useEffect(() => {
    localStorage.setItem('abtah_history', JSON.stringify(history));
  }, [history]);

  const filteredVoices = useMemo(() => {
    return VOICES.filter(v => 
      v.language === activeLanguage && 
      (activeGender === 'All' || v.gender === activeGender)
    );
  }, [activeGender, activeLanguage]);

  useEffect(() => {
    if (filteredVoices.length > 0 && !filteredVoices.some(v => v.id === settings.voiceId)) {
      setSettings(prev => ({ ...prev, voiceId: filteredVoices[0].id }));
    }
  }, [filteredVoices, settings.voiceId]);

  const handleGenerate = async () => {
    if (!settings.text.trim() || isGenerating) return;
    
    setIsGenerating(true);
    try {
      const audioUrl = await generateTTS(
        settings.text, 
        settings.voiceId,
        settings.style,
        settings.format,
        settings.speed,
        settings.pitch
      );
      
      const newClip: GeneratedClip = {
        id: Math.random().toString(36).substr(2, 9),
        text: settings.text.substring(0, 100) + (settings.text.length > 100 ? '...' : ''),
        voiceId: settings.voiceId,
        audioUrl,
        timestamp: Date.now(),
        format: settings.format
      };
      
      setHistory(prev => [newClip, ...prev].slice(0, 20));
      setCurrentAudio(audioUrl);
      
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().catch(e => console.error("Playback error:", e));
          setIsPlaying(true);
        }
      }, 100);
    } catch (err) {
      console.error(err);
      alert("Synthesis failed. Try shortening the text or using a different voice.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSoundCheck = async (e: React.MouseEvent, voiceId: string) => {
    e.stopPropagation();
    if (previewingId) return;

    setPreviewingId(voiceId);
    try {
      const audioUrl = await previewVoice(voiceId);
      setCurrentAudio(audioUrl);
      
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().catch(e => console.error("Playback error:", e));
          setIsPlaying(true);
        }
      }, 100);
    } catch (err) {
      console.error("Preview failed", err);
    } finally {
      setPreviewingId(null);
    }
  };

  const handlePlayClip = (clip: GeneratedClip) => {
    setCurrentAudio(clip.audioUrl);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch(() => {
          alert("Audio link has expired (Session-based). Please re-generate if needed.");
          setIsPlaying(false);
        });
        setIsPlaying(true);
      }
    }, 100);
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear your generation history?")) {
      setHistory([]);
      localStorage.removeItem('abtah_history');
    }
  };

  const scrollToHistory = () => {
    historyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center bg-[#0a0c10] scroll-smooth">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-900 blur-[150px] rounded-full animate-pulse-slow"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900 blur-[150px] rounded-full animate-pulse-slow" style={{ animationDelay: '3s' }}></div>
      </div>

      <header className="w-full max-w-7xl px-8 py-6 flex items-center justify-between relative z-20">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-xl shadow-indigo-500/10">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 1v22M17 5v14M7 5v14M22 9v6M2 9v6" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-outfit font-bold leading-none tracking-tight text-white">AbTah</h1>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-indigo-400">Ultra-Speed Synthesis Engine</span>
          </div>
        </div>
        
        <div className="hidden lg:flex items-center bg-gray-900/50 backdrop-blur-md px-1.5 py-1.5 rounded-full border border-white/5 shadow-inner">
          <button className="px-6 py-2 text-sm font-semibold text-white bg-white/5 rounded-full">Speech Synthesis</button>
          <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="px-6 py-2 text-sm font-semibold text-gray-400 hover:text-white transition-all">Voice Lab</button>
          <button onClick={scrollToHistory} className="px-6 py-2 text-sm font-semibold text-gray-400 hover:text-white transition-all">History</button>
        </div>

        <div className="flex items-center gap-3">
           <div className="flex items-center bg-gray-800/40 rounded-full px-4 py-2 border border-white/5">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2"></div>
             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Engine ONLINE</span>
           </div>
        </div>
      </header>

      <main className="w-full max-w-7xl px-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10 flex-1">
        
        <div className="lg:col-span-7 space-y-6">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[2rem] blur opacity-75 group-focus-within:opacity-100 transition duration-1000"></div>
            <div className="relative glass rounded-[1.8rem] overflow-hidden shadow-2xl">
              <textarea 
                className="w-full h-80 bg-transparent text-gray-100 p-8 focus:outline-none resize-none custom-scrollbar placeholder:text-gray-600 text-xl leading-relaxed font-light"
                placeholder={activeLanguage === 'Amharic' ? "እዚህ ጋር የሚለወጠውን የአማርኛ ጽሁፍ ያስገቡ..." : "Type your text here for ultra-fast generation..."}
                value={settings.text}
                onChange={(e) => setSettings({ ...settings, text: e.target.value })}
                maxLength={5000}
              />
              <div className="bg-gray-900/60 px-8 py-5 flex items-center justify-between border-t border-white/5">
                <div className="flex items-center gap-4">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">{settings.text.length} / 5,000</span>
                </div>
                <div className="flex items-center gap-4">
                  <select 
                    value={settings.format}
                    onChange={(e) => setSettings({ ...settings, format: e.target.value as ExportFormat })}
                    className="bg-gray-800 text-[10px] font-bold text-gray-400 px-3 py-1.5 rounded-lg border border-white/5 focus:outline-none"
                  >
                    <option value="WAV">WAV</option>
                    <option value="MP3">MP3</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-6 rounded-2xl border border-white/5">
              <label className="block text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] mb-4">Actor Emotion</label>
              <div className="grid grid-cols-3 gap-2 overflow-y-auto max-h-[160px] pr-2 custom-scrollbar">
                {ACTOR_STYLES.map(style => (
                  <button
                    key={style.value}
                    onClick={() => setSettings({ ...settings, style: style.value })}
                    className={`px-2 py-2.5 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all border ${
                      settings.style === style.value 
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' 
                      : 'bg-gray-800/40 border-white/5 text-gray-500 hover:text-gray-200'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col">
              <label className="block text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] mb-4">Prosody Controls</label>
              <div className="space-y-6 flex-1 flex flex-col justify-center">
                <div>
                  <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">
                    <span>Speed ({settings.speed}x)</span>
                  </div>
                  <input 
                    type="range" min="0.5" max="2.0" step="0.1" 
                    value={settings.speed} 
                    onChange={(e) => setSettings({ ...settings, speed: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">
                    <span>Pitch ({settings.pitch > 1.0 ? 'High' : settings.pitch < 1.0 ? 'Low' : 'Norm'})</span>
                  </div>
                  <input 
                    type="range" min="0.5" max="1.5" step="0.1" 
                    value={settings.pitch} 
                    onChange={(e) => setSettings({ ...settings, pitch: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="glass p-6 rounded-2xl border border-white/5">
             <div className="flex items-center justify-between mb-4">
                <label className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em]">Signal Monitor</label>
                <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-700'}`}></div>
                   <span className="text-[10px] font-bold text-gray-400">{isPlaying ? 'LIVE' : 'STANDBY'}</span>
                </div>
             </div>
             <Visualizer audioUrl={currentAudio} isPlaying={isPlaying} />
             <div className="mt-4 flex items-center gap-4">
                <button 
                  disabled={!currentAudio}
                  onClick={() => {
                    if (audioRef.current) {
                      if (isPlaying) audioRef.current.pause();
                      else audioRef.current.play();
                      setIsPlaying(!isPlaying);
                    }
                  }}
                  className={`p-3 rounded-full transition-all ${
                    !currentAudio ? 'bg-gray-800 text-gray-700' : 'bg-white text-black hover:scale-105 active:scale-95 shadow-xl'
                  }`}
                >
                  {isPlaying ? (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                  ) : (
                    <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  )}
                </button>
                <div className="flex-1 bg-gray-800/50 rounded-full h-10 px-4 flex items-center">
                  <span className="text-[10px] font-bold text-indigo-400 truncate">
                    {currentAudio ? 'Buffer Ready' : 'System Standby'}
                  </span>
                </div>
             </div>
          </div>

          <div ref={historyRef}>
            <HistoryList clips={history} onPlay={handlePlayClip} onClear={handleClearHistory} />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="flex flex-col h-full">
            <div className="space-y-4 mb-4 px-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em]">Regional Profile</label>
                <div className="flex bg-gray-900/50 p-1 rounded-lg border border-white/5">
                  {(['Global', 'Amharic'] as VoiceLanguage[]).map(lang => (
                    <button 
                      key={lang}
                      onClick={() => setActiveLanguage(lang)}
                      className={`px-4 py-1.5 text-[10px] font-bold rounded-md transition-all ${
                        activeLanguage === lang ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {lang === 'Amharic' ? 'አማርኛ' : lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em]">Vocal Range</label>
                <div className="flex bg-gray-900/50 p-1 rounded-lg border border-white/5">
                  {['All', 'Boy', 'Girl'].map(g => (
                    <button 
                      key={g}
                      onClick={() => setActiveGender(g as any)}
                      className={`px-3 py-1.5 text-[10px] font-bold rounded-md transition-all ${
                        activeGender === g ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
              {filteredVoices.map(voice => (
                <div
                  key={voice.id}
                  onClick={() => setSettings({ ...settings, voiceId: voice.id })}
                  className={`w-full group cursor-pointer p-5 rounded-[1.5rem] border transition-all relative overflow-hidden flex flex-col gap-4 ${
                    settings.voiceId === voice.id 
                    ? 'bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border-indigo-500/50 shadow-2xl' 
                    : 'glass border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg ${
                      settings.voiceId === voice.id ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-400'
                    }`}>
                      {voice.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-bold text-white tracking-tight">{voice.name}</h5>
                      <p className="text-xs text-gray-500 leading-tight line-clamp-2">{voice.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-1 relative z-10">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                      {voice.gender === 'Boy' ? 'MALE' : 'FEMALE'} PRO
                    </span>
                    <button
                      onClick={(e) => handleSoundCheck(e, voice.id)}
                      disabled={previewingId !== null}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${
                        settings.voiceId === voice.id ? 'bg-indigo-500 text-white' : 'bg-white/5 text-gray-400 hover:text-white'
                      }`}
                    >
                      {previewingId === voice.id ? '...' : 'PREVIEW'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !settings.text.trim()}
                className={`w-full group relative py-6 rounded-3xl font-outfit font-black text-xl tracking-widest transition-all overflow-hidden ${
                  isGenerating || !settings.text.trim()
                  ? 'bg-gray-800 text-gray-600 cursor-not-allowed' 
                  : 'bg-white text-black hover:scale-[1.02] active:scale-95 shadow-xl'
                }`}
              >
                <span className="relative z-10 flex items-center justify-center gap-4">
                  {isGenerating ? 'PROCESSING IN TURBO...' : 'SYNTHESIZE SPEECH'}
                </span>
              </button>
              <p className="text-center mt-4 text-[10px] font-bold text-gray-600 uppercase tracking-widest">Powered by AbTah Neural v2.5</p>
            </div>
          </div>
        </div>
      </main>

      {currentAudio && (
        <audio 
          ref={audioRef} 
          src={currentAudio} 
          onEnded={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="hidden" 
        />
      )}
    </div>
  );
};

export default App;
