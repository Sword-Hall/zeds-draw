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
    descBn: 'স্টুডিওর পণ্য কেনা বা কাস্টম গল্প, আলো ও বাক্সের অর্ডারের জন্য।',
  },
  {
    id: 'general',
    email: 'hello@swordhall.tech',
    titleEn: 'General Questions',
    titleBn: 'সাধারণ জিজ্ঞাসা',
    descEn: 'Questions about materials, sizing, care, or Kolpona collections.',
    descBn: 'উপাদান, মাপ, যত্ন বা কল্পনা সংগ্রহ সম্পর্কে যেকোনো প্রশ্ন।',
  },
  {
    id: 'partnership',
    email: 'business@swordhall.tech',
    titleEn: 'Partnerships & Wholesale',
    titleBn: 'পার্টনারশিপ ও কর্পোরেট গিফট',
    descEn: 'Corporate gifting, bulk event editions, craftmakers & press.',
    descBn: 'কর্পোরেট গিফটিং, বাল্ক অর্ডার, কারুশিল্পী সহযোগিতা ও মিডিয়া।',
  },
  {
    id: 'support',
    email: 'support@swordhall.tech',
    titleEn: 'Existing Order Support',
    titleBn: 'চলমান অর্ডার সহায়তা',
    descEn: 'Status checks, delivery updates, revisions, or after-care help.',
    descBn: 'অর্ডার অবস্থা, ডেলিভারি আপডেট বা বিক্রয়োত্তর সহায়তার জন্য।',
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
      setSubmittedEnquiry({
        id: data.enquiry?.id || `ENQ-${Date.now().toString(36).toUpperCase()}`,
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

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-8">
      <section className="border-b border-[#DDD0BC] pb-8 dark:border-[#3B2E26]">
        <p className="font-ui text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
          {isBn ? 'যোগাযোগ ও সাপোর্ট' : 'Contact & Routing'}
        </p>
        <h1
          className={`mt-2 text-3xl font-normal text-[#2C1F18] sm:text-4xl dark:text-[#F4EBDD] ${
            isBn ? 'font-bengali' : 'font-display'
          }`}
        >
          {isBn
            ? 'সঠিক টিমের সাথে সরাসরি যোগাযোগ করুন'
            : 'Reach the right Kolpona team'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5E4A3E] sm:text-base dark:text-[#D7C8B5]">
          {isBn
            ? 'নতুন অর্ডারের জন্য আমাদের অর্ডার পোর্টাল ব্যবহার করুন; সাধারণ প্রশ্ন, পার্টনারশিপ বা অর্ডার সাপোর্টের বার্তা এখানে সরাসরি সংরক্ষিত হয়ে নির্ধারিত টিমে পৌঁছে যায়।'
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
              className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all ${
                isSelected
                  ? 'border-[#A95F43] bg-[#FAF5EC] ring-1 ring-[#A95F43]/40 dark:border-[#D6AD68] dark:bg-[#251D18]'
                  : 'border-[#DDD0BC] bg-[#FAF5EC] hover:border-[#A95F43]/60 dark:border-[#3B2E26] dark:bg-[#251D18]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Icon
                    className="h-4 w-4 text-[#A95F43] dark:text-[#D6AD68]"
                    aria-hidden="true"
                  />
                  <span className="font-ui text-[11px] font-medium text-[#64765B] dark:text-[#9BB090]">
                    {card.email}
                  </span>
                </div>
                <h2
                  className={`mt-3 text-base font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? card.titleBn : card.titleEn}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
                  {isBn ? card.descBn : card.descEn}
                </p>
              </div>
              <span className="mt-4 text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
                {isOrderCard
                  ? isBn
                    ? 'অর্ডার পোর্টালে যান →'
                    : 'Open Order Portal →'
                  : isSelected
                  ? isBn
                    ? 'ফর্মে নির্বাচিত ✓'
                    : 'Selected below ✓'
                  : isBn
                  ? 'এই বিভাগে লিখুন →'
                  : 'Select topic →'}
              </span>
            </button>
          );
        })}
      </section>

      {/* Enquiry Form */}
      <section className="mt-10 rounded-2xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 sm:p-8 dark:border-[#3B2E26] dark:bg-[#251D18]">
        {submittedEnquiry ? (
          <div className="py-10 text-center">
            <CheckCircle2
              className="mx-auto h-12 w-12 text-[#64765B] dark:text-[#9BB090]"
              aria-hidden="true"
            />
            <h2 className="font-display mt-4 text-2xl text-[#2C1F18] dark:text-[#F4EBDD]">
              {isBn ? 'আপনার বার্তা পৌঁছে গেছে' : 'Message Saved & Routed'}
            </h2>
            <p className="mt-2 text-xs text-[#6E5A4F] tabular-nums dark:text-[#B9A795]">
              {isBn ? 'রেফারেন্স:' : 'Reference:'}{' '}
              <strong className="rounded bg-[#EFE3D0] px-2 py-0.5 text-[#2C1F18] dark:bg-[#1B1512] dark:text-[#F4EBDD]">
                {submittedEnquiry.id}
              </strong>{' '}
              · {submittedEnquiry.routedEmail}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
              {isBn
                ? `ধন্যবাদ ${name}! আমরা শীঘ্রই ${email}-এ উত্তর দেব।`
                : `Thank you, ${name}! Our team will reply to ${email} shortly.`}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedEnquiry(null)}
              className="mt-6 inline-flex min-h-[40px] items-center rounded-lg border border-[#CBBBA3] px-4 py-2 text-xs font-medium text-[#49372D] dark:border-[#3B2E26] dark:text-[#F4EBDD]"
            >
              {isBn ? 'আরেকটি বার্তা পাঠান' : 'Send Another Message'}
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

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD0BC] pb-4 dark:border-[#3B2E26]">
              <div>
                <h2
                  className={`text-xl font-normal text-[#2C1F18] dark:text-[#F4EBDD] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? 'সরাসরি বার্তা পাঠান' : 'Send a Message'}
                </h2>
                <p className="mt-0.5 text-xs text-[#6E5A4F] dark:text-[#B9A795]">
                  {isBn ? 'নির্ধারিত ইনবক্স:' : 'Routed to:'}{' '}
                  <strong>
                    {ROUTING_CARDS.find((c) => c.id === topic)?.email ||
                      'hello@swordhall.tech'}
                  </strong>
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#64765B] dark:text-[#9BB090]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'ডাটাবেস-সংরক্ষিত সহায়তা' : 'Tracked Studio Inbox'}</span>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-[#A95F43]/15 px-3.5 py-2.5 text-xs font-medium text-[#8E4C34] dark:text-[#F3B59B]"
              >
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn ? 'বিষয় / বিভাগ *' : 'Enquiry Department *'}
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as EnquiryTopic)}
                  className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                >
                  <option value="general">
                    {isBn
                      ? 'সাধারণ প্রশ্ন (hello@swordhall.tech)'
                      : 'General Questions (hello@swordhall.tech)'}
                  </option>
                  <option value="partnership">
                    {isBn
                      ? 'পার্টনারশিপ ও পাইকারি (business@swordhall.tech)'
                      : 'Partnerships & Wholesale (business@swordhall.tech)'}
                  </option>
                  <option value="support">
                    {isBn
                      ? 'চলমান অর্ডার সাপোর্ট (support@swordhall.tech)'
                      : 'Existing Order Support (support@swordhall.tech)'}
                  </option>
                </select>
              </div>

              {topic === 'support' ? (
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'অর্ডার আইডি (যদি থাকে)' : 'Order Reference ID (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={orderRef}
                    onChange={(e) => setOrderRef(e.target.value)}
                    placeholder="KLP-261209-XXXX"
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              ) : (
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'ফোন / হোয়াটসঅ্যাপ (ঐচ্ছিক)' : 'Phone / WhatsApp (Optional)'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn ? 'আপনার নাম *' : 'Your Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isBn ? 'আপনার পুরো নাম' : 'Your full name'}
                  className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                />
              </div>
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn ? 'ইমেইল ঠিকানা *' : 'Email Address *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                />
              </div>
            </div>

            <div>
              <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                {isBn ? 'শিরোনাম *' : 'Subject *'}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={
                  isBn
                    ? 'আপনার বার্তার সংক্ষিপ্ত বিষয়'
                    : 'Brief summary of your question or request'
                }
                className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
              />
            </div>

            <div>
              <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                {isBn ? 'বিস্তারিত বার্তা *' : 'Message *'}
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isBn
                    ? 'কিভাবে সাহায্য করতে পারি বিস্তারিত লিখুন...'
                    : 'Share details of your question, partnership idea, or order support request...'
                }
                className="w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] p-3.5 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#A95F43] px-6 py-2.5 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#8E4C34] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? isBn
                      ? 'পাঠানো হচ্ছে...'
                      : 'Sending...'
                    : isBn
                    ? 'বার্তা পাঠান'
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
