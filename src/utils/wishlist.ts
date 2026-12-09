import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { WishlistItem, WishlistItemKind } from '@/types/story';
import { db, handleFirestoreError, OperationType } from '@/utils/firebase';

export const WISHLIST_STORAGE_KEY = 'kolpona_wishlist_v1';
export const MAX_WISHLIST_ITEMS = 100;

export function sanitizeIdSegment(raw: string, maxLen = 120): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, maxLen);
  return cleaned || 'item';
}

export function buildWishlistKey(kind: WishlistItemKind, itemId: string): string {
  const safeId = sanitizeIdSegment(itemId, 110);
  return `${kind}__${safeId}`;
}

export function sanitizeWishlistItem(item: WishlistItem): WishlistItem {
  const kind: WishlistItemKind = item.kind === 'story' ? 'story' : 'product';
  const itemId = sanitizeIdSegment(item.itemId, 120);
  const key = buildWishlistKey(kind, itemId);
  const addedAt = (item.addedAt || new Date().toISOString()).slice(0, 40);
  const selectedOption = item.selectedOption?.trim().slice(0, 120);
  const personalizationNote = item.personalizationNote?.trim().slice(0, 300);

  const clean: WishlistItem = {
    key,
    kind,
    itemId,
    addedAt: addedAt.length >= 10 ? addedAt : new Date().toISOString(),
  };

  if (selectedOption) {
    clean.selectedOption = selectedOption;
  }
  if (personalizationNote) {
    clean.personalizationNote = personalizationNote;
  }
  return clean;
}

export function loadLocalWishlist(): WishlistItem[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is WishlistItem => Boolean(entry && typeof entry.itemId === 'string'))
      .map(sanitizeWishlistItem)
      .slice(0, MAX_WISHLIST_ITEMS);
  } catch {
    return [];
  }
}

export function saveLocalWishlist(items: WishlistItem[]): void {
  try {
    localStorage.setItem(
      WISHLIST_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_WISHLIST_ITEMS))
    );
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchCloudWishlist(uid: string): Promise<WishlistItem[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const q = query(collection(db, 'users', uid, 'wishlist'), limit(MAX_WISHLIST_ITEMS));
    const snap = await getDocs(q);
    const results: WishlistItem[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Partial<WishlistItem>;
      if (data && typeof data.itemId === 'string') {
        results.push(
          sanitizeWishlistItem({
            key: data.key || docSnap.id,
            kind: data.kind === 'story' ? 'story' : 'product',
            itemId: data.itemId,
            selectedOption: data.selectedOption,
            personalizationNote: data.personalizationNote,
            addedAt: data.addedAt || new Date().toISOString(),
          })
        );
      }
    });
    results.sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt));
    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudWishlistItem(
  uid: string,
  item: WishlistItem
): Promise<void> {
  const clean = sanitizeWishlistItem(item);
  const path = `users/${uid}/wishlist/${clean.key}`;
  try {
    await setDoc(doc(db, 'users', uid, 'wishlist', clean.key), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCloudWishlistItem(
  uid: string,
  key: string
): Promise<void> {
  const safeKey = sanitizeIdSegment(key, 128);
  const path = `users/${uid}/wishlist/${safeKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishlist', safeKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearCloudWishlist(
  uid: string,
  keys: string[]
): Promise<void> {
  if (keys.length === 0) return;
  const path = `users/${uid}/wishlist`;
  try {
    const batch = writeBatch(db);
    for (const key of keys.slice(0, MAX_WISHLIST_ITEMS)) {
      const safeKey = sanitizeIdSegment(key, 128);
      batch.delete(doc(db, 'users', uid, 'wishlist', safeKey));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
