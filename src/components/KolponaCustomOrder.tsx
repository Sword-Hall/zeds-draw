import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  LogIn,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppLocale, BookOrderImage } from '@/types/story';
import {
  auth,
  getAuthHeaders,
  onAuthStateChanged,
  signInWithGoogle,
} from '@/utils/firebase';

interface KolponaCustomOrderProps {
  locale: AppLocale;
  initialTheme?: string;
  onBackToShop: () => void;
}

async function compressReferencePhoto(file: File): Promise<BookOrderImage> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  if (file.size <= 450_000) {
    return {
      fileName: file.name,
      mimeType: file.type || 'image/jpeg',
      dataUrl,
    };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({
          fileName: file.name,
          mimeType: file.type || 'image/jpeg',
          dataUrl,
        });
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', 0.8);
      resolve({
        fileName: file.name.replace(/\.[^.]+$/, '.jpg'),
        mimeType: 'image/jpeg',
        dataUrl: compressed,
      });
    };
    img.onerror = () => {
      resolve({
        fileName: file.name,
        mimeType: file.type || 'image/jpeg',
        dataUrl,
      });
    };
    img.src = dataUrl;
  });
}

export function KolponaCustomOrder({
  locale,
  initialTheme = '',
  onBackToShop,
}: KolponaCustomOrderProps) {
  const isBn = locale === 'bn';
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [departmentChoice, setDepartmentChoice] = useState('Custom Gift Collection');
  const [ideaSummary, setIdeaSummary] = useState(initialTheme);
  const [dimensions, setDimensions] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('Dhaka');
  const [specialNotes, setSpecialNotes] = useState('');
  const [referenceImages, setReferenceImages] = useState<BookOrderImage[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTheme) {
      setIdeaSummary(initialTheme);
    }
  }, [initialTheme]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setCustomerName((prev) => prev || firebaseUser.displayName || '');
      }
    });
    return () => unsubscribe();
  }, []);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setError(null);
    const remainingSlots = Math.max(0, 2 - referenceImages.length);
    const selected = files.slice(0, remainingSlots);

    try {
      const processed = await Promise.all(selected.map(compressReferencePhoto));
      setReferenceImages((prev) => [...prev, ...processed].slice(0, 2));
    } catch {
      setError(
        isBn
          ? 'ছবিটি প্রসেস করা যায়নি। অনুগ্রহ করে JPG বা PNG ছবি দিন।'
          : 'Could not process the selected photo. Please try a JPG or PNG image.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setIsSubmitting(true);

    const combinedTheme = `[${departmentChoice}] ${ideaSummary.trim()}`.slice(0, 160);
    const combinedNotes = [
      dimensions.trim() ? `Dimensions/Specs: ${dimensions.trim()}` : '',
      deliveryPhone.trim() ? `Phone/WhatsApp: ${deliveryPhone.trim()}` : '',
      `Delivery Area: ${deliveryCity}`,
      specialNotes.trim() ? `Details: ${specialNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 1000);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          parentName: customerName.trim(),
          childName: recipientName.trim(),
          storyTheme: combinedTheme,
          specialNotes: combinedNotes,
          childImages: referenceImages,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: { id: string };
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit custom commission request.');
      }
      setSubmittedOrderId(data.order?.id || `KLP-${Date.now().toString(36).toUpperCase()}`);
      setIdeaSummary('');
      setDimensions('');
      setSpecialNotes('');
      setReferenceImages([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send request right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = isBn
    ? [
        '১. পণ্য বা ধারণা বেছে নিন ও ছবি/মাপ শেয়ার করুন',
        '২. স্টুডিও টিম সম্ভাব্যতা, সময় ও কোটেশন জানাবে',
        '৩. ডিজাইন অনুমোদন ও ৫০% অগ্রিম (বিকাশ/নগদ/ব্যাংক)',
        '৪. হাতে তৈরি ও ছবি আপডেটসহ ডেলিভারি',
      ]
    : [
        '1. Share your idea, recipient details, dimensions & reference images',
        '2. Our makers review feasibility, timeline & confirm total BDT quotation',
        '3. Approve final design preview & confirm 50% deposit via bKash/Nagad/Bank',
        '4. Handcrafted production with progress updates & nationwide delivery',
      ];

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-8">
      <section className="border-b border-[#DDD0BC] pb-8 dark:border-[#3B2E26]">
        <p className="font-ui text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
          {isBn ? 'কাস্টম অর্ডার ও কোটেশন' : 'Bespoke Commissions & Quotations'}
        </p>
        <h1
          className={`mt-2 text-3xl font-normal text-[#2C1F18] sm:text-4xl dark:text-[#F4EBDD] ${
            isBn ? 'font-bengali' : 'font-display'
          }`}
        >
          {isBn
            ? 'আপনার কল্পনা থেকে বিশেষ কিছু তৈরি করান'
            : 'Commission a custom story, woodcraft or gift box'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5E4A3E] sm:text-base dark:text-[#D7C8B5]">
          {isBn
            ? 'কাস্টম কাজের ক্ষেত্রে নির্দিষ্ট অনুমানের বদলে আমাদের টিম কাজের সম্ভাব্যতা, উপাদান ও ডেলিভারির সময় যাচাই করে সঠিক কোটেশন দেয়।'
            : 'For made-to-order ideas, our team checks craft feasibility, production time, and material cost first—then sends a clear BDT quotation before any payment is taken.'}
        </p>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Process & Payment Terms */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 dark:border-[#3B2E26] dark:bg-[#251D18]">
            <h2
              className={`text-lg font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'কাস্টম অর্ডার প্রক্রিয়া' : 'How Custom Orders Work'}
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
              {steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 dark:border-[#3B2E26] dark:bg-[#251D18]">
            <h3
              className={`text-base font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'পেমেন্ট ও সংশোধন নীতিমালা' : 'Payment & Revision Terms'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
              {isBn
                ? 'কোটেশন নিশ্চিত হলে বিকাশ, নগদ বা ব্যাংক ট্রান্সফারের মাধ্যমে ৫০% অগ্রিম নেওয়া হয়। কাঠ কাটার বা প্রিন্টের আগে ২ বার পর্যন্ত ডিজাইন পরিবর্তনের সুযোগ থাকে।'
                : 'Once you approve the quote, a 50% deposit via bKash, Nagad, or Bank Transfer starts production. Up to 2 illustration or layout revisions are included before printing or carving.'}
            </p>
          </div>
        </aside>

        {/* Right: Form */}
        <section className="rounded-2xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 sm:p-8 lg:col-span-8 dark:border-[#3B2E26] dark:bg-[#251D18]">
          {!user ? (
            <div className="py-10 text-center">
              <Sparkles
                className="mx-auto h-10 w-10 text-[#A95F43] dark:text-[#D6AD68]"
                aria-hidden="true"
              />
              <h2 className="font-display mt-4 text-xl text-[#2C1F18] dark:text-[#F4EBDD]">
                {isBn
                  ? 'কাস্টম রিকোয়েস্ট পাঠাতে গুগল দিয়ে সাইন ইন করুন'
                  : 'Sign in with Google to submit a commission request'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
                {isBn
                  ? 'আপনার রেফারেন্স ছবি, যোগাযোগের তথ্য এবং অর্ডার কোটেশন সুরক্ষিত রাখতে যাচাইকৃত ইমেইল ব্যবহার করা হয়।'
                  : 'Verified sign-in ensures your reference photos, recipient stories, and quotation updates stay private to your order.'}
              </p>
              <button
                type="button"
                disabled={isSigningIn}
                onClick={async () => {
                  setIsSigningIn(true);
                  try {
                    await signInWithGoogle();
                  } catch {
                    setError('Google sign-in was cancelled or blocked.');
                  } finally {
                    setIsSigningIn(false);
                  }
                }}
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#A95F43] px-6 py-2.5 text-sm font-medium text-[#FFFDF9] hover:bg-[#8E4C34]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{isBn ? 'Gmail দিয়ে সাইন ইন' : 'Sign In with Google'}</span>
              </button>
            </div>
          ) : submittedOrderId ? (
            <div className="py-10 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-[#64765B] dark:text-[#9BB090]"
                aria-hidden="true"
              />
              <h2 className="font-display mt-4 text-2xl text-[#2C1F18] dark:text-[#F4EBDD]">
                {isBn ? 'কাস্টম রিকোয়েস্ট গৃহীত হয়েছে' : 'Commission Request Received'}
              </h2>
              <p className="mt-2 text-sm text-[#5E4A3E] tabular-nums dark:text-[#D7C8B5]">
                {isBn ? 'অর্ডার রেফারেন্স:' : 'Reference:'}{' '}
                <strong className="text-[#2C1F18] dark:text-[#F4EBDD]">{submittedOrderId}</strong>
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
                {isBn
                  ? `ধন্যবাদ ${customerName}! আমাদের অর্ডার টিম ২৪ ঘণ্টার মধ্যে ${user.email}-এ কোটেশন ও সময় জানিয়ে দেবে।`
                  : `Thank you, ${customerName}! Our order care team will review feasibility and reply to ${user.email} within 24 hours.`}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSubmittedOrderId(null)}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-[#CBBBA3] px-4 py-2 text-xs font-medium text-[#49372D] dark:border-[#3B2E26] dark:text-[#F4EBDD]"
                >
                  {isBn ? 'আরেকটি অনুরোধ পাঠান' : 'Submit Another Request'}
                </button>
                <button
                  type="button"
                  onClick={onBackToShop}
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#A95F43] px-5 py-2 text-xs font-medium text-[#FFFDF9]"
                >
                  {isBn ? 'শপে ফিরে যান' : 'Back to Shop'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center gap-2 rounded-lg bg-[#64765B]/10 px-3.5 py-2 text-xs text-[#4F6147] dark:text-[#B4CAA8]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isBn ? 'অ্যাকাউন্ট:' : 'Signed in as'} <strong>{user.email}</strong>
                </span>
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
                    {isBn ? 'আপনার নাম *' : 'Your Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isBn ? 'যেমন: ফারহানা রহমান' : 'e.g., Farhana Rahman'}
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'যার জন্য তৈরি (নাম / উপলক্ষ) *' : 'Recipient / Occasion *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder={isBn ? 'যেমন: আয়ান (বয়স ৬) বা বার্ষিকী' : 'e.g., Ayan (Age 6) or 5th Anniversary'}
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'বিভাগ বেছে নিন *' : 'Craft / Story Department *'}
                  </label>
                  <select
                    value={departmentChoice}
                    onChange={(e) => setDepartmentChoice(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  >
                    <option value="Stories & Illustration">
                      {isBn ? 'গল্প ও অলংকরণ (Amar Golpo / Portrait)' : 'Stories & Illustration (Amar Golpo / Portrait)'}
                    </option>
                    <option value="Bamboo Studio">
                      {isBn ? 'বাঁশের কারুশিল্প (Alo Lamp / Decor)' : 'Bamboo Studio (Alo Lamp / Decor)'}
                    </option>
                    <option value="Woodcraft Studio">
                      {isBn ? 'কাঠের সৃষ্টি (Smritir Baksho / Diorama)' : 'Woodcraft Studio (Smritir Baksho / Diorama)'}
                    </option>
                    <option value="Custom Gift Collection">
                      {isBn ? 'কাস্টম উপহার সংগ্রহ (Story + Craft)' : 'Custom Gift Collection (Story + Craft)'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'ফোন / হোয়াটসঅ্যাপ নম্বর' : 'Phone / WhatsApp Number'}
                  </label>
                  <input
                    type="tel"
                    value={deliveryPhone}
                    onChange={(e) => setDeliveryPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              </div>

              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn ? 'আপনার আইডিয়া বা পণ্যের ধারণা *' : 'Your Idea / Product Concept *'}
                </label>
                <input
                  type="text"
                  required
                  value={ideaSummary}
                  onChange={(e) => setIdeaSummary(e.target.value)}
                  placeholder={
                    isBn
                      ? 'যেমন: দাদাবাড়ির উঠোনের মিনিয়েচার অথবা সন্তানের নামে বাংলা গল্পের বই'
                      : 'e.g., Custom wooden memory box with watercolor portrait and bilingual storybook'
                  }
                  className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'পছন্দের মাপ বা রঙ (ঐচ্ছিক)' : 'Preferred Dimensions / Colors (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder={isBn ? 'যেমন: ৩০ × ২০ সেমি, গাঢ় সেগুন' : 'e.g., 25 × 20 cm, dark teak finish'}
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'ডেলিভারি এলাকা' : 'Delivery Location'}
                  </label>
                  <select
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  >
                    <option value="Dhaka">{isBn ? 'ঢাকা শহর (৳৮০)' : 'Inside Dhaka (৳80)'}</option>
                    <option value="Outside Dhaka (Bangladesh)">
                      {isBn ? 'ঢাকার বাইরে সারা বাংলাদেশ (৳১৫০)' : 'Outside Dhaka — Nationwide (৳150)'}
                    </option>
                    <option value="International Inquiry">
                      {isBn ? 'আন্তর্জাতিক ডেলিভারি (কোটেশন অনুযায়ী)' : 'International Shipping (Quote)'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn
                    ? 'রেফারেন্স ছবি (সর্বোচ্চ ২টি — অর্ডার ছাড়া মার্কেটিংয়ে ব্যবহৃত হবে না)'
                    : 'Reference Photos (Up to 2 — kept private to your order)'}
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {referenceImages.length < 2 && (
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#A95F43]/60 bg-[#FFFDF9] px-4 py-2 text-xs font-medium text-[#A95F43] hover:bg-[#A95F43]/5 dark:border-[#D6AD68]/60 dark:bg-[#1B1512] dark:text-[#D6AD68]">
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      <span>{isBn ? 'ছবি যোগ করুন' : 'Attach Reference Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                  )}

                  {referenceImages.map((img, idx) => (
                    <div
                      key={`${img.fileName}-${idx}`}
                      className="flex items-center gap-2 rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] p-1.5 pr-2.5 dark:border-[#3B2E26] dark:bg-[#1B1512]"
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.fileName}
                        className="h-9 w-9 rounded object-cover"
                      />
                      <span className="max-w-[120px] truncate text-xs text-[#5E4A3E] dark:text-[#D7C8B5]">
                        {img.fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setReferenceImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`Remove ${img.fileName}`}
                        className="text-[#A95F43] hover:opacity-75"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn ? 'বিস্তারিত নোট, নাম খোদাই বা ডেলিভারির তারিখ' : 'Notes, Engraving Text & Target Delivery Date'}
                </label>
                <textarea
                  rows={4}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder={
                    isBn
                      ? 'উপহারের বিশেষ বার্তা, চরিত্রের বিবরণ বা কাঙ্ক্ষিত তারিখ লিখুন...'
                      : 'Tell us about clothing, favorite memories, Bengali/English engraving text, or event date...'
                  }
                  className="w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] p-3.5 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                />
              </div>

              <div className="flex justify-end pt-2">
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
                        : 'Submitting Request...'
                      : isBn
                      ? 'কোটেশনের জন্য পাঠান'
                      : 'Request Quotation'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
