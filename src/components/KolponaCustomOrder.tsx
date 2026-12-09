import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Mail,
  PackageCheck,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AppLocale,
  BookOrderImage,
  OrderEntryType,
  ProductDepartment,
} from '@/types/story';
import { formatBdt, KOLPONA_PRODUCTS } from '@/data/kolponaData';
import { auth, getAuthHeaders, onAuthStateChanged } from '@/utils/firebase';

interface KolponaCustomOrderProps {
  locale: AppLocale;
  initialMode?: OrderEntryType;
  initialDepartment?: ProductDepartment;
  initialProductId?: string;
  initialTheme?: string;
  onBackToShop: () => void;
  onOpenContact?: () => void;
}

const DEPARTMENT_OPTIONS: Array<{
  id: ProductDepartment;
  en: string;
  bn: string;
}> = [
  { id: 'stories', en: 'Stories & Illustration', bn: 'গল্প ও অলংকরণ' },
  { id: 'bamboo', en: 'Bamboo Studio', bn: 'বাঁশের কারুশিল্প' },
  { id: 'woodcraft', en: 'Woodcraft Studio', bn: 'কাঠের সৃষ্টি' },
  { id: 'gifts', en: 'Custom Gift Collection', bn: 'কাস্টম উপহার সংগ্রহ' },
];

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
  initialMode = 'custom',
  initialDepartment = 'gifts',
  initialProductId = '',
  initialTheme = '',
  onBackToShop,
  onOpenContact,
}: KolponaCustomOrderProps) {
  const isBn = locale === 'bn';
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);

  const [orderType, setOrderType] = useState<OrderEntryType>(initialMode);
  const [department, setDepartment] = useState<ProductDepartment>(initialDepartment);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialProductId || KOLPONA_PRODUCTS[0].id
  );
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [ideaSummary, setIdeaSummary] = useState(initialTheme);
  const [dimensions, setDimensions] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'dhaka' | 'nationwide' | 'international'>('dhaka');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Bank Transfer' | 'Cash on Delivery'>('bKash');
  const [specialNotes, setSpecialNotes] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [referenceImages, setReferenceImages] = useState<BookOrderImage[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<{
    id: string;
    summary: string;
    total?: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOrderType(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setDepartment(initialDepartment);
  }, [initialDepartment]);

  useEffect(() => {
    if (initialProductId) {
      setSelectedProductId(initialProductId);
      const found = KOLPONA_PRODUCTS.find((p) => p.id === initialProductId);
      if (found) {
        setDepartment(found.department);
      }
    }
  }, [initialProductId]);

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
        setCustomerEmail((prev) => prev || firebaseUser.email || '');
      }
    });
    return () => unsubscribe();
  }, []);

  const productsInDepartment = useMemo(
    () => KOLPONA_PRODUCTS.filter((p) => p.department === department),
    [department]
  );

  const selectedProduct = useMemo(
    () =>
      productsInDepartment.find((p) => p.id === selectedProductId) ||
      productsInDepartment[0] ||
      KOLPONA_PRODUCTS[0],
    [productsInDepartment, selectedProductId]
  );

  useEffect(() => {
    if (!selectedProduct) return;
    const opts = isBn ? selectedProduct.optionsBn : selectedProduct.optionsEn;
    setSelectedVariant(opts[0] || 'Standard');
  }, [selectedProduct, isBn]);

  const subtotalBdt =
    orderType === 'product' && selectedProduct
      ? selectedProduct.priceBdt * Math.max(1, quantity)
      : 0;
  const deliveryFeeBdt =
    orderType === 'product'
      ? deliveryZone === 'international'
        ? 0
        : subtotalBdt >= 3500
        ? 0
        : deliveryZone === 'dhaka'
        ? 80
        : 150
      : 0;
  const estimatedTotalBdt = orderType === 'product' ? subtotalBdt + deliveryFeeBdt : undefined;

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
    setError(null);

    if (!agreedTerms) {
      setError(
        isBn
          ? 'অর্ডার পাঠানোর আগে শর্তাবলি ও সংশোধন নীতিমালায় সম্মতি দিন।'
          : 'Please agree to the order and revision terms before submitting.'
      );
      return;
    }

    setIsSubmitting(true);

    const deptLabel =
      DEPARTMENT_OPTIONS.find((d) => d.id === department)?.en || department;

    const productSummary =
      orderType === 'product' && selectedProduct
        ? `${selectedProduct.nameEn} (${selectedVariant || 'Standard'}) × ${quantity}`
        : `[${deptLabel}] ${ideaSummary.trim()}`;

    const combinedNotes = [
      orderType === 'product' && selectedProduct
        ? `Product ID: ${selectedProduct.id} | Variant: ${selectedVariant || 'Standard'}`
        : '',
      dimensions.trim() ? `Dimensions/Specs: ${dimensions.trim()}` : '',
      recipientName.trim() ? `Recipient/Occasion: ${recipientName.trim()}` : '',
      specialNotes.trim() ? `Personalization/Notes: ${specialNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 1000);

    const zoneLabel =
      deliveryZone === 'dhaka'
        ? 'Inside Dhaka (৳80)'
        : deliveryZone === 'nationwide'
        ? 'Outside Dhaka — Nationwide (৳150)'
        : 'International Shipping (Quote)';

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          website: websiteTrap,
          orderType,
          customerName: customerName.trim(),
          childName:
            recipientName.trim() ||
            (orderType === 'product' && selectedProduct
              ? selectedProduct.nameEn
              : customerName.trim()),
          phone: phone.trim(),
          customerEmail: customerEmail.trim(),
          department: deptLabel,
          productName: productSummary.slice(0, 160),
          quantity,
          personalizationDetails: combinedNotes,
          deliveryAddress: deliveryAddress.trim(),
          deliveryZone: zoneLabel,
          paymentMethod,
          estimatedTotalBdt,
          agreedTerms,
          childImages: referenceImages,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: { id: string };
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit your order right now.');
      }

      setSubmittedOrder({
        id: data.order?.id || `KLP-${Date.now().toString(36).toUpperCase()}`,
        summary: productSummary,
        total: estimatedTotalBdt,
      });
      setIdeaSummary('');
      setDimensions('');
      setSpecialNotes('');
      setReferenceImages([]);
      setAgreedTerms(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send request right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const lifecycleStages = isBn
    ? [
        '১. পর্যালোচনা (Review) — টিম তথ্য ও স্টক যাচাই করে',
        '২. কোটেশন (Quote) — কাস্টম কাজে খরচ ও সময় জানানো হয়',
        '৩. নিশ্চিতকরণ (Confirm) — ৫০% অগ্রিম বা পেমেন্ট চূড়ান্ত হয়',
        '৪. প্রস্তুত (Production) — হাতে তৈরি, খোদাই ও প্রিন্ট সম্পন্ন হয়',
        '৫. পাঠানো ও ডেলিভারি (Dispatch → Delivered)',
      ]
    : [
        '1. Review — Our makers check availability or custom feasibility',
        '2. Quote — Clear BDT pricing and timeline confirmed',
        '3. Confirm — Design approved & payment method confirmed',
        '4. Production — Crafted, carved, painted or printed in studio',
        '5. Dispatch & Delivered — Handed to courier with tracking updates',
      ];

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-8">
      <section className="border-b border-[#DDD0BC] pb-8 dark:border-[#3B2E26]">
        <p className="font-ui text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
          {isBn
            ? 'কল্পনা অর্ডার পোর্টাল · সরাসরি স্টুডিওতে অর্ডার'
            : 'Kolpona Order Portal · Direct Studio Fulfillment'}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1
              className={`text-3xl font-normal text-[#2C1F18] sm:text-4xl dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {orderType === 'product'
                ? isBn
                  ? 'স্টুডিও পণ্য অর্ডার করুন'
                  : 'Order a Handcrafted Kolpona Piece'
                : isBn
                ? 'কাস্টম সৃষ্টি বা কোটেশন অনুরোধ করুন'
                : 'Commission a Custom Story, Woodcraft or Gift'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5E4A3E] sm:text-base dark:text-[#D7C8B5]">
              {isBn
                ? 'সব অর্ডার প্রথমে আমাদের ডাটাবেসে সংরক্ষিত হয় এবং স্বয়ংক্রিয়ভাবে orders@swordhall.tech-এ পাঠানো হয়—কোনো সাইন-ইন বাধ্যতামূলক নয়।'
                : 'Every order is saved directly in our studio database with a unique tracking reference and routed to orders@swordhall.tech—no account required.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Order portal mode"
            className="inline-flex rounded-xl border border-[#DDD0BC] bg-[#EFE3D0]/80 p-1 self-start dark:border-[#3B2E26] dark:bg-[#251D18]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={orderType === 'product'}
              onClick={() => {
                setSubmittedOrder(null);
                setOrderType('product');
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                orderType === 'product'
                  ? 'bg-[#FFFDF9] text-[#2C1F18] shadow-xs dark:bg-[#1B1512] dark:text-[#F4EBDD]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0]'
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5 text-[#64765B]" aria-hidden="true" />
              <span>{isBn ? 'পণ্য অর্ডার' : 'Order a Product'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={orderType === 'custom'}
              onClick={() => {
                setSubmittedOrder(null);
                setOrderType('custom');
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                orderType === 'custom'
                  ? 'bg-[#FFFDF9] text-[#2C1F18] shadow-xs dark:bg-[#1B1512] dark:text-[#F4EBDD]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#A95F43]" aria-hidden="true" />
              <span>{isBn ? 'কাস্টম তৈরি' : 'Request a Creation'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Workflow, Payment & Routing info */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 dark:border-[#3B2E26] dark:bg-[#251D18]">
            <h2
              className={`text-lg font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'অর্ডার ধাপসমূহ' : 'Studio Order Lifecycle'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
              {lifecycleStages.map((stage) => (
                <li key={stage}>{stage}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 dark:border-[#3B2E26] dark:bg-[#251D18]">
            <h3
              className={`text-base font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'পেমেন্ট ও সংশোধন নীতিমালা' : 'Payment & Revision Policy'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
              {isBn
                ? 'কাস্টম বা পার্সোনালাইজড পণ্যের ক্ষেত্রে কোটেশন অনুমোদনের পর বিকাশ, নগদ বা ব্যাংক ট্রান্সফারে ৫০% অগ্রিম নেওয়া হয়। প্রিন্ট বা খোদাইয়ের আগে ২ বার পর্যন্ত ডিজাইন সংশোধন অন্তর্ভুক্ত।'
                : 'Custom and personalized pieces begin production after design approval and 50% deposit (bKash, Nagad, or Bank Transfer). Up to 2 layout/sketch revisions are included before printing or carving.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 dark:border-[#3B2E26] dark:bg-[#251D18]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#64765B] dark:text-[#9BB090]">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>orders@swordhall.tech</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
              {isBn
                ? 'বিদ্যমান অর্ডারের তথ্য বা সাধারণ প্রশ্নের জন্য যোগাযোগ পাতা ব্যবহার করুন।'
                : 'Need support on an existing order, partnership, or wholesale enquiry?'}
            </p>
            {onOpenContact && (
              <button
                type="button"
                onClick={onOpenContact}
                className="mt-3 text-xs font-medium text-[#A95F43] underline underline-offset-4 hover:opacity-80 dark:text-[#D6AD68]"
              >
                {isBn ? 'যোগাযোগ ও সাপোর্ট পাতা →' : 'Open Contact & Support →'}
              </button>
            )}
          </div>
        </aside>

        {/* Right: Portal Form */}
        <section className="rounded-2xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 sm:p-8 lg:col-span-8 dark:border-[#3B2E26] dark:bg-[#251D18]">
          {submittedOrder ? (
            <div className="py-10 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-[#64765B] dark:text-[#9BB090]"
                aria-hidden="true"
              />
              <h2 className="font-display mt-4 text-2xl text-[#2C1F18] dark:text-[#F4EBDD]">
                {isBn ? 'আপনার অর্ডার সংরক্ষিত হয়েছে' : 'Order Saved & Routed to Studio'}
              </h2>
              <p className="mt-2 text-sm text-[#5E4A3E] tabular-nums dark:text-[#D7C8B5]">
                {isBn ? 'অর্ডার আইডি:' : 'Order ID:'}{' '}
                <strong className="rounded bg-[#EFE3D0] px-2 py-0.5 text-[#2C1F18] dark:bg-[#1B1512] dark:text-[#F4EBDD]">
                  {submittedOrder.id}
                </strong>
              </p>
              <p className="mt-3 text-xs font-medium text-[#64765B] dark:text-[#9BB090]">
                {submittedOrder.summary}
                {submittedOrder.total != null
                  ? ` · ${formatBdt(submittedOrder.total, locale)}`
                  : ''}
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
                {isBn
                  ? `ধন্যবাদ ${customerName}! আপনার অর্ডার আমাদের orders@swordhall.tech টিমের কাছে পৌঁছে গেছে। শীঘ্রই ${phone || customerEmail}-এ যোগাযোগ করা হবে।`
                  : `Thank you, ${customerName}! Our team at orders@swordhall.tech has received your order (${submittedOrder.id}) and will follow up via ${phone || customerEmail} within 24 hours.`}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSubmittedOrder(null)}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-[#CBBBA3] px-4 py-2 text-xs font-medium text-[#49372D] dark:border-[#3B2E26] dark:text-[#F4EBDD]"
                >
                  {isBn ? 'আরেকটি অর্ডার দিন' : 'Place Another Order'}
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
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="order-website">Website</label>
                <input
                  id="order-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteTrap}
                  onChange={(e) => setWebsiteTrap(e.target.value)}
                />
              </div>

              {user?.email && (
                <div className="flex items-center gap-2 rounded-lg bg-[#64765B]/10 px-3.5 py-2 text-xs text-[#4F6147] dark:text-[#B4CAA8]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isBn ? 'গুগল অ্যাকাউন্ট যুক্ত:' : 'Signed in as'}{' '}
                    <strong>{user.email}</strong>
                  </span>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-[#A95F43]/15 px-3.5 py-2.5 text-xs font-medium text-[#8E4C34] dark:text-[#F3B59B]"
                >
                  {error}
                </p>
              )}

              {/* Department & Item Selection */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'পণ্যের বিভাগ *' : 'Product Category *'}
                  </label>
                  <select
                    value={department}
                    onChange={(e) => {
                      const nextDept = e.target.value as ProductDepartment;
                      setDepartment(nextDept);
                      const first = KOLPONA_PRODUCTS.find(
                        (p) => p.department === nextDept
                      );
                      if (first) setSelectedProductId(first.id);
                    }}
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  >
                    {DEPARTMENT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {isBn ? opt.bn : opt.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'সংখ্যা (Quantity) *' : 'Quantity *'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, Math.min(50, Number(e.target.value) || 1)))
                    }
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm tabular-nums text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              </div>

              {orderType === 'product' && selectedProduct ? (
                <div className="space-y-4 rounded-xl border border-[#DDD0BC] bg-[#FFFDF9] p-4 dark:border-[#3B2E26] dark:bg-[#1B1512]">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                        {isBn ? 'পণ্য নির্বাচন করুন *' : 'Select Product *'}
                      </label>
                      <select
                        value={selectedProduct.id}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FAF5EC] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#251D18] dark:text-[#F4EBDD]"
                      >
                        {productsInDepartment.map((p) => (
                          <option key={p.id} value={p.id}>
                            {(isBn ? p.nameBn : p.nameEn) +
                              ` — ${formatBdt(p.priceBdt, locale)}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                        {isBn ? 'সংস্করণ / ফিনিশ *' : 'Variant / Finish *'}
                      </label>
                      <select
                        value={selectedVariant}
                        onChange={(e) => setSelectedVariant(e.target.value)}
                        className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FAF5EC] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#251D18] dark:text-[#F4EBDD]"
                      >
                        {(isBn
                          ? selectedProduct.optionsBn
                          : selectedProduct.optionsEn
                        ).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD0BC]/70 pt-3 text-xs dark:border-[#3B2E26]">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedProduct.image}
                        alt={isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                        className="h-12 w-12 rounded-md object-cover border border-[#DDD0BC] dark:border-[#3B2E26]"
                      />
                      <div>
                        <p className="font-medium text-[#2C1F18] dark:text-[#F4EBDD]">
                          {isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                        </p>
                        <p className="text-[#6E5A4F] dark:text-[#B9A795]">
                          {isBn ? selectedProduct.leadTimeBn : selectedProduct.leadTimeEn}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-[#A95F43] tabular-nums dark:text-[#D6AD68]">
                      {isBn ? 'আনুমানিক মোট:' : 'Est. Total:'}{' '}
                      {formatBdt(estimatedTotalBdt || 0, locale)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                      {isBn ? 'আপনার আইডিয়া বা পণ্যের ধারণা *' : 'Custom Idea / Concept *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={ideaSummary}
                      onChange={(e) => setIdeaSummary(e.target.value)}
                      placeholder={
                        isBn
                          ? 'যেমন: দাদাবাড়ির উঠোনের মিনিয়েচার বা গল্পের বই'
                          : 'e.g., Engraved wooden box + custom storybook'
                      }
                      className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                    />
                  </div>
                  <div>
                    <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                      {isBn ? 'পছন্দের মাপ বা রঙ (ঐচ্ছিক)' : 'Dimensions / Finish (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={dimensions}
                      onChange={(e) => setDimensions(e.target.value)}
                      placeholder={isBn ? 'যেমন: ৩০ × ২০ সেমি, সেগুন' : 'e.g., 25 × 20 cm, dark teak'}
                      className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                    />
                  </div>
                </div>
              )}

              {/* Customer Contact */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'আপনার নাম *' : 'Customer Name *'}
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
                    {isBn ? 'ফোন / হোয়াটসঅ্যাপ নম্বর *' : 'Phone / WhatsApp *'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'ইমেইল (রসিদ ও আপডেটের জন্য)' : 'Email (Recommended for receipt)'}
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'যার জন্য উপহার / উপলক্ষ' : 'Recipient / Occasion (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder={isBn ? 'যেমন: আয়ান (বয়স ৬) বা জন্মদিন' : 'e.g., Ayan (Age 6) or Anniversary'}
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              </div>

              {/* Delivery & Payment */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'ডেলিভারি এলাকা *' : 'Delivery Zone *'}
                  </label>
                  <select
                    value={deliveryZone}
                    onChange={(e) =>
                      setDeliveryZone(
                        e.target.value as 'dhaka' | 'nationwide' | 'international'
                      )
                    }
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  >
                    <option value="dhaka">
                      {isBn ? 'ঢাকা শহর (৳৮০ · ৳৩,৫০০+ ফ্রি)' : 'Inside Dhaka (৳80 · Free over ৳3,500)'}
                    </option>
                    <option value="nationwide">
                      {isBn ? 'ঢাকার বাইরে সারা দেশ (৳১৫০)' : 'Outside Dhaka — Nationwide (৳150)'}
                    </option>
                    <option value="international">
                      {isBn ? 'আন্তর্জাতিক ডেলিভারি (কোটেশন)' : 'International Shipping (Quote)'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'পছন্দের পেমেন্ট মাধ্যম *' : 'Preferred Payment Method *'}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value as
                          | 'bKash'
                          | 'Nagad'
                          | 'Bank Transfer'
                          | 'Cash on Delivery'
                      )
                    }
                    className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Bank Transfer">
                      {isBn ? 'ব্যাংক ট্রান্সফার' : 'Bank Transfer'}
                    </option>
                    <option value="Cash on Delivery">
                      {isBn ? 'ক্যাশ অন ডেলিভারি (প্রযোজ্য পণ্যে)' : 'Cash on Delivery (Ready items)'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn ? 'সম্পূর্ণ ডেলিভারি ঠিকানা *' : 'Delivery Address *'}
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={isBn ? 'বাড়ি, রোড, এলাকা, থানা ও জেলা' : 'House, road, area & city'}
                  className="min-h-[42px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                />
              </div>

              {/* Personalization & Reference Images */}
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn
                    ? 'ব্যক্তিগত বার্তা, নাম খোদাই ও বিস্তারিত নোট'
                    : 'Personalization Details, Engraving Text & Notes'}
                </label>
                <textarea
                  rows={3}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder={
                    isBn
                      ? 'নাম, তারিখ, পছন্দের রঙ বা ডেলিভারির কাঙ্ক্ষিত তারিখ লিখুন...'
                      : 'Name to engrave, dedication message, preferred wood stain or target date...'
                  }
                  className="w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] p-3.5 text-sm text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                />
              </div>

              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                  {isBn
                    ? 'রেফারেন্স ছবি (সর্বোচ্চ ২টি — শুধুমাত্র আপনার অর্ডারের জন্য সংরক্ষিত)'
                    : 'Reference Images (Up to 2 — private to your order)'}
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

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] p-3.5 text-xs text-[#49372D] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#E7D8C5]">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#A95F43]"
                />
                <span>
                  {isBn
                    ? 'আমি অর্ডার প্রক্রিয়া, কাস্টম কাজের ক্ষেত্রে ৫০% অগ্রিম এবং ডিজাইন অনুমোদনের শর্তাবলি বুঝে সম্মত হয়েছি।'
                    : 'I agree to Kolpona order terms (studio review & confirmation before payment, plus up to 2 pre-production revisions for custom items).'}
                </span>
              </label>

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
                        ? 'সংরক্ষণ হচ্ছে...'
                        : 'Submitting Order...'
                      : orderType === 'product'
                      ? isBn
                        ? 'অর্ডার জমা দিন'
                        : 'Submit Product Order'
                      : isBn
                      ? 'কোটেশনের অনুরোধ পাঠান'
                      : 'Submit Custom Request'}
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
