/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';
import {
  DEFAULT_OWNER_EMAIL,
  listAllowedMembers,
  addAllowedMemberRecord,
  removeAllowedMemberRecord,
} from '../storage.ts';

export const OWNER_EMAIL = DEFAULT_OWNER_EMAIL;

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

/**
 * Initializes Firebase Admin SDK with service account credentials if configured,
 * or falls back to Application Default Credentials / Project ID.
 */
function initFirebaseAdmin() {
  if (getApps().length > 0) {
    return getApp();
  }

  // 1. Check for explicit GOOGLE_APPLICATION_CREDENTIALS service account key file
  const serviceAccountFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (serviceAccountFile) {
    const resolvedPath = path.isAbsolute(serviceAccountFile)
      ? serviceAccountFile
      : path.resolve(process.cwd(), serviceAccountFile);

    if (fs.existsSync(resolvedPath)) {
      try {
        return initializeApp({
          credential: cert(resolvedPath),
          projectId,
        });
      } catch (err) {
        console.warn(
          '[auth.ts] Error loading service account from GOOGLE_APPLICATION_CREDENTIALS:',
          err
        );
      }
    } else {
      console.warn(
        `[auth.ts] GOOGLE_APPLICATION_CREDENTIALS was set to "${serviceAccountFile}", but file was not found.`
      );
    }
  }

  // 2. Application Default Credentials (when deployed on GCP / Cloud Run)
  try {
    return initializeApp({
      credential: applicationDefault(),
      projectId,
    });
  } catch {
    // 3. Fallback: Initialize with projectId for public key ID token verification
    return initializeApp(projectId ? { projectId } : {});
  }
}

const adminApp = initFirebaseAdmin();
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

export async function addAllowedMember(email: string): Promise<string[]> {
  return addAllowedMemberRecord(email);
}

export async function removeAllowedMember(email: string): Promise<string[]> {
  return removeAllowedMemberRecord(email);
}

export async function getAllowedMembers(): Promise<string[]> {
  return listAllowedMembers();
}

export async function isAllowedMember(email?: string): Promise<boolean> {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  if (lower === OWNER_EMAIL.toLowerCase()) return true;
  try {
    const members = await listAllowedMembers();
    return members.some((m) => m.toLowerCase() === lower);
  } catch {
    return false;
  }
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
    const isPublisher = isOwner || (await isAllowedMember(email));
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
 * Middleware: Requires the owner or an accepted publisher.
 */
export async function requirePublisher(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const user = await verifyTokenFromRequest(req);
  if (!user) {
    res.status(401).json({
      error: 'Please sign in with Google before publishing a story.',
    });
    return;
  }
  if (!user.isPublisher) {
    res.status(403).json({
      error: 'Only the owner and accepted publishers can publish stories.',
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
