import { FormEvent, useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  HelpCircle,
  LifeBuoy,
  Mail,
  Send,
  ShoppingBag,
} from 'lucide-react';
import { AppLocale, EnquiryTopic } from '@/types/story';
import { auth, getAuthHeaders, onAuthStateChanged } from '@/utils/firebase';

interface KolponaContactProps {
  locale: AppLocale;
  onOpenOrderPortal: () => void;
}

const ROUTING_CARDS: Array<{
  id: 'orders' | EnquiryTopic;
  email: string;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
}> = [
  {
    id: 'orders',
    email: 'orders@swordhall.tech',
    titleEn: 'New Orders & Commissions',
    titleBn: 'নতুন অর্ডার ও কাস্টম কাজ',
    descEn: 'For buying listed works or requesting custom stories, lamps, or boxes.',
    descBn: 'আমাদের শপের পণ্য বা নিজের মতো গল্প, ল্যাম্প কিংবা গিফট বক্স বানাতে চাইলে এখানে জানান।',
  },
  {
    id: 'general',
    email: 'hello@swordhall.tech',
    titleEn: 'General Questions',
    titleBn: 'সাধারণ জিজ্ঞাসা',
    descEn: 'Questions about materials, sizing, care, or Kathchorki collections.',
    descBn: 'পণ্যের উপকরণ, মাপ, যত্ন বা শপ নিয়ে যেকোনো প্রশ্ন থাকলে লিখুন।',
  },
  {
    id: 'partnership',
    email: 'business@swordhall.tech',
    titleEn: 'Partnerships & Wholesale',
    titleBn: 'পার্টনারশিপ ও কর্পোরেট গিফট',
    descEn: 'Corporate gifting, bulk event editions, craftmakers & press.',
    descBn: 'কর্পোরেট গিফট, বেশি পরিমাণে অর্ডার, কারিগরদের সাথে কাজ বা মিডিয়া নিয়ে কথা বলতে লিখুন।',
  },
  {
    id: 'support',
    email: 'support@swordhall.tech',
    titleEn: 'Existing Order Support',
    titleBn: 'চলমান অর্ডার সহায়তা',
    descEn: 'Status checks, delivery updates, revisions, or after-care help.',
    descBn: 'অর্ডারের খবর, ডেলিভারি আপডেট বা কেনার পর কোনো সাহায্য লাগলে এখানে জানান।',
  },
];

export function KolponaContact({ locale, onOpenOrderPortal }: KolponaContactProps) {
  const isBn = locale === 'bn';
  const [topic, setTopic] = useState<EnquiryTopic>('general');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<{
    id: string;
    routedEmail: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setName((prev) => prev || firebaseUser.displayName || '');
        setEmail((prev) => prev || firebaseUser.email || '');
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          website: websiteTrap,
          topic,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          orderRef: orderRef.trim() || undefined,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        enquiry?: { id: string; routedEmail: string };
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not send your message.');
      }
      const enquiryId = data.enquiry?.id || `ENQ-${Date.now().toString(36).toUpperCase()}`;
      setSubmittedEnquiry({
        id: enquiryId,
        routedEmail:
          data.enquiry?.routedEmail ||
          ROUTING_CARDS.find((c) => c.id === topic)?.email ||
          'hello@swordhall.tech',
      });
      setSubject('');
      setMessage('');
      setOrderRef('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]';

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-8">
      <section className="border-b border-[#D4C3A3] pb-8 dark:border-[#334137]">
        <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
          {isBn ? 'কথা বলুন' : 'Contact & Routing'}
        </p>
        <h1
          className={`mt-2 text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9] ${
            isBn ? 'font-bengali' : 'font-display'
          }`}
        >
          {isBn
            ? 'আপনার মেসেজ ঠিক টিমের কাছেই পৌঁছে যাবে'
            : 'Reach the right Kathchorki team'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#645847] sm:text-base dark:text-[#DED2B8]">
          {isBn
            ? 'নতুন অর্ডার দিতে অর্ডার পেজে যান। অন্য কোনো প্রশ্ন, পার্টনারশিপ বা আগের অর্ডার নিয়ে সাহায্য লাগলে এখানে মেসেজ দিন—আমরা ঠিক টিমের কাছে পৌঁছে দেব।'
            : 'New orders go through the Order Portal so they are tracked immediately. All general questions, wholesale enquiries, and order follow-ups sent here are saved in our database and routed automatically.'}
        </p>
      </section>

      {/* Routing Role Cards */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ROUTING_CARDS.map((card) => {
          const isOrderCard = card.id === 'orders';
          const isSelected = !isOrderCard && topic === card.id;
          const Icon =
            card.id === 'orders'
              ? ShoppingBag
              : card.id === 'partnership'
              ? Briefcase
              : card.id === 'support'
              ? LifeBuoy
              : HelpCircle;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                if (isOrderCard) {
                  onOpenOrderPortal();
                } else {
                  setSubmittedEnquiry(null);
                  setTopic(card.id as EnquiryTopic);
                }
              }}
              className={`paper-card flex flex-col justify-between rounded-xl border p-5 text-left ${
                isSelected
                  ? 'border-[#244B37] bg-[#F9F7F1] ring-1 ring-[#244B37]/40 dark:border-[#C99F61] dark:bg-[#1E2620]'
                  : 'border-[#D4C3A3] bg-[#F9F7F1] hover:border-[#244B37]/60 dark:border-[#334137] dark:bg-[#1E2620]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Icon
                    className="h-4 w-4 text-[#B18A52] dark:text-[#C99F61]"
                    aria-hidden="true"
                  />
                  <span className="font-ui text-[11px] font-medium text-[#516446] dark:text-[#879A78]">
                    {card.email}
                  </span>
                </div>
                <h2
                  className={`mt-3 text-base font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? card.titleBn : card.titleEn}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#645847] dark:text-[#DED2B8]">
                  {isBn ? card.descBn : card.descEn}
                </p>
              </div>
              <span className="mt-4 text-xs font-medium text-[#244B37] dark:text-[#C99F61]">
                {isOrderCard
                  ? isBn
                    ? 'অর্ডার দিতে এখানে যান →'
                    : 'Open Order Portal →'
                  : isSelected
                  ? isBn
                    ? 'এই বিভাগ বেছে নিয়েছেন ✓'
                    : 'Selected below ✓'
                  : isBn
                  ? 'এই বিষয়ে মেসেজ দিন →'
                  : 'Select topic →'}
              </span>
            </button>
          );
        })}
      </section>

      {/* Enquiry Form */}
      <section className="mt-10 rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
        {submittedEnquiry ? (
          <div className="py-10 text-center">
            <CheckCircle2
              className="mx-auto h-12 w-12 text-[#244B37] dark:text-[#879A78]"
              aria-hidden="true"
            />
            <h2 className="font-display mt-4 text-2xl text-[#244B37] dark:text-[#F0E5C9]">
              {isBn ? 'আপনার মেসেজ পেয়েছি!' : 'Message Saved & Routed'}
            </h2>
            <p className="mt-2 text-xs text-[#736553] tabular-nums dark:text-[#B8AC96]">
              {isBn ? 'রেফারেন্স নম্বর:' : 'Reference:'}{' '}
              <strong className="rounded bg-[#F1ECE1] px-2 py-0.5 text-[#3B3328] dark:bg-[#161C18] dark:text-[#F0E5C9]">
                {submittedEnquiry.id}
              </strong>{' '}
              · {submittedEnquiry.routedEmail}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#645847] dark:text-[#DED2B8]">
              {isBn
                ? `ধন্যবাদ ${name}! আমরা শীঘ্রই ${email}-এ উত্তর দেব।`
                : `Thank you, ${name}! Our team will reply to ${email} shortly.`}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedEnquiry(null)}
              className="btn-organic mt-6 inline-flex min-h-[40px] items-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              {isBn ? 'আরেকটা মেসেজ পাঠান' : 'Send Another Message'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4C3A3] pb-4 dark:border-[#334137]">
              <div>
                <h2
                  className={`text-xl font-normal text-[#244B37] dark:text-[#F0E5C9] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? 'আমাদের মেসেজ করুন' : 'Send a Message'}
                </h2>
                <p className="mt-0.5 text-xs text-[#736553] dark:text-[#B8AC96]">
                  {isBn ? 'মেসেজ যাবে:' : 'Routed to:'}{' '}
                  <strong className="text-[#3B3328] dark:text-[#F0E5C9]">
                    {ROUTING_CARDS.find((c) => c.id === topic)?.email ||
                      'hello@swordhall.tech'}
                  </strong>
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#516446] dark:text-[#879A78]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'আপনার মেসেজ আমরা সেভ রাখব' : 'Tracked Studio Inbox'}</span>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-[#9B442E]/12 px-3.5 py-2.5 text-xs font-medium text-[#9B442E] dark:text-[#F3B59B]"
              >
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                  {isBn ? 'কোন বিষয়ে কথা বলতে চান? *' : 'Enquiry Department *'}
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as EnquiryTopic)}
                  className={inputClass}
                >
                  <option value="general">
                    {isBn
                      ? 'সাধারণ প্রশ্ন (hello@swordhall.tech)'
                      : 'General Questions (hello@swordhall.tech)'}
                  </option>
                  <option value="partnership">
                    {isBn
                      ? 'পার্টনারশিপ ও বেশি পরিমাণে অর্ডার (business@swordhall.tech)'
                      : 'Partnerships & Wholesale (business@swordhall.tech)'}
                  </option>
                  <option value="support">
                    {isBn
                      ? 'আগের অর্ডার নিয়ে সাহায্য (support@swordhall.tech)'
                      : 'Existing Order Support (support@swordhall.tech)'}
                  </option>
                </select>
              </div>

              {topic === 'support' ? (
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'অর্ডার নম্বর (থাকলে)' : 'Order Reference ID (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={orderRef}
                    onChange={(e) => setOrderRef(e.target.value)}
                    placeholder="KLP-261209-XXXX"
                    className={inputClass}
                  />
                </div>
              ) : (
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'মোবাইল / WhatsApp (ইচ্ছা হলে)' : 'Phone / WhatsApp (Optional)'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                  {isBn ? 'আপনার নাম *' : 'Your Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isBn ? 'আপনার নাম লিখুন' : 'Your full name'}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                  {isBn ? 'ইমেইল *' : 'Email Address *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                {isBn ? 'মেসেজের বিষয় *' : 'Subject *'}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={
                  isBn
                    ? 'এক কথায় মেসেজের বিষয় লিখুন'
                    : 'Brief summary of your question or request'
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                {isBn ? 'আপনার মেসেজ *' : 'Message *'}
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isBn
                    ? 'কীভাবে সাহায্য করতে পারি, একটু খুলে লিখুন...'
                    : 'Share details of your question, partnership idea, or order support request...'
                }
                className="w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] p-3.5 text-sm text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-organic inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#244B37] px-6 py-2.5 text-sm font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] disabled:opacity-60 dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? isBn
                      ? 'পাঠানো হচ্ছে...'
                      : 'Sending...'
                    : isBn
                    ? 'মেসেজ পাঠান'
                    : 'Send Message'}
                </span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
