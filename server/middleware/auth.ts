/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';

export const OWNER_EMAIL = 'izuku.midoriya.genzi@gmail.com';

// Resolve project ID from firebase-applet-config.json or environment
let projectId = process.env.FIREBASE_PROJECT_ID;
try {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      projectId = parsed.projectId;
    }
  }
} catch {
  // Ignore filesystem read errors and fall back to env
}

// Initialize Firebase Admin SDK for token verification (needs no IAM)
const adminApp =
  getApps().length > 0 ? getApp() : initializeApp(projectId ? { projectId } : {});

export const adminAuth = getAuth(adminApp);

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
  isOwner: boolean;
  isAdmin: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

// In-memory / server-side allowed member emails (starts with owner)
const serverAllowedMembers = new Set<string>([OWNER_EMAIL.toLowerCase()]);

export function addAllowedMember(email: string) {
  if (email && email.trim()) {
    serverAllowedMembers.add(email.trim().toLowerCase());
  }
}

export function removeAllowedMember(email: string) {
  const lower = email.trim().toLowerCase();
  if (lower !== OWNER_EMAIL.toLowerCase()) {
    serverAllowedMembers.delete(lower);
  }
}

export function getAllowedMembers(): string[] {
  return Array.from(serverAllowedMembers);
}

export function isAllowedMember(email?: string): boolean {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  if (lower === OWNER_EMAIL.toLowerCase()) return true;
  return serverAllowedMembers.has(lower);
}

/**
 * Verifies Firebase ID Token from Authorization: Bearer <token>
 */
export async function verifyTokenFromRequest(
  req: Request
): Promise<AuthenticatedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email;
    const isOwner = Boolean(
      email && email.toLowerCase() === OWNER_EMAIL.toLowerCase()
    );
    const isAdmin = isOwner || isAllowedMember(email);

    return {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name,
      picture: decoded.picture,
      isOwner,
      isAdmin,
    };
  } catch (err) {
    console.warn(
      '[auth.ts] Token verification failed:',
      err instanceof Error ? err.message : err
    );
    return null;
  }
}

/**
 * Middleware: Requires a valid Firebase ID token. Rejects unauthenticated requests with 401.
 */
export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const user = await verifyTokenFromRequest(req);
  if (!user) {
    res.status(401).json({
      error: 'Authentication required. Please sign in with your Google account.',
    });
    return;
  }

  req.user = user;
  next();
}

/**
 * Middleware: Requires the user to be the owner or an allowed administrator. Rejects with 401 or 403.
 */
export async function requireOwnerOrAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const user = await verifyTokenFromRequest(req);
  if (!user) {
    res.status(401).json({
      error: 'Authentication required. Please sign in with your Google account.',
    });
    return;
  }

  if (!user.isAdmin) {
    res.status(403).json({
      error: 'Forbidden: You do not have administrative privileges to perform this action.',
    });
    return;
  }

  req.user = user;
  next();
}


/**
 * Middleware: Requires the project owner. Used for granting/revoking admin access.
 */
export async function requireOwner(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const user = await verifyTokenFromRequest(req);
  if (!user) {
    res.status(401).json({
      error: 'Authentication required. Please sign in with the owner account.',
    });
    return;
  }
  if (!user.isOwner) {
    res.status(403).json({
      error: 'Forbidden: Only the project owner can manage administrator access.',
    });
    return;
  }
  req.user = user;
  next();
}

/**
 * Middleware: Extracts user identity if a Bearer token is provided, but continues if not.
 */
export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const user = await verifyTokenFromRequest(req);
  if (user) {
    req.user = user;
  }
  next();
}
