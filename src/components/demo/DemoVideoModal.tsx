// UNIMA Madagascar AMS (Delivered by 6SEN AI)
// Interactive On-Screen Video Player Modal for Master Walkthrough & Individual Module Videos

import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  RotateCcw,
  Film,
  X,
  BookOpen,
  SkipBack,
  SkipForward,
  Layers,
  Building2,
  Fish,
  ClipboardList,
  Droplets,
  Calculator,
  FlaskConical,
  Ship,
  Download,
  ListVideo
} from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface VideoChapter {
  time: number;
  durationSec: number;
  title: string;
  titleFr: string;
  description: string;
  src: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MASTER_VIDEO_SRC = '/demo/UNIMA_AMS_Storytelling_Master_Documentary.mp4';

const CHAPTERS: VideoChapter[] = [
  {
    time: 0,
    durationSec: 27,
    title: 'Continuous Value Stream & Lifecycle',
    titleFr: 'Chaîne de Valeur & Cycle Continu',
    description: '8-stage integrated hatchery production chain from broodstock to sea dispatch.',
    src: '/demo/acts/act_01_journey_synced.mp4',
    icon: Layers
  },
  {
    time: 27,
    durationSec: 27,
    title: 'Facility Overview & Tank BM_1.2 Drawer',
    titleFr: 'Vue Site & Détails Bac BM_1.2',
    description: 'Real-time telemetry across 16 tanks, DO alerts, and interactive tank inspection.',
    src: '/demo/acts/act_02_facility_synced.mp4',
    icon: Building2
  },
  {
    time: 54,
    durationSec: 26,
    title: 'Genitor Registry & Welfare Modal',
    titleFr: 'Registre Génitrices & Bien-être',
    description: 'Eyestalk silicone ring tagging, clinical welfare scores, and Stage 4 selection.',
    src: '/demo/acts/act_03_broodstock_synced.mp4',
    icon: Fish
  },
  {
    time: 80,
    durationSec: 23,
    title: 'Field Job Cards & Shift Operations',
    titleFr: 'Fiches Terrain & Opérations de Quart',
    description: 'Shared rugged tablet workflow, offline queue sync, and rapid water quality entry.',
    src: '/demo/acts/act_04_jobs_synced.mp4',
    icon: ClipboardList
  },
  {
    time: 103,
    durationSec: 25,
    title: 'Larval Rearing Matrix & Baseline Lock',
    titleFr: 'Matrice Larvaire & Verrou Survie',
    description: 'AM/M/F health scores, immutable D0 survival baseline, and nursery groupments.',
    src: '/demo/acts/act_05_larval_synced.mp4',
    icon: Droplets
  },
  {
    time: 128,
    durationSec: 18,
    title: 'Live Feed: Algae, Artemia & BOM Mixer',
    titleFr: 'Aliments Vivants : Algues, Artémias & BOM',
    description: 'Chaetoceros dosing, Sep-Art cyst harvest efficiency, and FIFO ration calculation.',
    src: '/demo/acts/act_06_calculators_synced.mp4',
    icon: Calculator
  },
  {
    time: 146,
    durationSec: 25,
    title: 'Microbiology Lab & TCBS Agar Ratio',
    titleFr: 'Labo Microbiologie & Ratio TCBS',
    description: 'Vibrio Y/G colony QC certification and multi-generation batch lineage tree.',
    src: '/demo/acts/act_07_lab_lineage_synced.mp4',
    icon: FlaskConical
  },
  {
    time: 171,
    durationSec: 27,
    title: 'Maritime Dispatch 10h SLA & Control Tower',
    titleFr: 'Expédition Maritime 10h SLA & Tour de Contrôle',
    description: 'Cold-chain boat dispatch chronometer, 4K TV wallboard, and 6SEN AI assistant.',
    src: '/demo/acts/act_08_dispatch_control_synced.mp4',
    icon: Ship
  }
];

export const DemoVideoModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playMode, setPlayMode] = useState<'MASTER' | 'CLIPS'>('MASTER');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentChapter, setCurrentChapter] = useState<number>(0);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [durationSec, setDurationSec] = useState<number>(199);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      return;
    }
    setLoadError(null);
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [isOpen, playMode, currentChapter, playbackRate]);

  if (!isOpen) return null;

  const activeChapterObj = CHAPTERS[currentChapter] || CHAPTERS[0];
  const activeVideoSrc = playMode === 'MASTER' ? MASTER_VIDEO_SRC : activeChapterObj.src;

  const formatTimer = (sec: number) => {
    const safe = Math.max(0, Math.floor(sec));
    const mins = Math.floor(safe / 60);
    const rem = safe % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(next);
    if (videoRef.current) {
      videoRef.current.playbackRate = next;
    }
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => {});
    }
  };

  const selectChapter = (idx: number) => {
    setLoadError(null);
    setCurrentChapter(idx);
    const video = videoRef.current;
    if (!video) return;

    if (playMode === 'MASTER') {
      video.currentTime = CHAPTERS[idx].time;
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      // Wait one tick for new src to mount/load in CLIPS mode
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {});
        }
      }, 60);
    }
  };

  const handlePrev = () => {
    const prevIdx = Math.max(0, currentChapter - 1);
    selectChapter(prevIdx);
  };

  const handleNext = () => {
    const nextIdx = Math.min(CHAPTERS.length - 1, currentChapter + 1);
    selectChapter(nextIdx);
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTimeSec(video.currentTime);
    if (playMode === 'MASTER') {
      let activeIdx = 0;
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (video.currentTime >= CHAPTERS[i].time) {
          activeIdx = i;
        }
      }
      if (activeIdx !== currentChapter) {
        setCurrentChapter(activeIdx);
      }
    }
  };

  const handleVideoEnded = () => {
    if (playMode === 'CLIPS' && currentChapter < CHAPTERS.length - 1) {
      selectChapter(currentChapter + 1);
    } else {
      setIsPlaying(false);
    }
  };

  const switchMode = (mode: 'MASTER' | 'CLIPS') => {
    setLoadError(null);
    setPlayMode(mode);
    setIsPlaying(false);
    setCurrentTimeSec(0);
    setTimeout(() => {
      if (videoRef.current) {
        if (mode === 'MASTER') {
          videoRef.current.currentTime = CHAPTERS[currentChapter]?.time || 0;
        } else {
          videoRef.current.currentTime = 0;
        }
        videoRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    }, 80);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col p-3 sm:p-5 overflow-hidden animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800 shrink-0">
        <div className="flex items-center space-x-3 min-w-0">
          <span className="p-2 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 shrink-0">
            <Film className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center space-x-2 text-[11px] font-mono text-teal-400">
              <span className="truncate">UNIMA AMS • 6SEN AI Video Player</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">Live UI Walkthroughs</span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white truncate">
              {language === 'en'
                ? 'End-to-End Operational Lifecycle & Module Videos'
                : 'Cycle Opérationnel Complet & Vidéos des Modules'}
            </h2>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
          {/* Master vs Module Clips Switcher */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-700 text-xs font-bold">
            <button
              onClick={() => switchMode('MASTER')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 ${
                playMode === 'MASTER'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Full Tour (3:19)' : 'Visite Complète (3:19)'}</span>
            </button>
            <button
              onClick={() => switchMode('CLIPS')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 ${
                playMode === 'CLIPS'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ListVideo className="w-3.5 h-3.5" />
              <span>{language === 'en' ? '8 Module Videos' : '8 Vidéos Modules'}</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
            title="Close video player"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Responsive Stage: Grid guarantees video stage is always prominent */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 pt-4">
        {/* Left: On-Screen HTML5 Video Player + Custom Control Strip */}
        <div className="flex flex-col min-h-[280px] bg-black rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="relative flex-1 min-h-[240px] bg-black flex items-center justify-center overflow-hidden">
            <video
              key={activeVideoSrc}
              ref={videoRef}
              src={activeVideoSrc}
              className="w-full h-full max-h-[55vh] lg:max-h-[calc(100vh-210px)] object-contain"
              controls
              playsInline
              preload="metadata"
              muted={isMuted}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setDurationSec(videoRef.current.duration || 0);
                  videoRef.current.playbackRate = playbackRate;
                }
              }}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={handleVideoEnded}
              onError={() =>
                setLoadError('Unable to stream video directly. Check network or try downloading the MP4.')
              }
            >
              Your browser does not support HTML5 video playback.
            </video>

            {loadError && (
              <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <p className="text-sm text-rose-300 font-semibold">{loadError}</p>
                <button
                  onClick={() => {
                    setLoadError(null);
                    videoRef.current?.load();
                  }}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center space-x-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry Video</span>
                </button>
              </div>
            )}
          </div>

          {/* Interactive Transport & Chapter Status Bar */}
          <div className="bg-[#0b1320] border-t border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center space-x-2 min-w-0">
              <button
                onClick={togglePlay}
                className="p-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white transition-colors shrink-0"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={handlePrev}
                disabled={currentChapter === 0}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition-colors shrink-0"
                title="Previous workflow"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentChapter === CHAPTERS.length - 1}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition-colors shrink-0"
                title="Next workflow"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <div className="pl-2 min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {currentChapter + 1}. {language === 'en' ? activeChapterObj.title : activeChapterObj.titleFr}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {activeChapterObj.description}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <span className="text-xs font-mono text-teal-300 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800">
                {formatTimer(currentTimeSec)} / {formatTimer(durationSec)}
              </span>
              <button
                onClick={cycleSpeed}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono font-bold text-slate-200 transition-colors"
                title="Playback speed"
              >
                {playbackRate}x
              </button>
              <button
                onClick={toggleMute}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={handleFullscreen}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                title="Fullscreen video"
              >
                <Maximize className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Video Playlist / Chapter Selector */}
        <div className="bg-[#090f19] rounded-2xl border border-slate-800 p-4 flex flex-col min-h-0 max-h-[34vh] lg:max-h-full overflow-hidden">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-800 shrink-0">
            <span className="text-xs font-black uppercase text-teal-300 font-mono tracking-wider flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{playMode === 'MASTER' ? 'Live Clicked Chapters' : 'Module Video Playlist'}</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">{CHAPTERS.length} Videos</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 mt-2.5 pr-1">
            {CHAPTERS.map((ch, idx) => {
              const Icon = ch.icon;
              const isSelected = currentChapter === idx;
              return (
                <button
                  key={idx}
                  onClick={() => selectChapter(idx)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-teal-950/80 border-teal-500 text-teal-100 font-bold shadow-sm'
                      : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className={`p-1.5 rounded-lg shrink-0 ${isSelected ? 'bg-teal-500/20 text-teal-300' : 'bg-slate-800 text-slate-400'}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate">
                        {idx + 1}. {language === 'en' ? ch.title : ch.titleFr}
                      </span>
                      <span className="block text-[10px] text-slate-500 truncate font-normal">
                        {playMode === 'MASTER'
                          ? `Starts at ${formatTimer(ch.time)}`
                          : `Clip duration ${formatTimer(ch.durationSec)}`}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-teal-400 shrink-0">
                    {playMode === 'MASTER' ? formatTimer(ch.time) : formatTimer(ch.durationSec)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800 shrink-0 space-y-2">
            <a
              href={activeVideoSrc}
              download={
                playMode === 'MASTER'
                  ? 'UNIMA_AMS_Full_Walkthrough.mp4'
                  : `UNIMA_AMS_Module_${currentChapter + 1}.mp4`
              }
              className="w-full py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {playMode === 'MASTER' ? 'Download Full MP4 (9.5 MB)' : `Download Module ${currentChapter + 1} MP4`}
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
