import { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play, Volume2 } from 'lucide-react';
import { StoredVoiceRecord } from '../types/story';

interface AudioTrackPlayerProps {
  voice: StoredVoiceRecord;
  scopeLabel?: string;
  compact?: boolean;
  onEnded?: () => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function AudioTrackPlayer({
  voice,
  scopeLabel,
  compact = false,
  onEnded,
}: AudioTrackPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<0.85 | 1 | 1.15>(1);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setLoadError(false);
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [voice.url, playbackRate]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        el.playbackRate = playbackRate;
        await el.play();
        setIsPlaying(true);
      } catch {
        setLoadError(true);
      }
    }
  };

  const handleSeek = (nextTime: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  return (
    <div
      className={`rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] dark:border-[#2A343D] dark:bg-[#11161B] ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <audio
        ref={audioRef}
        src={voice.url}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          setIsPlaying(false);
          onEnded?.();
        }}
        onError={() => setLoadError(true)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? `Pause ${voice.label}` : `Play ${voice.label}`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1B5E43] text-white transition-colors hover:bg-[#144834] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43] dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0">
            <p className="font-ui truncate text-sm font-medium text-[#1F2421] dark:text-[#F2EFE9]">
              {voice.label}
            </p>
            <p className="font-ui truncate text-xs text-[#5C635E] dark:text-[#A7B0B7]">
              {voice.narratorName}
              {scopeLabel ? ` · ${scopeLabel}` : ''}
              {' · '}
              {voice.source === 'uploaded' ? 'Uploaded Audio' : 'Studio Voice'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="sr-only" htmlFor={`rate-${voice.id}`}>
            Playback speed
          </label>
          <select
            id={`rate-${voice.id}`}
            value={playbackRate}
            onChange={(e) =>
              setPlaybackRate(Number(e.target.value) as 0.85 | 1 | 1.15)
            }
            className="min-h-[36px] rounded-lg border border-[#E2DDD3] bg-white px-2.5 py-1 text-xs font-medium text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
          >
            <option value={0.85}>0.85× Bedtime</option>
            <option value={1}>1.0× Normal</option>
            <option value={1.15}>1.15× Brisk</option>
          </select>

          <a
            href={voice.url}
            download={voice.fileName}
            title="Download voice audio file"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9] dark:hover:bg-[#1D2730]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download</span>
          </a>
        </div>
      </div>

      {/* Scrub Timeline */}
      <div className="mt-3 flex items-center gap-3">
        <Volume2
          className="h-3.5 w-3.5 shrink-0 text-[#5C635E] dark:text-[#A7B0B7]"
          aria-hidden="true"
        />
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 100}
          step={0.1}
          value={Math.min(currentTime, duration || 100)}
          disabled={duration <= 0}
          onChange={(e) => handleSeek(Number(e.target.value))}
          aria-label="Audio playback progress"
          className="h-1.5 flex-1 cursor-pointer accent-[#1B5E43] dark:accent-[#4CA882]"
        />
        <span className="font-ui text-xs tabular-nums text-[#5C635E] dark:text-[#A7B0B7]">
          {formatSeconds(currentTime)} / {formatSeconds(duration)}
        </span>
      </div>

      {loadError && (
        <p className="font-ui mt-2 text-xs text-[#9A3412] dark:text-[#F59E0B]">
          Unable to play this audio file in the current browser format. Try uploading a `.wav` or `.mp3` file.
        </p>
      )}
    </div>
  );
}
