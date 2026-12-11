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
  { id: 'stories', en: 'Stories & Illustration', bn: 'গল্প ও ছবি' },
  { id: 'bamboo', en: 'Bamboo Studio', bn: 'বাঁশের কাজ' },
  { id: 'woodcraft', en: 'Woodcraft Studio', bn: 'কাঠের কাজ' },
  { id: 'gifts', en: 'Custom Gift Collection', bn: 'কাস্টম গিফট' },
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
          ? 'ছবিটা খোলা যাচ্ছে না। JPG বা PNG ফাইল দিয়ে আবার চেষ্টা করুন।'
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
          ? 'অর্ডার দেওয়ার আগে শর্তগুলো একটু দেখে টিক দিন।'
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

      const orderId = data.order?.id || `KLP-${Date.now().toString(36).toUpperCase()}`;
      setSubmittedOrder({
        id: orderId,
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
        '১. আগে দেখি — পণ্য আছে কি না বা আপনার আইডিয়াটা করা যাবে কি না।',
        '২. দাম ও সময় — কাস্টম কাজ হলে কত খরচ আর কয়দিন লাগবে জানাব।',
        '৩. কনফার্ম — ডিজাইন আর পেমেন্ট ঠিক হলে কাজ শুরু হবে।',
        '৪. তৈরি — হাতে বানানো, খোদাই বা প্রিন্টের কাজ চলবে।',
        '৫. পাঠিয়ে দিই — কুরিয়ারে পাঠানোর আপডেট জানিয়ে দেব।',
      ]
    : [
        '1. Review — Our makers check availability or custom feasibility',
        '2. Quote — Clear BDT pricing and timeline confirmed',
        '3. Confirm — Design approved & payment method confirmed',
        '4. Production — Crafted, carved, painted or printed in studio',
        '5. Dispatch & Delivered — Handed to courier with tracking updates',
      ];

  const inputClass =
    'min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]';

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-8">
      <section className="border-b border-[#D4C3A3] pb-8 dark:border-[#334137]">
        <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
          {isBn
            ? 'কাঠচড়কি অর্ডার · সরাসরি আমাদের স্টুডিওতে'
            : 'Kathchorki Order Portal · Direct Studio Fulfillment'}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1
              className={`text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {orderType === 'product'
                ? isBn
                  ? 'পছন্দের জিনিসটা অর্ডার দিন'
                  : 'Order a Handcrafted Kathchorki Piece'
                : isBn
                ? 'নিজের মতো কিছু বানাতে চান? আইডিয়াটা জানান'
                : 'Commission a Custom Story, Woodcraft or Gift'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#645847] sm:text-base dark:text-[#DED2B8]">
              {isBn
                ? 'অর্ডার পাঠালেই আমরা সেটা পেয়ে যাব এবং টিমকে জানিয়ে দেব। অর্ডার করতে কোনো অ্যাকাউন্টে সাইন-ইন করতে হবে না।'
                : 'Every order is saved directly in our studio database with a unique tracking reference and routed to orders@swordhall.tech—no account required.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Order portal mode"
            className="inline-flex self-start rounded-xl border border-[#D4C3A3] bg-[#F1ECE1]/75 p-1 dark:border-[#334137] dark:bg-[#1E2620]"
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
                  ? 'bg-[#FFFFFF] text-[#244B37] shadow-xs dark:bg-[#161C18] dark:text-[#F0E5C9]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96]'
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5 text-[#516446] dark:text-[#879A78]" aria-hidden="true" />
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
                  ? 'bg-[#FFFFFF] text-[#244B37] shadow-xs dark:bg-[#161C18] dark:text-[#F0E5C9]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#B18A52] dark:text-[#C99F61]" aria-hidden="true" />
              <span>{isBn ? 'কাস্টম তৈরি' : 'Request a Creation'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Workflow, Payment & Routing info */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 dark:border-[#334137] dark:bg-[#1E2620]">
            <h2
              className={`text-lg font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'অর্ডার কীভাবে এগোবে' : 'Studio Order Lifecycle'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#645847] dark:text-[#DED2B8]">
              {lifecycleStages.map((stage) => (
                <li key={stage}>{stage}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 dark:border-[#334137] dark:bg-[#1E2620]">
            <h3
              className={`text-base font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'পেমেন্ট আর ডিজাইন পরিবর্তন' : 'Payment & Revision Policy'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#645847] dark:text-[#DED2B8]">
              {isBn
                ? 'কাস্টম বা নিজের মতো করে বানানো জিনিসের দাম ঠিক হলে বিকাশ, নগদ বা ব্যাংক ট্রান্সফারে ৫০% অগ্রিম দিতে হবে। প্রিন্ট বা খোদাইয়ের আগে ডিজাইন ২ বার পর্যন্ত বদলানো যাবে।'
                : 'Custom and personalized pieces begin production after design approval and 50% deposit (bKash, Nagad, or Bank Transfer). Up to 2 layout/sketch revisions are included before printing or carving.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 dark:border-[#334137] dark:bg-[#1E2620]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#516446] dark:text-[#879A78]">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>orders@swordhall.tech</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#645847] dark:text-[#DED2B8]">
              {isBn
                ? 'আগের কোনো অর্ডার নিয়ে জানতে চান, বা অন্য প্রশ্ন আছে? আমাদের মেসেজ দিন।'
                : 'Need support on an existing order, partnership, or wholesale enquiry?'}
            </p>
            {onOpenContact && (
              <button
                type="button"
                onClick={onOpenContact}
                className="mt-3 text-xs font-medium text-[#244B37] underline underline-offset-4 hover:text-[#1B3A2A] dark:text-[#C99F61]"
              >
                {isBn ? 'আমাদের সাথে কথা বলুন →' : 'Open Contact & Support →'}
              </button>
            )}
          </div>
        </aside>

        {/* Right: Portal Form */}
        <section className="rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-8 lg:col-span-8 dark:border-[#334137] dark:bg-[#1E2620]">
          {submittedOrder ? (
            <div className="py-10 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-[#244B37] dark:text-[#879A78]"
                aria-hidden="true"
              />
              <h2 className="font-display mt-4 text-2xl text-[#244B37] dark:text-[#F0E5C9]">
                {isBn ? 'আপনার অর্ডার পেয়ে গেছি!' : 'Order Saved & Routed to Studio'}
              </h2>
              <p className="mt-2 text-sm text-[#645847] tabular-nums dark:text-[#DED2B8]">
                {isBn ? 'অর্ডার নম্বর:' : 'Order ID:'}{' '}
                <strong className="rounded bg-[#F1ECE1] px-2 py-0.5 text-[#3B3328] dark:bg-[#161C18] dark:text-[#F0E5C9]">
                  {submittedOrder.id}
                </strong>
              </p>
              <p className="mt-3 text-xs font-medium text-[#516446] dark:text-[#879A78]">
                {submittedOrder.summary}
                {submittedOrder.total != null
                  ? ` · ${formatBdt(submittedOrder.total, locale)}`
                  : ''}
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm text-[#645847] dark:text-[#DED2B8]">
                {isBn
                  ? `ধন্যবাদ ${customerName}! আপনার অর্ডার আমরা পেয়েছি। দরকার হলে ${phone || customerEmail}-এ যোগাযোগ করব।`
                  : `Thank you, ${customerName}! Our team at orders@swordhall.tech has received your order (${submittedOrder.id}) and will follow up via ${phone || customerEmail} within 24 hours.`}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSubmittedOrder(null)}
                  className="btn-organic inline-flex min-h-[40px] items-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                >
                  {isBn ? 'আরেকটা অর্ডার দিন' : 'Place Another Order'}
                </button>
                <button
                  type="button"
                  onClick={onBackToShop}
                  className="btn-organic inline-flex min-h-[40px] items-center rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F7EFE0] hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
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
                <div className="flex items-center gap-2 rounded-lg border border-[#879A78]/35 bg-[#879A78]/12 px-3.5 py-2 text-xs text-[#244B37] dark:text-[#B8D1A8]">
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
                  className="rounded-lg bg-[#9B442E]/12 px-3.5 py-2.5 text-xs font-medium text-[#9B442E] dark:text-[#F3B59B]"
                >
                  {error}
                </p>
              )}

              {/* Department & Item Selection */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'কী ধরনের জিনিস অর্ডার করবেন? *' : 'Product Category *'}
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
                    className={inputClass}
                  >
                    {DEPARTMENT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {isBn ? opt.bn : opt.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'কয়টা লাগবে? *' : 'Quantity *'}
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
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>

              {orderType === 'product' && selectedProduct ? (
                <div className="space-y-4 rounded-xl border border-[#D4C3A3] bg-[#FFFFFF] p-4 dark:border-[#334137] dark:bg-[#161C18]">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                        {isBn ? 'কোন পণ্যটি চান? *' : 'Select Product *'}
                      </label>
                      <select
                        value={selectedProduct.id}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#F9F7F1] px-3 py-2 text-sm text-[#3B3328] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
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
                      <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                        {isBn ? 'ডিজাইন বা ফিনিশ *' : 'Variant / Finish *'}
                      </label>
                      <select
                        value={selectedVariant}
                        onChange={(e) => setSelectedVariant(e.target.value)}
                        className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#F9F7F1] px-3 py-2 text-sm text-[#3B3328] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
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

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4C3A3]/70 pt-3 text-xs dark:border-[#334137]">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedProduct.image}
                        alt={isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 rounded-md border border-[#D4C3A3] object-cover dark:border-[#334137]"
                      />
                      <div>
                        <p className="font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                          {isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                        </p>
                        <p className="text-[#736553] dark:text-[#B8AC96]">
                          {isBn ? selectedProduct.leadTimeBn : selectedProduct.leadTimeEn}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-[#244B37] tabular-nums dark:text-[#C99F61]">
                      {isBn ? 'আনুমানিক মোট দাম:' : 'Est. Total:'}{' '}
                      {formatBdt(estimatedTotalBdt || 0, locale)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? 'কী বানাতে চান, একটু বলুন *' : 'Custom Idea / Concept *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={ideaSummary}
                      onChange={(e) => setIdeaSummary(e.target.value)}
                      placeholder={
                        isBn
                          ? 'যেমন: দাদাবাড়ির উঠোনের ছোট মডেল বা নিজের গল্পের বই'
                          : 'e.g., Engraved wooden box + custom storybook'
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? 'কেমন মাপ বা রঙ চান? (ইচ্ছা হলে)' : 'Dimensions / Finish (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={dimensions}
                      onChange={(e) => setDimensions(e.target.value)}
                      placeholder={isBn ? 'যেমন: ৩০ × ২০ সেমি, সেগুন কাঠ' : 'e.g., 25 × 20 cm, dark teak'}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {/* Customer Contact */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'আপনার নাম *' : 'Customer Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isBn ? 'যেমন: ফারহানা রহমান' : 'e.g., Farhana Rahman'}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'মোবাইল / WhatsApp নম্বর *' : 'Phone / WhatsApp *'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'ইমেইল (রসিদ আর আপডেট পেতে)' : 'Email (Recommended for receipt)'}
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'কার জন্য বা কোন উপলক্ষে?' : 'Recipient / Occasion (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder={isBn ? 'যেমন: আয়ান (৬ বছর) বা জন্মদিনের উপহার' : 'e.g., Ayan (Age 6) or Anniversary'}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Delivery & Payment */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'ডেলিভারি কোথায় হবে? *' : 'Delivery Zone *'}
                  </label>
                  <select
                    value={deliveryZone}
                    onChange={(e) =>
                      setDeliveryZone(
                        e.target.value as 'dhaka' | 'nationwide' | 'international'
                      )
                    }
                    className={inputClass}
                  >
                    <option value="dhaka">
                      {isBn ? 'ঢাকার ভেতরে (৳৮০ · ৳৩,৫০০+ হলে ফ্রি)' : 'Inside Dhaka (৳80 · Free over ৳3,500)'}
                    </option>
                    <option value="nationwide">
                      {isBn ? 'ঢাকার বাইরে (৳১৫০)' : 'Outside Dhaka — Nationwide (৳150)'}
                    </option>
                    <option value="international">
                      {isBn ? 'বিদেশে পাঠাতে চাই (দাম জেনে নিন)' : 'International Shipping (Quote)'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'কীভাবে পেমেন্ট করবেন? *' : 'Preferred Payment Method *'}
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
                    className={inputClass}
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Bank Transfer">
                      {isBn ? 'ব্যাংক ট্রান্সফার' : 'Bank Transfer'}
                    </option>
                    <option value="Cash on Delivery">
                      {isBn ? 'পণ্য হাতে পেয়ে টাকা দেব (যেসব পণ্যে চালু আছে)' : 'Cash on Delivery (Ready items)'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                  {isBn ? 'ডেলিভারির ঠিকানা *' : 'Delivery Address *'}
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={isBn ? 'বাসা/হোল্ডিং, রোড, এলাকা, থানা, জেলা' : 'House, road, area & city'}
                  className={inputClass}
                />
              </div>

              {/* Personalization & Reference Images */}
              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                  {isBn
                    ? 'নাম, তারিখ বা অন্য কোনো বিশেষ কথা লিখুন'
                    : 'Personalization Details, Engraving Text & Notes'}
                </label>
                <textarea
                  rows={3}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder={
                    isBn
                      ? 'নাম, তারিখ, পছন্দের রঙ বা কবে ডেলিভারি চান—লিখে দিন...'
                      : 'Name to engrave, dedication message, preferred wood stain or target date...'
                  }
                  className="w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] p-3.5 text-sm text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]"
                />
              </div>

              <div>
                <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                  {isBn
                    ? 'নমুনা ছবি (সর্বোচ্চ ২টি — শুধু আপনার অর্ডারের কাজেই ব্যবহার হবে)'
                    : 'Reference Images (Up to 2 — private to your order)'}
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {referenceImages.length < 2 && (
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#B18A52] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#8B6735] hover:bg-[#B18A52]/10 dark:border-[#C99F61]/60 dark:bg-[#161C18] dark:text-[#C99F61]">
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
                      className="flex items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] p-1.5 pr-2.5 dark:border-[#334137] dark:bg-[#161C18]"
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.fileName}
                        className="h-9 w-9 rounded object-cover"
                      />
                      <span className="max-w-[120px] truncate text-xs text-[#645847] dark:text-[#DED2B8]">
                        {img.fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setReferenceImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`Remove ${img.fileName}`}
                        className="text-[#9B442E] hover:opacity-75 dark:text-[#F3B59B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] p-3.5 text-xs text-[#3B3328] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#DED2B8]">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#244B37] dark:accent-[#879A78]"
                />
                <span>
                  {isBn
                    ? 'অর্ডারের নিয়ম, কাস্টম কাজের ৫০% অগ্রিম আর ডিজাইন অনুমোদনের শর্তগুলো পড়ে সম্মতি দিচ্ছি।'
                    : 'I agree to Kathchorki order terms (studio review & confirmation before payment, plus up to 2 pre-production revisions for custom items).'}
                </span>
              </label>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-organic inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#244B37] px-6 py-2.5 text-sm font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] disabled:opacity-60 dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? isBn
                        ? 'জমা হচ্ছে...'
                        : 'Submitting Order...'
                      : orderType === 'product'
                      ? isBn
                        ? 'অর্ডার পাঠান'
                        : 'Submit Product Order'
                      : isBn
                      ? 'দাম জানতে পাঠান'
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
