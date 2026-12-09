import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpenText,
  Check,
  Database,
  Mail,
  MessageCircle,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import {
  BookOrderRecord,
  EnquiryRecord,
  EnquiryStatus,
  OrderStatus,
  StoryRecord,
  StoredVoiceRecord,
} from '@/types/story';
import { auth, getAuthHeaders, onAuthStateChanged } from '@/utils/firebase';

interface ControlPanelProps {
  customStories: StoryRecord[];
  onRefreshData: () => Promise<void>;
  onBackToLibrary: () => void;
}

interface AdminComment {
  id: number;
  storyId: string;
  displayName: string;
  body: string;
  createdAt: string;
  parentId?: number;
}

interface AdminWisdomPost {
  id: string;
  type: 'ayat' | 'hadith';
  translation: string;
  source: string;
  authorName: string;
  createdAt: string;
}

interface AdminOverview {
  counts: {
    stories: number;
    wisdomPosts: number;
    comments: number;
    voices: number;
    orders?: number;
    enquiries?: number;
  };
  stats?: {
    storageMode: 'neon' | 'local';
    estimatedBytes: number;
    quotaBytes: number;
    membersCount: number;
  };
  recentWisdom: AdminWisdomPost[];
  recentComments: AdminComment[];
  recentOrders: BookOrderRecord[];
  recentEnquiries: EnquiryRecord[];
}

const OWNER_EMAIL = 'izuku.midoriya.genzi@gmail.com';

const ORDER_STAGE_OPTIONS: Array<{ id: OrderStatus; label: string }> = [
  { id: 'review', label: '1. Review' },
  { id: 'quoted', label: '2. Quoted' },
  { id: 'confirmed', label: '3. Confirmed' },
  { id: 'production', label: '4. Production' },
  { id: 'dispatched', label: '5. Dispatched' },
  { id: 'delivered', label: '6. Delivered' },
];

const ENQUIRY_STATUS_OPTIONS: Array<{ id: EnquiryStatus; label: string }> = [
  { id: 'open', label: 'Open' },
  { id: 'replied', label: 'Replied' },
  { id: 'resolved', label: 'Resolved' },
];

const EMPTY_OVERVIEW: AdminOverview = {
  counts: {
    stories: 0,
    wisdomPosts: 0,
    comments: 0,
    voices: 0,
    orders: 0,
    enquiries: 0,
  },
  recentWisdom: [],
  recentComments: [],
  recentOrders: [],
  recentEnquiries: [],
};

export function ControlPanel({
  customStories,
  onRefreshData,
  onBackToLibrary,
}: ControlPanelProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [allowedMembers, setAllowedMembers] = useState<string[]>([]);
  const [voices, setVoices] = useState<StoredVoiceRecord[]>([]);
  const [overview, setOverview] = useState<AdminOverview>(EMPTY_OVERVIEW);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [orderEdits, setOrderEdits] = useState<
    Record<string, { status: OrderStatus; adminNotes: string }>
  >({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [savingEnquiryId, setSavingEnquiryId] = useState<string | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const headers = await getAuthHeaders();
      const accessResponse = await fetch('/api/access', { headers });
      if (!accessResponse.ok) {
        setIsOwner(false);
        return;
      }
      const access = (await accessResponse.json()) as { isOwner?: boolean };
      setIsOwner(Boolean(access.isOwner));
      if (!access.isOwner) return;

      const [membersResponse, overviewResponse, voicesResponse] = await Promise.all([
        fetch('/api/admin/members', { headers }),
        fetch('/api/admin/overview', { headers }),
        fetch('/api/voices'),
      ]);
      if (!membersResponse.ok || !overviewResponse.ok || !voicesResponse.ok) {
        throw new Error('The admin console could not load all management data.');
      }
      const [membersData, overviewData, voicesData] = await Promise.all([
        membersResponse.json() as Promise<{ members?: string[] }>,
        overviewResponse.json() as Promise<AdminOverview>,
        voicesResponse.json() as Promise<{ savedVoices?: StoredVoiceRecord[] }>,
      ]);
      setAllowedMembers(
        (membersData.members ?? []).filter(
          (email) => email.toLowerCase() !== OWNER_EMAIL.toLowerCase()
        )
      );
      const orders = overviewData.recentOrders ?? [];
      setOverview({
        counts: overviewData.counts ?? EMPTY_OVERVIEW.counts,
        stats: overviewData.stats,
        recentWisdom: overviewData.recentWisdom ?? [],
        recentComments: overviewData.recentComments ?? [],
        recentOrders: orders,
        recentEnquiries: overviewData.recentEnquiries ?? [],
      });
      const initialEdits: Record<string, { status: OrderStatus; adminNotes: string }> = {};
      for (const order of orders) {
        initialEdits[order.id] = {
          status: order.status || 'review',
          adminNotes: order.adminNotes || '',
        };
      }
      setOrderEdits(initialEdits);
      setVoices(voicesData.savedVoices ?? []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load the admin console.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setIsOwner(false);
      setAllowedMembers([]);
      setVoices([]);
      setOverview(EMPTY_OVERVIEW);
      setIsLoading(false);
      return;
    }
    void loadAdminData();
  }, [user, loadAdminData]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return overview.recentOrders;
    return overview.recentOrders.filter(
      (o) => (o.status || 'review') === orderStatusFilter
    );
  }, [overview.recentOrders, orderStatusFilter]);

  const handleAddMember = async (event: FormEvent) => {
    event.preventDefault();
    const email = newMemberEmail.trim().toLowerCase();
    if (!email) return;
    setIsSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/admin/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { email?: string; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not accept this publisher.');
      setAllowedMembers((current) => Array.from(new Set([...current, data.email || email])));
      setNewMemberEmail('');
      setStatusMessage(`${email} can now publish stories.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not accept this publisher.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveMember = async (email: string) => {
    setConfirmKey(null);
    setErrorMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/admin/members', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not remove this publisher.');
      setAllowedMembers((current) =>
        current.filter((member) => member.toLowerCase() !== email.toLowerCase())
      );
      setStatusMessage(`${email} can no longer publish stories.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not remove this publisher.');
    }
  };

  const handleUpdateOrder = async (orderId: string) => {
    const draft = orderEdits[orderId];
    if (!draft) return;
    setSavingOrderId(orderId);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          status: draft.status,
          adminNotes: draft.adminNotes,
        }),
      });
      const data = (await response.json()) as { order?: BookOrderRecord; error?: string };
      if (!response.ok || !data.order) {
        throw new Error(data.error || 'Could not update order.');
      }
      setOverview((prev) => ({
        ...prev,
        recentOrders: prev.recentOrders.map((o) =>
          o.id === orderId ? data.order! : o
        ),
      }));
      setStatusMessage(`Order ${orderId} updated to "${draft.status}".`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not update order.');
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleUpdateEnquiryStatus = async (enquiryId: string, status: EnquiryStatus) => {
    setSavingEnquiryId(enquiryId);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`/api/enquiries/${encodeURIComponent(enquiryId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json()) as { enquiry?: EnquiryRecord; error?: string };
      if (!response.ok || !data.enquiry) {
        throw new Error(data.error || 'Could not update enquiry.');
      }
      setOverview((prev) => ({
        ...prev,
        recentEnquiries: prev.recentEnquiries.map((item) =>
          item.id === enquiryId ? data.enquiry! : item
        ),
      }));
      setStatusMessage(`Enquiry ${enquiryId} marked as ${status}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not update enquiry.');
    } finally {
      setSavingEnquiryId(null);
    }
  };

  const moderate = async (endpoint: string, successMessage: string) => {
    setConfirmKey(null);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(endpoint, { method: 'DELETE', headers });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || 'The item could not be removed.');
      setStatusMessage(successMessage);
      await loadAdminData();
      await onRefreshData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'The item could not be removed.');
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-8 dark:border-[#2A343D] dark:bg-[#182026]">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
          <h1 className="font-display mt-4 text-2xl text-[#1F2421] dark:text-[#F2EFE9]">
            Owner Control Console
          </h1>
          <p className="font-prose mt-2 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
            Sign in with the project owner Google account to manage orders, enquiries, publishers, stories, wisdom posts, and audio.
          </p>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E2DDD3] px-4 py-2 text-sm dark:border-[#2A343D]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Storyhouse
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-20 text-center text-sm text-[#5C635E]">
        Verifying owner access and loading controls...
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-8 dark:border-[#2A343D] dark:bg-[#182026]">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#9A3412] dark:text-[#FBBF24]" aria-hidden="true" />
          <h1 className="font-display mt-4 text-2xl text-[#1F2421] dark:text-[#F2EFE9]">
            Owner access only
          </h1>
          <p className="font-prose mt-2 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
            {user.email || 'This account'} is not the project owner. Accepted publishers can publish stories, but cannot access administrative controls.
          </p>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E2DDD3] px-4 py-2 text-sm dark:border-[#2A343D]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Storyhouse
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-6 dark:border-[#2A343D]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B5E43] dark:text-[#4CA882]">
            <ShieldCheck className="h-4 w-4" /> Owner-only backend controls
          </div>
          <h1 className="font-display mt-2 text-3xl text-[#1F2421] dark:text-[#F2EFE9]">
            Kolpona Studio Control Console
          </h1>
          <p className="mt-1 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
            Signed in as {user.email || OWNER_EMAIL}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-medium dark:border-[#2A343D] dark:bg-[#182026]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-medium dark:border-[#2A343D] dark:bg-[#182026]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Storyhouse
          </button>
        </div>
      </div>

      {statusMessage && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-[#1B5E43]/30 bg-[#1B5E43]/5 px-4 py-3 text-sm text-[#1B5E43] dark:text-[#4CA882]"
        >
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-[#9A3412]/30 bg-[#9A3412]/5 px-4 py-3 text-sm text-[#9A3412] dark:text-[#FBBF24]"
        >
          {errorMessage}
        </p>
      )}

      <section aria-label="Application overview" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          {
            label: 'Orders & requests',
            value: overview.counts.orders ?? overview.recentOrders.length,
            icon: PackageCheck,
          },
          {
            label: 'Customer enquiries',
            value: overview.counts.enquiries ?? overview.recentEnquiries.length,
            icon: Mail,
          },
          { label: 'Custom stories', value: overview.counts.stories, icon: BookOpenText },
          { label: 'Community wisdom', value: overview.counts.wisdomPosts, icon: Database },
          { label: 'Comments & replies', value: overview.counts.comments, icon: MessageCircle },
          { label: 'Voice recordings', value: overview.counts.voices, icon: Volume2 },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-[#E2DDD3] bg-white p-4 dark:border-[#2A343D] dark:bg-[#182026]"
          >
            <Icon className="h-4 w-4 text-[#1B5E43] dark:text-[#4CA882]" />
            <p className="mt-3 text-xs text-[#787F7A] dark:text-[#88929A]">{label}</p>
            <p className="font-display mt-1 text-2xl font-semibold text-[#1F2421] tabular-nums dark:text-[#F2EFE9]">
              {value}
            </p>
          </div>
        ))}
      </section>

      {/* Orders Management (6-Stage Workflow) */}
      <section className="mb-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
              Orders & Custom Commissions ({overview.recentOrders.length})
            </h2>
            <p className="mt-0.5 text-xs text-[#5C635E] dark:text-[#A7B0B7]">
              Workflow: Review → Quote → Confirm → Production → Dispatch → Delivered
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setOrderStatusFilter('all')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                orderStatusFilter === 'all'
                  ? 'bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]'
                  : 'border border-[#E2DDD3] text-[#5C635E] dark:border-[#2A343D] dark:text-[#A7B0B7]'
              }`}
            >
              All ({overview.recentOrders.length})
            </button>
            {ORDER_STAGE_OPTIONS.map((stage) => {
              const cnt = overview.recentOrders.filter(
                (o) => (o.status || 'review') === stage.id
              ).length;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setOrderStatusFilter(stage.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    orderStatusFilter === stage.id
                      ? 'bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]'
                      : 'border border-[#E2DDD3] text-[#5C635E] dark:border-[#2A343D] dark:text-[#A7B0B7]'
                  }`}
                >
                  {stage.label.replace(/^\d+\.\s/, '')} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No orders in this stage.</p>
        ) : (
          <ul className="space-y-4">
            {filteredOrders.map((order) => {
              const edit = orderEdits[order.id] || {
                status: order.status || 'review',
                adminNotes: order.adminNotes || '',
              };
              const deleteKey = `order:${order.id}`;
              return (
                <li
                  key={order.id}
                  className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-4 dark:border-[#2A343D] dark:bg-[#11161B]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded bg-[#E2DDD3]/70 px-2 py-0.5 font-mono font-semibold text-[#1F2421] dark:bg-[#2A343D] dark:text-[#F2EFE9]">
                          {order.id}
                        </span>
                        <span className="rounded bg-[#1B5E43]/10 px-2 py-0.5 font-medium text-[#1B5E43] dark:text-[#4CA882]">
                          {order.orderType === 'product' ? 'Product Order' : 'Custom Commission'}
                        </span>
                        {order.department && (
                          <span className="text-[#5C635E] dark:text-[#A7B0B7]">
                            {order.department}
                          </span>
                        )}
                        {order.notificationStatus && (
                          <span className="text-[11px] text-[#787F7A]">
                            · Team alert: {order.notificationStatus}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
                        {order.storyTheme}
                        {order.quantity && order.quantity > 1 ? ` × ${order.quantity}` : ''}
                        {order.estimatedTotalBdt != null
                          ? ` · ৳${order.estimatedTotalBdt.toLocaleString()}`
                          : ''}
                      </p>

                      <p className="mt-1 text-xs text-[#5C635E] dark:text-[#A7B0B7]">
                        <strong>{order.parentName}</strong>
                        {order.phone ? ` · ${order.phone}` : ''}
                        {order.customerEmail && order.customerEmail !== 'phone-only-customer'
                          ? ` · ${order.customerEmail}`
                          : ''}
                      </p>

                      {(order.deliveryAddress || order.paymentMethod) && (
                        <p className="mt-1 text-xs text-[#5C635E] dark:text-[#A7B0B7]">
                          {order.paymentMethod ? `Payment: ${order.paymentMethod}` : ''}
                          {order.paymentMethod && order.deliveryAddress ? ' · ' : ''}
                          {order.deliveryAddress ? `Delivery: ${order.deliveryAddress}` : ''}
                        </p>
                      )}

                      {order.specialNotes && (
                        <p className="mt-1.5 text-xs text-[#343A36] dark:text-[#D6DADD]">
                          {order.specialNotes}
                        </p>
                      )}

                      {order.childImages && order.childImages.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {order.childImages.map((img, idx) => (
                            <img
                              key={`${order.id}-img-${idx}`}
                              src={img.dataUrl}
                              alt={img.fileName}
                              className="h-14 w-14 rounded-md border border-[#E2DDD3] object-cover dark:border-[#2A343D]"
                            />
                          ))}
                        </div>
                      )}

                      <p className="mt-1.5 text-[11px] text-[#787F7A]">
                        Submitted {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      {confirmKey === deleteKey ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void moderate(
                                `/api/orders/${encodeURIComponent(order.id)}`,
                                'Order deleted.'
                              )
                            }
                            className="rounded-md bg-[#9A3412] px-2.5 py-1 text-xs font-medium text-white"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(null)}
                            className="rounded-md border border-[#E2DDD3] px-2.5 py-1 text-xs dark:border-[#2A343D]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmKey(deleteKey)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Lifecycle Stage & Admin Notes Editor */}
                  <div className="mt-3 flex flex-col gap-2 border-t border-[#E2DDD3] pt-3 sm:flex-row sm:items-center dark:border-[#2A343D]">
                    <select
                      value={edit.status}
                      onChange={(e) =>
                        setOrderEdits((prev) => ({
                          ...prev,
                          [order.id]: {
                            ...edit,
                            status: e.target.value as OrderStatus,
                          },
                        }))
                      }
                      aria-label={`Order status for ${order.id}`}
                      className="min-h-[36px] rounded-lg border border-[#E2DDD3] bg-white px-2.5 text-xs font-medium text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
                    >
                      {ORDER_STAGE_OPTIONS.map((stage) => (
                        <option key={stage.id} value={stage.id}>
                          {stage.label}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={edit.adminNotes}
                      onChange={(e) =>
                        setOrderEdits((prev) => ({
                          ...prev,
                          [order.id]: {
                            ...edit,
                            adminNotes: e.target.value,
                          },
                        }))
                      }
                      placeholder="Quote amount, courier tracking ID, or internal studio note..."
                      className="min-h-[36px] flex-1 rounded-lg border border-[#E2DDD3] bg-white px-3 text-xs text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
                    />

                    <button
                      type="button"
                      disabled={savingOrderId === order.id}
                      onClick={() => void handleUpdateOrder(order.id)}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-[#1B5E43] px-3.5 text-xs font-medium text-white disabled:opacity-50 dark:bg-[#4CA882] dark:text-[#11161B]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {savingOrderId === order.id ? 'Saving...' : 'Save Stage'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Customer Enquiries & Support */}
      <section className="mb-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
          Customer Enquiries & Support ({overview.recentEnquiries.length})
        </h2>
        {overview.recentEnquiries.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No customer enquiries received yet.</p>
        ) : (
          <ul className="space-y-3">
            {overview.recentEnquiries.map((enquiry) => {
              const delKey = `enquiry:${enquiry.id}`;
              return (
                <li
                  key={enquiry.id}
                  className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-4 dark:border-[#2A343D] dark:bg-[#11161B]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded bg-[#E2DDD3]/70 px-2 py-0.5 font-mono font-semibold text-[#1F2421] dark:bg-[#2A343D] dark:text-[#F2EFE9]">
                          {enquiry.id}
                        </span>
                        <span className="rounded bg-[#1B5E43]/10 px-2 py-0.5 font-medium text-[#1B5E43] dark:text-[#4CA882]">
                          {enquiry.routedEmail}
                        </span>
                        {enquiry.orderRef && (
                          <span className="text-[#5C635E] dark:text-[#A7B0B7]">
                            Order Ref: {enquiry.orderRef}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
                        {enquiry.subject}
                      </p>
                      <p className="mt-1 text-xs text-[#5C635E] dark:text-[#A7B0B7]">
                        From <strong>{enquiry.name}</strong> ({enquiry.email}
                        {enquiry.phone ? ` · ${enquiry.phone}` : ''})
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#343A36] dark:text-[#D6DADD]">
                        {enquiry.message}
                      </p>
                      <p className="mt-1.5 text-[11px] text-[#787F7A]">
                        {new Date(enquiry.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={enquiry.status}
                        disabled={savingEnquiryId === enquiry.id}
                        onChange={(e) =>
                          void handleUpdateEnquiryStatus(
                            enquiry.id,
                            e.target.value as EnquiryStatus
                          )
                        }
                        aria-label={`Enquiry status for ${enquiry.id}`}
                        className="min-h-[34px] rounded-lg border border-[#E2DDD3] bg-white px-2.5 text-xs font-medium text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
                      >
                        {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      {confirmKey === delKey ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              void moderate(
                                `/api/enquiries/${encodeURIComponent(enquiry.id)}`,
                                'Enquiry deleted.'
                              )
                            }
                            className="rounded-md bg-[#9A3412] px-2.5 py-1 text-xs font-medium text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(null)}
                            className="rounded-md border border-[#E2DDD3] px-2 py-1 text-xs dark:border-[#2A343D]"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmKey(delKey)}
                          aria-label="Delete enquiry"
                          className="rounded-lg p-1.5 text-[#9A3412] hover:bg-[#9A3412]/5 dark:text-[#FBBF24]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mb-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-[#1B5E43] dark:text-[#4CA882]" />
          <h2 className="font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
            Accepted story publishers
          </h2>
        </div>
        <p className="mb-4 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
          Only you and the addresses listed here can publish stories. These members do not get admin or moderation access. Maximum: 10 accepted publishers.
        </p>
        <form
          onSubmit={(event) => void handleAddMember(event)}
          className="mb-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="email"
            value={newMemberEmail}
            onChange={(event) => setNewMemberEmail(event.target.value)}
            placeholder="person@example.com"
            required
            className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 text-sm text-[#1F2421] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1B5E43] px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-[#4CA882] dark:text-[#11161B]"
          >
            <UserPlus className="h-4 w-4" /> Accept publisher
          </button>
        </form>
        {allowedMembers.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No additional publishers accepted.</p>
        ) : (
          <ul className="space-y-2">
            {allowedMembers.map((email) => {
              const memberKey = `member:${email}`;
              return (
                <li
                  key={email}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2.5 text-sm dark:border-[#2A343D] dark:bg-[#11161B]"
                >
                  <span className="break-all text-[#1F2421] dark:text-[#F2EFE9]">{email}</span>
                  {confirmKey === memberKey ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleRemoveMember(email)}
                        className="rounded bg-[#9A3412] px-2.5 py-1 text-xs font-medium text-white"
                      >
                        Confirm Revoke
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmKey(null)}
                        className="rounded border border-[#E2DDD3] px-2 py-1 text-xs dark:border-[#2A343D]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmKey(memberKey)}
                      className="text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]"
                    >
                      Revoke publishing
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
          <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
            Community Ayats & Hadith posts
          </h2>
          {overview.recentWisdom.length === 0 ? (
            <p className="text-sm text-[#787F7A]">No community submissions yet.</p>
          ) : (
            <ul className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
              {overview.recentWisdom.map((post) => {
                const wKey = `wisdom:${post.id}`;
                return (
                  <li
                    key={post.id}
                    className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-3.5 dark:border-[#2A343D] dark:bg-[#11161B]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1B5E43] dark:text-[#4CA882]">
                          {post.type} · {post.authorName}
                        </p>
                        <p className="mt-1 text-sm text-[#1F2421] dark:text-[#F2EFE9]">
                          {post.translation}
                        </p>
                        <p className="mt-1 text-xs text-[#787F7A]">{post.source}</p>
                      </div>
                      {confirmKey === wKey ? (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void moderate(
                                `/api/admin/wisdom/${encodeURIComponent(post.id)}`,
                                'Community post removed.'
                              )
                            }
                            className="rounded bg-[#9A3412] px-2 py-1 text-xs text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(null)}
                            className="rounded border border-[#E2DDD3] px-2 py-1 text-xs dark:border-[#2A343D]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmKey(wKey)}
                          aria-label="Remove community post"
                          className="rounded-lg p-2 text-[#9A3412] hover:bg-[#9A3412]/5 dark:text-[#FBBF24]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
          <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
            Recent comments & replies
          </h2>
          {overview.recentComments.length === 0 ? (
            <p className="text-sm text-[#787F7A]">No discussions yet.</p>
          ) : (
            <ul className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
              {overview.recentComments.map((comment) => {
                const cKey = `comment:${comment.id}`;
                return (
                  <li
                    key={comment.id}
                    className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-3.5 dark:border-[#2A343D] dark:bg-[#11161B]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
                          {comment.displayName} {comment.parentId ? '· reply' : '· comment'}
                        </p>
                        <p className="mt-1 break-words text-sm text-[#343A36] dark:text-[#D6DADD]">
                          {comment.body}
                        </p>
                        <p className="mt-1 truncate text-[11px] text-[#787F7A]">
                          On {comment.storyId}
                        </p>
                      </div>
                      {confirmKey === cKey ? (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void moderate(
                                `/api/admin/comments/${comment.id}`,
                                'Comment removed.'
                              )
                            }
                            className="rounded bg-[#9A3412] px-2 py-1 text-xs text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(null)}
                            className="rounded border border-[#E2DDD3] px-2 py-1 text-xs dark:border-[#2A343D]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmKey(cKey)}
                          aria-label="Remove comment"
                          className="rounded-lg p-2 text-[#9A3412] hover:bg-[#9A3412]/5 dark:text-[#FBBF24]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-2 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
          Storage and service health
        </h2>
        {overview.stats ? (
          <>
            <p className="text-sm text-[#5C635E] dark:text-[#A7B0B7]">
              Storage mode:{' '}
              <strong>
                {overview.stats.storageMode === 'neon'
                  ? 'Persistent Neon database'
                  : 'Local development storage'}
              </strong>
            </p>
            <p className="mt-1 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
              Estimated database usage:{' '}
              {(overview.stats.estimatedBytes / (1024 * 1024)).toFixed(2)} MB /{' '}
              {(overview.stats.quotaBytes / (1024 * 1024)).toFixed(0)} MB
            </p>
            <p className="mt-1 text-xs text-[#787F7A]">
              Accepted publishers: {Math.max(0, overview.stats.membersCount - 1)} · Quota figures are provider-side reference limits, not billing guarantees.
            </p>
          </>
        ) : (
          <p className="text-sm text-[#787F7A]">Storage usage is not available.</p>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
          Published stories ({customStories.length})
        </h2>
        {customStories.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No custom stories have been published.</p>
        ) : (
          <ul className="divide-y divide-[#E2DDD3] dark:divide-[#2A343D]">
            {customStories.map((story) => {
              const sKey = `story:${story.id}`;
              return (
                <li
                  key={story.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2421] dark:text-[#F2EFE9]">
                      {story.title}
                    </p>
                    <p className="text-xs text-[#787F7A]">
                      {story.authorName} · {story.chapters.length} chapters
                    </p>
                  </div>
                  {confirmKey === sKey ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void moderate(
                            `/api/stories/${encodeURIComponent(story.id)}`,
                            'Story deleted.'
                          )
                        }
                        className="rounded bg-[#9A3412] px-2.5 py-1 text-xs text-white"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmKey(null)}
                        className="rounded border border-[#E2DDD3] px-2 py-1 text-xs dark:border-[#2A343D]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmKey(sKey)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
          Voice recordings ({voices.length})
        </h2>
        {voices.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No saved recordings.</p>
        ) : (
          <ul className="divide-y divide-[#E2DDD3] dark:divide-[#2A343D]">
            {voices.map((voice) => {
              const vKey = `voice:${voice.id}`;
              return (
                <li
                  key={voice.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2421] dark:text-[#F2EFE9]">
                      {voice.label}
                    </p>
                    <p className="text-xs text-[#787F7A]">
                      {voice.narratorName} · {(voice.fileSize / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                  {confirmKey === vKey ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void moderate(
                            `/api/voices/${encodeURIComponent(voice.id)}`,
                            'Voice recording deleted.'
                          )
                        }
                        className="rounded bg-[#9A3412] px-2.5 py-1 text-xs text-white"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmKey(null)}
                        className="rounded border border-[#E2DDD3] px-2 py-1 text-xs dark:border-[#2A343D]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmKey(vKey)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="mt-6 text-xs leading-relaxed text-[#787F7A] dark:text-[#88929A]">
        Admin access is checked by the server on every management endpoint. Approved publishers can create stories but cannot approve other people, delete community content, or access this console.
      </p>
    </div>
  );
}
