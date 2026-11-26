// UNIMA Madagascar AMS
// Interactive Video Player Modal for Master Application Feature Walkthrough

import React, { useState, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  RotateCcw, 
  Film, 
  X, 
  CheckCircle2, 
  Clock, 
  Sparkles,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Layers,
  Building2,
  Fish,
  ClipboardList,
  Droplets,
  Calculator,
  FlaskConical,
  GitFork,
  Ship,
  Tv
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoVideoModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentChapter, setCurrentChapter] = useState<number>(0);

  if (!isOpen) return null;

  const chapters = [
    { time: 0, title: 'Continuous Value Stream & Lifecycle', icon: Layers },
    { time: 27, title: 'Facility Overview & Tank BM_1.2 Drawer', icon: Building2 },
    { time: 54, title: 'Genitor Registry & Welfare Modal', icon: Fish },
    { time: 80, title: 'Field Job Cards & Shift Operations', icon: ClipboardList },
    { time: 103, title: 'Larval Rearing Matrix & Baseline Lock', icon: Droplets },
    { time: 128, title: 'Live Feed: Algae, Artemia & BOM Mixer', icon: Calculator },
    { time: 146, title: 'Microbiology Lab & TCBS Agar Ratio', icon: FlaskConical },
    { time: 171, title: 'Maritime Dispatch 10h SLA & Control Tower', icon: Ship }
  ];

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  };

  const seekTo = (seconds: number, idx: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = seconds;
    setCurrentChapter(idx);
    if (!isPlaying) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col p-4 sm:p-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <span className="p-2 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30">
            <Film className="w-5 h-5" />
          </span>
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-teal-400">
              <span>UNIMA AMS Live Interactive Recording</span>
              <span>•</span>
              <span>Actual UI Clicks, Drawers &amp; Process Flows</span>
            </div>
            <h2 className="text-lg font-black text-white">
              End-to-End Operational Lifecycle &amp; Biological Craft
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 py-4 overflow-hidden">
        {/* Left Video Player */}
        <div className="flex-1 bg-black rounded-2xl border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden group shadow-2xl">
          <video
            ref={videoRef}
            src="/demo/UNIMA_AMS_Storytelling_Master_Documentary.mp4"
            className="w-full h-full object-contain"
            controls
            autoPlay
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            Your browser does not support HTML5 video.
          </video>
        </div>

        {/* Right Chapter Selector */}
        <div className="w-full lg:w-84 bg-[#090f19] rounded-2xl border border-slate-800 p-4 flex flex-col shrink-0 overflow-hidden">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-black uppercase text-teal-300 font-mono tracking-wider flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Live Clicked Workflows</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">8 Chapters</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 mt-2 pr-1">
            {chapters.map((ch, idx) => {
              const Icon = ch.icon;
              return (
                <button
                  key={idx}
                  onClick={() => seekTo(ch.time, idx)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-center justify-between ${
                    currentChapter === idx
                      ? 'bg-teal-950/80 border-teal-500 text-teal-200 font-bold'
                      : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Icon className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span className="truncate">{ch.title}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0 ml-1">
                    {Math.floor(ch.time / 60)}:{String(ch.time % 60).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800 text-center">
            <a
              href="/demo/UNIMA_AMS_Storytelling_Master_Documentary.mp4"
              download="UNIMA_AMS_Live_Action_Walkthrough.mp4"
              className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Download MP4 Video</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
