/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';
import { getAcceptedMemberEmails } from '../storage.ts';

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
  isPublisher: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

const configuredMembers = new Set(
  (process.env.ACCEPTED_MEMBER_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
);

export async function isAllowedMember(email?: string): Promise<boolean> {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  if (lower === OWNER_EMAIL.toLowerCase() || configuredMembers.has(lower)) {
    return true;
  }
  const acceptedMembers = await getAcceptedMemberEmails();
  return acceptedMembers.includes(lower);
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
    const isPublisher = isOwner || await isAllowedMember(email);
    const isAdmin = isOwner;

    return {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name,
      picture: decoded.picture,
      isOwner,
      isAdmin,
      isPublisher,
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
 * Middleware: Requires the owner or a member explicitly accepted to publish stories.
 */
export async function requirePublisher(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const user = await verifyTokenFromRequest(req);
  if (!user) {
    res.status(401).json({
      error: 'Please sign in with your Google account before publishing.',
    });
    return;
  }
  if (!user.isPublisher) {
    res.status(403).json({
      error: 'Story publishing is limited to the owner and accepted publishers.',
    });
    return;
  }
  req.user = user;
  next();
}

/**
 * Middleware: Requires the project owner. Used for granting/revoking access and moderation.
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
