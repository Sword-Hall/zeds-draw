import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  LogIn,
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
  signInWithGoogle,
} from '@/utils/firebase';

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
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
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
    if (!user || enriched.length === 0) return;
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

    const fullNotes = [
      `Payment: ${paymentMethod}`,
      `Zone: ${deliveryZone === 'dhaka' ? 'Dhaka' : 'Outside Dhaka'}`,
      `Phone: ${phone.trim()}`,
      `Address: ${address.trim()}`,
      `Total: ৳${total}`,
    ]
      .join(' | ')
      .slice(0, 980);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          parentName: customerName.trim(),
          childName: `${enriched.length} item(s) · ৳${total}`,
          storyTheme: summaryText,
          specialNotes: fullNotes,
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
      setConfirmedRef(data.order?.id || `KLP-${Date.now().toString(36).toUpperCase()}`);
      onClearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Order bag and checkout"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-[460px] flex-col border-l border-[#DDD0BC] bg-[#FAF5EC] shadow-2xl dark:border-[#3B2E26] dark:bg-[#251D18]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DDD0BC] px-6 py-4 dark:border-[#3B2E26]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#A95F43] dark:text-[#D6AD68]" aria-hidden="true" />
            <h2
              className={`text-lg font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5E4A3E] hover:bg-[#EFE3D0] dark:text-[#D7C8B5] dark:hover:bg-[#1B1512]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedRef ? (
            <div className="py-10 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-[#64765B] dark:text-[#9BB090]"
                aria-hidden="true"
              />
              <h3 className="font-display mt-4 text-xl text-[#2C1F18] dark:text-[#F4EBDD]">
                {isBn ? 'অর্ডার নিশ্চিত হয়েছে' : 'Order Received'}
              </h3>
              <p className="mt-2 text-xs text-[#6E5A4F] tabular-nums dark:text-[#B9A795]">
                {isBn ? 'রেফারেন্স নম্বর:' : 'Order Reference:'}{' '}
                <strong className="text-[#2C1F18] dark:text-[#F4EBDD]">{confirmedRef}</strong>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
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
                className="mt-6 inline-flex min-h-[40px] items-center rounded-lg bg-[#A95F43] px-5 py-2 text-xs font-medium text-[#FFFDF9]"
              >
                {isBn ? 'কেনাকাটা চালিয়ে যান' : 'Continue Browsing'}
              </button>
            </div>
          ) : enriched.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-lg text-[#2C1F18] dark:text-[#F4EBDD]">
                {isBn ? 'আপনার ব্যাগ এখন খালি' : 'Your bag is empty'}
              </p>
              <p className="mt-2 text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
                {isBn
                  ? 'শপ থেকে গল্পের বই, বাঁশের আলো বা কাঠের স্মৃতির বাক্স যোগ করুন।'
                  : 'Add handcrafted bamboo lighting, wooden boxes, or custom storybooks from the shop.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-[#DDD0BC] dark:divide-[#3B2E26]">
                {enriched.map(({ product, quantity, selectedOption, personalizationNote, idx }) => (
                  <li key={`${product!.id}-${idx}`} className="flex gap-3.5 py-4 first:pt-0">
                    <img
                      src={product!.image}
                      alt={isBn ? product!.nameBn : product!.nameEn}
                      className="h-18 w-18 shrink-0 rounded-lg border border-[#DDD0BC] object-cover dark:border-[#3B2E26]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#2C1F18] dark:text-[#F4EBDD]">
                        {isBn ? product!.nameBn : product!.nameEn}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6E5A4F] dark:text-[#B9A795]">
                        {selectedOption}
                      </p>
                      {personalizationNote && (
                        <p className="mt-1 text-xs italic text-[#64765B] dark:text-[#9BB090]">
                          “{personalizationNote}”
                        </p>
                      )}
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#DDD0BC] bg-[#FFFDF9] dark:border-[#3B2E26] dark:bg-[#1B1512]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, -1)}
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-[#49372D] dark:text-[#F4EBDD]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-xs font-medium tabular-nums">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, 1)}
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-[#49372D] dark:text-[#F4EBDD]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold tabular-nums text-[#2C1F18] dark:text-[#F4EBDD]">
                            {formatBdt(product!.priceBdt * quantity, locale)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(idx)}
                            aria-label="Remove item"
                            className="text-[#A95F43] hover:opacity-75"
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
              <div className="space-y-2 border-t border-b border-[#DDD0BC] py-4 text-xs dark:border-[#3B2E26]">
                <div className="flex justify-between text-[#5E4A3E] dark:text-[#D7C8B5]">
                  <span>{isBn ? 'পণ্যের মূল্য' : 'Subtotal'}</span>
                  <span className="font-medium tabular-nums">{formatBdt(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between text-[#5E4A3E] dark:text-[#D7C8B5]">
                  <span>
                    {isBn ? 'ডেলিভারি চার্জ' : 'Delivery'}
                    {freeShipping && (isBn ? ' (৳৩,৫০০+ ফ্রি)' : ' (Free over ৳3,500)')}
                  </span>
                  <span className="font-medium tabular-nums">{formatBdt(deliveryFee, locale)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold text-[#2C1F18] dark:text-[#F4EBDD]">
                  <span>{isBn ? 'সর্বমোট' : 'Total'}</span>
                  <span className="tabular-nums">{formatBdt(total, locale)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              {!user ? (
                <div className="rounded-xl border border-[#DDD0BC] bg-[#FFFDF9] p-4 text-center dark:border-[#3B2E26] dark:bg-[#1B1512]">
                  <p className="text-xs text-[#5E4A3E] dark:text-[#D7C8B5]">
                    {isBn
                      ? 'অর্ডার সম্পন্ন করতে আপনার গুগল অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
                      : 'Sign in with Google to confirm your order and receive updates.'}
                  </p>
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={async () => {
                      setIsSigningIn(true);
                      try {
                        await signInWithGoogle();
                      } catch {
                        setError('Google sign-in was cancelled.');
                      } finally {
                        setIsSigningIn(false);
                      }
                    }}
                    className="mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#A95F43] px-4 py-1.5 text-xs font-medium text-[#FFFDF9]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>{isBn ? 'Gmail দিয়ে সাইন ইন' : 'Sign In with Google'}</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCheckout} className="space-y-3.5">
                  {error && (
                    <p className="rounded-lg bg-[#A95F43]/15 px-3 py-2 text-xs text-[#8E4C34]">
                      {error}
                    </p>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                      {isBn ? 'গ্রাহকের নাম *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="min-h-[38px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 text-xs text-[#2C1F18] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                      {isBn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className="min-h-[38px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 text-xs text-[#2C1F18] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                      {isBn ? 'ডেলিভারি ঠিকানা *' : 'Delivery Address *'}
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={isBn ? 'বাড়ি, রোড, এলাকা ও জেলা' : 'House, road, area & city'}
                      className="w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] p-2.5 text-xs text-[#2C1F18] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                        {isBn ? 'এলাকা' : 'Delivery Zone'}
                      </label>
                      <select
                        value={deliveryZone}
                        onChange={(e) =>
                          setDeliveryZone(e.target.value as 'dhaka' | 'nationwide')
                        }
                        className="min-h-[38px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-2.5 text-xs text-[#2C1F18] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                      >
                        <option value="dhaka">{isBn ? 'ঢাকা (৳৮০)' : 'Dhaka (৳80)'}</option>
                        <option value="nationwide">
                          {isBn ? 'সারা দেশ (৳১৫০)' : 'Nationwide (৳150)'}
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                        {isBn ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) =>
                          setPaymentMethod(
                            e.target.value as 'bKash' | 'Nagad' | 'Bank' | 'COD'
                          )
                        }
                        className="min-h-[38px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-2.5 text-xs text-[#2C1F18] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                      >
                        <option value="bKash">bKash</option>
                        <option value="Nagad">Nagad</option>
                        <option value="Bank">{isBn ? 'ব্যাংক ট্রান্সফার' : 'Bank Transfer'}</option>
                        {!hasMadeToOrder && (
                          <option value="COD">
                            {isBn ? 'ক্যাশ অন ডেলিভারি' : 'Cash on Delivery'}
                          </option>
                        )}
                      </select>
                    </div>
                  </div>

                  {hasMadeToOrder && (
                    <p className="text-[11px] text-[#6E5A4F] dark:text-[#B9A795]">
                      {isBn
                        ? 'অর্ডারে তৈরি/পার্সোনালাইজড পণ্যের জন্য বিকাশ/নগদ বা ব্যাংক ট্রান্সফার প্রযোজ্য।'
                        : 'Personalized / made-to-order pieces require bKash, Nagad, or Bank confirmation.'}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-[44px] w-full rounded-lg bg-[#A95F43] px-5 py-2.5 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#8E4C34] disabled:opacity-60"
                  >
                    {isSubmitting
                      ? isBn
                        ? 'অর্ডার জমা হচ্ছে...'
                        : 'Placing Order...'
                      : isBn
                      ? `অর্ডার নিশ্চিত করুন · ${formatBdt(total, locale)}`
                      : `Place Order · ${formatBdt(total, locale)}`}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
