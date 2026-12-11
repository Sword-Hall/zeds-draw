import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AppLocale, CartItem } from '@/types/story';
import { formatBdt, KOLPONA_PRODUCTS } from '@/data/kolponaData';
import {
  auth,
  getAuthHeaders,
  onAuthStateChanged,
} from '@/utils/firebase';
import { syncOrderToGoogleWorkspace } from '@/utils/googleSync';

interface KolponaCartDrawerProps {
  isOpen: boolean;
  locale: AppLocale;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
}

export function KolponaCartDrawer({
  isOpen,
  locale,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: KolponaCartDrawerProps) {
  const isBn = locale === 'bn';
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'dhaka' | 'nationwide'>('dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Bank' | 'COD'>('bKash');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  if (!isOpen) return null;

  const enriched = items
    .map((item, idx) => ({
      ...item,
      idx,
      product: KOLPONA_PRODUCTS.find((p) => p.id === item.productId),
    }))
    .filter((entry) => Boolean(entry.product));

  const subtotal = enriched.reduce(
    (sum, entry) => sum + (entry.product?.priceBdt || 0) * entry.quantity,
    0
  );
  const freeShipping = subtotal >= 3500;
  const deliveryFee =
    enriched.length === 0 ? 0 : freeShipping ? 0 : deliveryZone === 'dhaka' ? 80 : 150;
  const total = subtotal + deliveryFee;

  const hasMadeToOrder = enriched.some(
    (entry) => entry.product?.availability === 'made-to-order'
  );

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (enriched.length === 0) return;
    setError(null);
    setIsSubmitting(true);

    const summaryText = enriched
      .map(
        (entry) =>
          `${entry.quantity}x ${entry.product!.nameEn} (${entry.selectedOption})${
            entry.personalizationNote ? ` [Note: ${entry.personalizationNote}]` : ''
          }`
      )
      .join('; ')
      .slice(0, 155);

    const totalQty = enriched.reduce((sum, entry) => sum + entry.quantity, 0);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          orderType: 'product',
          customerName: customerName.trim(),
          childName: `${enriched.length} item(s) · ৳${total}`,
          phone: phone.trim(),
          customerEmail: customerEmail.trim(),
          department: enriched[0]?.product?.department || 'Kolpona Bag',
          productName: summaryText,
          quantity: totalQty,
          personalizationDetails: summaryText,
          deliveryAddress: address.trim(),
          deliveryZone: deliveryZone === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka',
          paymentMethod,
          estimatedTotalBdt: total,
          agreedTerms: true,
          childImages: [],
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: { id: string };
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not place order.');
      }
      const orderId = data.order?.id || `KLP-${Date.now().toString(36).toUpperCase()}`;
      setConfirmedRef(orderId);
      onClearCart();
      void syncOrderToGoogleWorkspace({
        id: orderId,
        orderType: 'product',
        parentName: customerName.trim(),
        childName: `${enriched.length} item(s)`,
        storyTheme: summaryText,
        customerEmail: customerEmail.trim(),
        phone: phone.trim(),
        estimatedTotalBdt: total,
        paymentMethod,
        specialNotes: summaryText,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const compactInputClass =
    'min-h-[38px] w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 text-xs text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Order bag and checkout"
      className="fixed inset-0 z-50 flex justify-end bg-[#161C18]/55 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-[460px] flex-col border-l border-[#D4C3A3] bg-[#F9F7F1] shadow-2xl dark:border-[#334137] dark:bg-[#1E2620]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4C3A3] px-6 py-4 dark:border-[#334137]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#244B37] dark:text-[#C99F61]" aria-hidden="true" />
            <h2
              className={`text-lg font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'আপনার অর্ডার ব্যাগ' : 'Your Order Bag'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedRef(null);
              onClose();
            }}
            aria-label="Close bag"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#645847] hover:bg-[#F1ECE1] dark:text-[#DED2B8] dark:hover:bg-[#161C18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedRef ? (
            <div className="py-10 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-[#244B37] dark:text-[#879A78]"
                aria-hidden="true"
              />
              <h3 className="font-display mt-4 text-xl text-[#244B37] dark:text-[#F0E5C9]">
                {isBn ? 'অর্ডার চলে এসেছে!' : 'Order Received'}
              </h3>
              <p className="mt-2 text-xs text-[#736553] tabular-nums dark:text-[#B8AC96]">
                {isBn ? 'অর্ডার নম্বর:' : 'Order Reference:'}{' '}
                <strong className="text-[#3B3328] dark:text-[#F0E5C9]">{confirmedRef}</strong>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#645847] dark:text-[#DED2B8]">
                {isBn
                  ? `আমাদের টিম শীঘ্রই ${phone || user?.email}-এ কল বা মেসেজের মাধ্যমে ${paymentMethod} পেমেন্ট ও ডেলিভারি নিশ্চিত করবে।`
                  : `Our team will confirm stock/personalization and share ${paymentMethod} payment instructions to ${phone || user?.email} shortly.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedRef(null);
                  onClose();
                }}
                className="btn-organic mt-6 inline-flex min-h-[40px] items-center rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F7EFE0] hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
              >
                {isBn ? 'শপ ঘুরে দেখুন' : 'Continue Browsing'}
              </button>
            </div>
          ) : enriched.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-lg text-[#244B37] dark:text-[#F0E5C9]">
                {isBn ? 'অর্ডার ব্যাগে এখনো কিছু নেই' : 'Your bag is empty'}
              </p>
              <p className="mt-2 text-sm text-[#645847] dark:text-[#DED2B8]">
                {isBn
                  ? 'শপ থেকে পছন্দের গল্পের বই, বাঁশের ল্যাম্প বা কাঠের গিফট বক্স ব্যাগে যোগ করুন।'
                  : 'Add handcrafted bamboo lighting, wooden boxes, or custom storybooks from the shop.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-[#D4C3A3] dark:divide-[#334137]">
                {enriched.map(({ product, quantity, selectedOption, personalizationNote, idx }) => (
                  <li key={`${product!.id}-${idx}`} className="flex gap-3.5 py-4 first:pt-0">
                    <img
                      src={product!.image}
                      alt={isBn ? product!.nameBn : product!.nameEn}
                      referrerPolicy="no-referrer"
                      className="h-18 w-18 shrink-0 rounded-lg border border-[#D4C3A3] object-cover dark:border-[#334137]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                        {isBn ? product!.nameBn : product!.nameEn}
                      </p>
                      <p className="mt-0.5 text-xs text-[#736553] dark:text-[#B8AC96]">
                        {selectedOption}
                      </p>
                      {personalizationNote && (
                        <p className="mt-1 text-xs italic text-[#516446] dark:text-[#879A78]">
                          “{personalizationNote}”
                        </p>
                      )}
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#D4C3A3] bg-[#FFFFFF] dark:border-[#334137] dark:bg-[#161C18]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, -1)}
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-[#3B3328] dark:text-[#F0E5C9]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-xs font-medium tabular-nums text-[#3B3328] dark:text-[#F0E5C9]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, 1)}
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-[#3B3328] dark:text-[#F0E5C9]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold tabular-nums text-[#244B37] dark:text-[#F0E5C9]">
                            {formatBdt(product!.priceBdt * quantity, locale)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(idx)}
                            aria-label="Remove item"
                            className="text-[#9B442E] hover:opacity-75 dark:text-[#F3B59B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <div className="space-y-2 border-t border-b border-[#D4C3A3] py-4 text-xs dark:border-[#334137]">
                <div className="flex justify-between text-[#645847] dark:text-[#DED2B8]">
                  <span>{isBn ? 'পণ্যের দাম' : 'Subtotal'}</span>
                  <span className="font-medium tabular-nums">{formatBdt(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between text-[#645847] dark:text-[#DED2B8]">
                  <span>
                    {isBn ? 'ডেলিভারি খরচ' : 'Delivery'}
                    {freeShipping && (isBn ? ' (৳৩,৫০০+ ফ্রি)' : ' (Free over ৳3,500)')}
                  </span>
                  <span className="font-medium tabular-nums">{formatBdt(deliveryFee, locale)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold text-[#244B37] dark:text-[#F0E5C9]">
                  <span>{isBn ? 'মোট' : 'Total'}</span>
                  <span className="tabular-nums">{formatBdt(total, locale)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3.5">
                {error && (
                  <p className="rounded-lg bg-[#9B442E]/12 px-3 py-2 text-xs text-[#9B442E] dark:text-[#F3B59B]">
                    {error}
                  </p>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'আপনার নাম *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={compactInputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className={compactInputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? 'ইমেইল (ইচ্ছা হলে)' : 'Email (Optional)'}
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={compactInputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'ডেলিভারির ঠিকানা *' : 'Delivery Address *'}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={isBn ? 'বাসা/হোল্ডিং, রোড, ডেলিভারি এলাকা, থানা, জেলা' : 'House, road, area & city'}
                    className="w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] p-2.5 text-xs text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? 'ডেলিভারি এলাকা' : 'Delivery Zone'}
                    </label>
                    <select
                      value={deliveryZone}
                      onChange={(e) =>
                        setDeliveryZone(e.target.value as 'dhaka' | 'nationwide')
                      }
                      className={compactInputClass}
                    >
                      <option value="dhaka">{isBn ? 'ঢাকা (৳৮০)' : 'Dhaka (৳80)'}</option>
                      <option value="nationwide">
                        {isBn ? 'ঢাকার বাইরে (৳১৫০)' : 'Nationwide (৳150)'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? 'পেমেন্ট কীভাবে করবেন?' : 'Payment Method'}
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as 'bKash' | 'Nagad' | 'Bank' | 'COD'
                        )
                      }
                      className={compactInputClass}
                    >
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Bank">{isBn ? 'ব্যাংক ট্রান্সফার' : 'Bank Transfer'}</option>
                      {!hasMadeToOrder && (
                        <option value="COD">
                          {isBn ? 'পণ্য হাতে পেয়ে টাকা দেব' : 'Cash on Delivery'}
                        </option>
                      )}
                    </select>
                  </div>
                </div>

                {hasMadeToOrder && (
                  <p className="text-[11px] text-[#736553] dark:text-[#B8AC96]">
                    {isBn
                      ? 'অর্ডার পেলে বানানো বা নিজের মতো করে তৈরি পণ্যের জন্য বিকাশ, নগদ বা ব্যাংক ট্রান্সফারে পেমেন্ট করতে হবে।'
                      : 'Personalized / made-to-order pieces require bKash, Nagad, or Bank confirmation.'}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-organic min-h-[44px] w-full rounded-lg bg-[#244B37] px-5 py-2.5 text-sm font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] disabled:opacity-60 dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                >
                  {isSubmitting
                    ? isBn
                      ? 'অর্ডার পাঠানো হচ্ছে...'
                      : 'Placing Order...'
                    : isBn
                    ? `অর্ডার নিশ্চিত করুন · ${formatBdt(total, locale)}`
                    : `Place Order · ${formatBdt(total, locale)}`}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
