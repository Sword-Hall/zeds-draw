import { useEffect, useRef, useState } from 'react';
import { CloudRain, Leaf, Music, SlidersHorizontal, Volume2, VolumeX, Wind } from 'lucide-react';
import { AppLocale } from '@/types/story';
import { BambooLayerKey, BambooSoundLayers } from '@/hooks/useAmbientSound';

interface BambooSoundMixerProps {
  locale?: AppLocale;
  isOn: boolean;
  onToggle: () => void;
  layers: BambooSoundLayers;
  onChangeLayer: (layer: BambooLayerKey, value: number) => void;
  onApplyPreset: (preset: BambooSoundLayers) => void;
  variant?: 'compact' | 'toolbar';
  align?: 'left' | 'right';
}

export function BambooSoundMixer({
  locale = 'en',
  isOn,
  onToggle,
  layers,
  onChangeLayer,
  onApplyPreset,
  variant = 'compact',
  align = 'right',
}: BambooSoundMixerProps) {
  const isBn = locale === 'bn';
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prevValuesRef = useRef<BambooSoundLayers>({
    wind: Math.max(0.55, layers.wind || 0.7),
    rain: Math.max(0.45, layers.rain || 0.45),
    flute: Math.max(0.35, layers.flute || 0.35),
  });

  useEffect(() => {
    if (layers.wind > 0.02) prevValuesRef.current.wind = layers.wind;
    if (layers.rain > 0.02) prevValuesRef.current.rain = layers.rain;
    if (layers.flute > 0.02) prevValuesRef.current.flute = layers.flute;
  }, [layers]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  const handleToggleSingleLayer = (key: BambooLayerKey) => {
    if (layers[key] > 0.01) {
      onChangeLayer(key, 0);
    } else {
      onChangeLayer(key, prevValuesRef.current[key] || 0.5);
    }
  };

  const layerRows: Array<{
    key: BambooLayerKey;
    labelEn: string;
    labelBn: string;
    icon: typeof Wind;
  }> = [
    {
      key: 'wind',
      labelEn: 'Wind through leaves',
      labelBn: 'বাঁশপাতার বাতাস',
      icon: Wind,
    },
    {
      key: 'rain',
      labelEn: 'Rain on bamboo leaves',
      labelBn: 'পাতার ওপর বৃষ্টি',
      icon: CloudRain,
    },
    {
      key: 'flute',
      labelEn: 'Distant bamboo flute',
      labelBn: 'দূরের বাঁশির সুর',
      icon: Music,
    },
  ];

  const presets: Array<{
    id: string;
    labelEn: string;
    labelBn: string;
    values: BambooSoundLayers;
  }> = [
    {
      id: 'breeze',
      labelEn: 'Pure Wind',
      labelBn: 'মৃদু বাতাস',
      values: { wind: 0.78, rain: 0, flute: 0 },
    },
    {
      id: 'monsoon',
      labelEn: 'Bamboo Rain',
      labelBn: 'বর্ষার পাতা',
      values: { wind: 0.52, rain: 0.78, flute: 0.18 },
    },
    {
      id: 'flute',
      labelEn: 'Flute & Mist',
      labelBn: 'বাঁশি ও কুয়াশা',
      values: { wind: 0.48, rain: 0.35, flute: 0.65 },
    },
  ];

  const isCompact = variant === 'compact';

  return (
    <div ref={containerRef} className="relative inline-flex items-stretch">
      <div
        className={`inline-flex items-stretch overflow-hidden rounded-lg border transition-colors ${
          isCompact ? 'h-7 rounded-md' : 'min-h-[40px]'
        } ${
          isOn
            ? 'border-[#244B37] bg-[#244B37]/10 text-[#244B37] dark:border-[#879A78] dark:bg-[#879A78]/20 dark:text-[#F0E5C9]'
            : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#3B3328] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]'
        }`}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={isOn}
          title={isBn ? 'বাঁশবনের আবহ শব্দ চালু/বন্ধ করুন' : 'Toggle bamboo ambient soundscape'}
          className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap transition-colors hover:bg-[#F1ECE1]/70 dark:hover:bg-[#1E2620]/70 ${
            isCompact ? 'px-2 text-[11px]' : 'px-3 py-2 text-xs'
          }`}
        >
          <Leaf className={isCompact ? 'h-3 w-3 text-[#516446] dark:text-[#879A78]' : 'h-3.5 w-3.5 text-[#516446] dark:text-[#879A78]'} aria-hidden="true" />
          <span className={isCompact ? 'hidden sm:inline' : ''}>
            {isBn
              ? isOn
                ? 'বাঁশবনের শব্দ চালু'
                : 'বাঁশবনের শব্দ'
              : isOn
              ? 'Bamboo Audio On'
              : 'Bamboo Audio'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isBn ? 'শব্দের স্তর নিয়ন্ত্রণ করুন' : 'Adjust ambient bamboo sound layers'}
          title={isBn ? 'বাতাস, বৃষ্টি ও বাঁশির মাত্রা' : 'Mix wind, rain & flute layers'}
          className={`inline-flex items-center justify-center border-l transition-colors hover:bg-[#F1ECE1]/80 dark:hover:bg-[#1E2620]/80 ${
            isCompact ? 'px-1.5' : 'px-2.5'
          } ${
            isOn
              ? 'border-[#244B37]/30 dark:border-[#879A78]/40'
              : 'border-[#D4C3A3] dark:border-[#334137]'
          } ${
            isOpen ? 'bg-[#F1ECE1] dark:bg-[#1E2620]' : ''
          }`}
        >
          <SlidersHorizontal className={isCompact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label={isBn ? 'বাঁশবনের শব্দ মিক্সার' : 'Bamboo soundscape mixer'}
          className={`absolute top-full z-50 mt-2 w-[304px] rounded-xl border border-[#D4C3A3] bg-[#FCFBF7] p-4 shadow-xl sm:w-[324px] dark:border-[#334137] dark:bg-[#1E2620] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#D4C3A3]/75 pb-3 dark:border-[#334137]">
            <div>
              <p className="font-ui text-xs font-semibold text-[#244B37] dark:text-[#F0E5C9]">
                {isBn ? 'বাঁশবনের শব্দমঞ্চ' : 'Bamboo Soundscape'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#736553] dark:text-[#B8AC96]">
                {isBn
                  ? 'বাতাস, বৃষ্টি ও বাঁশির মাত্রা মেলান'
                  : 'Blend wind, rain leaves & flute'}
              </p>
            </div>

            <button
              type="button"
              onClick={onToggle}
              className={`btn-organic inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                isOn
                  ? 'bg-[#244B37] text-[#F0E5C9] hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]'
                  : 'border border-[#D4C3A3] bg-[#FFFFFF] text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]'
              }`}
            >
              {isOn ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'চলছে' : 'Playing'}</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'চালু করুন' : 'Turn On'}</span>
                </>
              )}
            </button>
          </div>

          {/* Independent Layer Sliders */}
          <div className="mt-3.5 space-y-3.5">
            {layerRows.map((row) => {
              const Icon = row.icon;
              const value = layers[row.key];
              const pct = Math.round(value * 100);
              const inputId = `bamboo-layer-${variant}-${row.key}`;

              return (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSingleLayer(row.key)}
                        aria-label={
                          pct > 0
                            ? `Mute ${row.labelEn}`
                            : `Restore ${row.labelEn}`
                        }
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
                          pct > 0
                            ? 'border-[#244B37]/30 bg-[#244B37]/10 text-[#244B37] dark:border-[#879A78]/40 dark:bg-[#879A78]/20 dark:text-[#879A78]'
                            : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#736553] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <label
                        htmlFor={inputId}
                        className="cursor-pointer text-xs font-medium text-[#3B3328] dark:text-[#F0E5C9]"
                      >
                        {isBn ? row.labelBn : row.labelEn}
                      </label>
                    </div>
                    <span className="font-mono text-[11px] font-medium text-[#645847] tabular-nums dark:text-[#B8AC96]">
                      {pct}%
                    </span>
                  </div>

                  <input
                    id={inputId}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pct}
                    onChange={(e) => onChangeLayer(row.key, Number(e.target.value) / 100)}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#D4C3A3]/70 accent-[#244B37] dark:bg-[#334137] dark:accent-[#879A78]"
                  />
                </div>
              );
            })}
          </div>

          {/* Quick Atmosphere Presets */}
          <div className="mt-4 border-t border-[#D4C3A3]/75 pt-3 dark:border-[#334137]">
            <p className="mb-2 text-[11px] font-medium text-[#736553] dark:text-[#B8AC96]">
              {isBn ? 'সহজ মিক্স' : 'Atmosphere presets'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset.values)}
                  className="rounded-md border border-[#D4C3A3] bg-[#F9F7F1] px-2 py-1.5 text-[11px] font-medium text-[#3B3328] whitespace-nowrap transition-colors hover:border-[#244B37] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#DED2B8] dark:hover:border-[#879A78]"
                >
                  {isBn ? preset.labelBn : preset.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
