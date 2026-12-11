import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Copy, Link2, Mail, Share2, ShoppingBag, X } from 'lucide-react';
import { AppLocale } from '@/types/story';

export interface ShareTarget {
  kind: 'story' | 'product';
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  url: string;
  metaLabel?: string;
}

interface ShareDialogProps {
  target: ShareTarget | null;
  locale: AppLocale;
  onClose: () => void;
}

export function ShareDialog({ target, locale, onClose }: ShareDialogProps) {
  const isBn = locale === 'bn';
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCopied(false);
    setCopyError(false);
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const shareMessage =
    target.kind === 'story'
      ? isBn
        ? `কাঠচড়কির গল্পঘরে পড়ুন: "${target.title}"`
        : `Read "${target.title}" on Kathchorki Storyhouse`
      : isBn
      ? `কাঠচড়কির হাতে বানানো কাজগুলো দেখুন: "${target.title}"`
      : `Explore "${target.title}" from Kathchorki`;

  const encodedUrl = encodeURIComponent(target.url);
  const encodedText = encodeURIComponent(shareMessage);
  const encodedCombined = encodeURIComponent(`${shareMessage}\n${target.url}`);
  const encodedTitle = encodeURIComponent(target.title);

  const handleCopyLink = async () => {
    setCopyError(false);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(target.url);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      try {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
          const ok = document.execCommand('copy');
          if (ok) {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2400);
            return;
          }
        }
        setCopyError(true);
      } catch {
        setCopyError(true);
      }
    }
  };

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: target.title,
        text: shareMessage,
        url: target.url,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  const socialChannels = [
    {
      id: 'facebook',
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      accentClass:
        'hover:border-[#1877F2]/50 hover:bg-[#1877F2]/8 hover:text-[#1877F2] dark:hover:text-[#6BA8FF]',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8h3.4z" />
        </svg>
      ),
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodedCombined}`,
      accentClass:
        'hover:border-[#25D366]/60 hover:bg-[#25D366]/10 hover:text-[#168A43] dark:hover:text-[#4AE084]',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12.04 2a9.94 9.94 0 0 0-8.52 15.05L2.3 21.7l4.78-1.25A9.95 9.95 0 1 0 12.04 2zm0 18.14a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-2.84.74.76-2.77-.2-.31a8.2 8.2 0 1 1 6.76 3.66zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.64.8-.79.96-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.1-.51.12-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.04 0 1.21.88 2.37 1 2.54.13.16 1.73 2.64 4.2 3.7.59.25 1.05.4 1.4.51.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.11-.22-.17-.47-.29z" />
        </svg>
      ),
    },
    {
      id: 'x',
      label: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      accentClass:
        'hover:border-[#3B3328]/50 hover:bg-[#3B3328]/8 hover:text-[#161C18] dark:hover:border-[#F0E5C9]/40 dark:hover:text-[#F0E5C9]',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      accentClass:
        'hover:border-[#0A66C2]/50 hover:bg-[#0A66C2]/8 hover:text-[#0A66C2] dark:hover:text-[#6DB3FA]',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      ),
    },
    {
      id: 'email',
      label: isBn ? 'ইমেইল' : 'Email',
      href: `mailto:?subject=${encodedTitle}&body=${encodedCombined}`,
      accentClass:
        'hover:border-[#B18A52]/60 hover:bg-[#B18A52]/10 hover:text-[#8B6735] dark:hover:text-[#C99F61]',
      icon: <Mail className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dialog-title"
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[490px] overflow-hidden rounded-2xl border border-[#D4C3A3] bg-[#FCFBF7] p-6 shadow-2xl sm:p-7 dark:border-[#334137] dark:bg-[#1E2620]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D4C3A3]/80 pb-4 dark:border-[#334137]">
          <div>
            <p className="font-ui inline-flex items-center gap-1.5 text-xs font-medium text-[#8B6735] dark:text-[#C99F61]">
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {target.kind === 'story'
                  ? isBn
                    ? 'গল্প শেয়ার করুন'
                    : 'Share Story'
                  : isBn
                  ? 'পণ্য শেয়ার করুন'
                  : 'Share Creation'}
              </span>
            </p>
            <h2
              id="share-dialog-title"
              className={`mt-1 text-xl font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'বন্ধু আর পরিবারের সাথে শেয়ার করুন' : 'Share with friends & family'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'শেয়ার উইন্ডো বন্ধ করুন' : 'Close share dialog'}
            className="btn-organic inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Item Preview Card */}
        <div className="mt-5 flex items-center gap-4 rounded-xl border border-[#D4C3A3]/80 bg-[#F9F7F1] p-3.5 dark:border-[#334137] dark:bg-[#161C18]">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#D4C3A3]/70 bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#1E2620]">
            {target.imageUrl ? (
              <img
                src={target.imageUrl}
                alt={target.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#244B37] dark:text-[#879A78]">
                {target.kind === 'story' ? (
                  <BookOpen className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            {target.metaLabel && (
              <p className="font-ui truncate text-[11px] font-medium text-[#736553] dark:text-[#B8AC96]">
                {target.metaLabel}
              </p>
            )}
            <p className="mt-0.5 truncate text-sm font-semibold text-[#244B37] dark:text-[#F0E5C9]">
              {target.title}
            </p>
            {(target.subtitle || target.description) && (
              <p className="mt-0.5 line-clamp-1 text-xs text-[#645847] dark:text-[#DED2B8]">
                {target.subtitle || target.description}
              </p>
            )}
          </div>
        </div>

        {/* Social Platforms Grid */}
        <div className="mt-5">
          <p className="font-ui mb-2.5 text-xs font-medium text-[#645847] dark:text-[#B8AC96]">
            {isBn ? 'সোশ্যাল মিডিয়ায় শেয়ার করুন' : 'Share via social media'}
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {socialChannels.map((channel) => (
              <a
                key={channel.id}
                href={channel.href}
                target={channel.id === 'email' ? undefined : '_blank'}
                rel={channel.id === 'email' ? undefined : 'noopener noreferrer'}
                className={`btn-organic inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#3B3328] transition-colors dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] ${channel.accentClass}`}
              >
                {channel.icon}
                <span>{channel.label}</span>
              </a>
            ))}

            {canNativeShare && (
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="btn-organic inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#3B3328] transition-colors hover:border-[#244B37]/50 hover:bg-[#244B37]/8 hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:hover:text-[#879A78]"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>{isBn ? 'অন্য অ্যাপে শেয়ার' : 'More Apps'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Direct Link Copy Box */}
        <div className="mt-5 border-t border-[#D4C3A3]/80 pt-5 dark:border-[#334137]">
          <label
            htmlFor="share-direct-link-input"
            className="font-ui mb-2 flex items-center gap-1.5 text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
          >
            <Link2 className="h-3.5 w-3.5 text-[#244B37] dark:text-[#879A78]" aria-hidden="true" />
            <span>{isBn ? 'লিংক কপি করুন' : 'Direct link'}</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              ref={inputRef}
              id="share-direct-link-input"
              type="text"
              readOnly
              value={target.url}
              onFocus={(e) => e.currentTarget.select()}
              onClick={(e) => e.currentTarget.select()}
              className="min-h-[42px] flex-1 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#3B3328] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            />
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className={`btn-organic inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                copied
                  ? 'bg-[#244B37] text-[#F0E5C9] dark:bg-[#879A78] dark:text-[#161C18]'
                  : 'bg-[#244B37] text-[#F0E5C9] hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'কপি হয়ে গেছে!' : 'Link Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'লিংক কপি' : 'Copy Link'}</span>
                </>
              )}
            </button>
          </div>
          {copyError && (
            <p className="mt-2 text-xs text-[#9B442E] dark:text-[#F3B59B]">
              {isBn
                ? 'উপরে থাকা লিংকটা সিলেক্ট করে কপি করুন।'
                : 'Please select and copy the link from the field above.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
