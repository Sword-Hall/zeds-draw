/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { auth, googleProvider } from './firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

let cachedGoogleAccessToken: string | null = null;

function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function encodeBase64UrlUtf8(str: string): string {
  return encodeBase64Utf8(str)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function getGoogleAccessToken(): Promise<string | null> {
  if (cachedGoogleAccessToken) return cachedGoogleAccessToken;
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedGoogleAccessToken = credential.accessToken;
      return cachedGoogleAccessToken;
    }
  } catch (err) {
    console.warn('Google sign-in for workspace sync cancelled or failed:', err);
  }
  return null;
}

export async function syncOrderToGoogleWorkspace(order: {
  id: string;
  orderType: string;
  parentName: string;
  childName: string;
  storyTheme: string;
  customerEmail: string;
  phone?: string;
  estimatedTotalBdt?: number;
  paymentMethod?: string;
  specialNotes?: string;
}) {
  try {
    const token = await getGoogleAccessToken();
    if (!token) return;

    let spreadsheetId =
      localStorage.getItem('kathchorki_google_sheet_id') ||
      localStorage.getItem('kolpona_google_sheet_id');
    if (!spreadsheetId) {
      const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          properties: { title: 'Kathchorki Studio Orders & Enquiries' },
          sheets: [
            { properties: { title: 'Orders' } },
            { properties: { title: 'Enquiries' } },
          ],
        }),
      });
      if (createRes.ok) {
        const sheetData = await createRes.json();
        spreadsheetId = sheetData.spreadsheetId;
        if (spreadsheetId) {
          localStorage.setItem('kathchorki_google_sheet_id', spreadsheetId);
          await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Orders!A1:I1?valueInputOption=USER_ENTERED`,
            {
              method: 'PUT',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                values: [[
                  'Date', 'Order ID', 'Type', 'Customer Name', 'Email', 'Phone', 'Theme / Product', 'Total BDT', 'Notes'
                ]],
              }),
            }
          );
        }
      }
    }

    if (spreadsheetId) {
      await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Orders!A1:append?valueInputOption=USER_ENTERED`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            values: [[
              new Date().toISOString(),
              order.id,
              order.orderType,
              order.parentName,
              order.customerEmail,
              order.phone || '—',
              order.storyTheme,
              order.estimatedTotalBdt ?? '—',
              order.specialNotes || '—',
            ]],
          }),
        }
      );
    }

    const emailBody = [
      `New Kathchorki Order: ${order.id}`,
      `Type: ${order.orderType}`,
      `Customer Name: ${order.parentName}`,
      `Email: ${order.customerEmail}`,
      `Phone: ${order.phone || '—'}`,
      `Item / Theme: ${order.storyTheme}`,
      `Estimated Total: ৳${order.estimatedTotalBdt ?? '—'}`,
      `Payment Method: ${order.paymentMethod || '—'}`,
      `Notes: ${order.specialNotes || '—'}`,
    ].join('\r\n');

    const utf8Subject = `=?utf-8?B?${encodeBase64Utf8(`[Kathchorki Order ${order.id}] ${order.storyTheme}`)}?=`;
    const messageLines = [
      'To: izuku.midoriya.genzi@gmail.com',
      `Reply-To: ${order.customerEmail}`,
      `Subject: ${utf8Subject}`,
      'Content-Type: text/plain; charset=utf-8',
      'MIME-Version: 1.0',
      '',
      emailBody,
    ].join('\r\n');

    const raw = encodeBase64UrlUtf8(messageLines);

    await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    });
  } catch (err) {
    console.warn('Google Workspace sync error:', err);
  }
}

export async function syncEnquiryToGoogleWorkspace(enquiry: {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
}) {
  try {
    const token = await getGoogleAccessToken();
    if (!token) return;

    const spreadsheetId =
      localStorage.getItem('kathchorki_google_sheet_id') ||
      localStorage.getItem('kolpona_google_sheet_id');
    if (spreadsheetId) {
      await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Enquiries!A1:append?valueInputOption=USER_ENTERED`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            values: [[
              new Date().toISOString(),
              enquiry.id,
              enquiry.topic,
              enquiry.name,
              enquiry.email,
              enquiry.message,
            ]],
          }),
        }
      );
    }

    const emailBody = [
      `New Kathchorki Enquiry: ${enquiry.id}`,
      `Topic: ${enquiry.topic}`,
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `Message: ${enquiry.message}`,
    ].join('\r\n');

    const utf8Subject = `=?utf-8?B?${encodeBase64Utf8(`[Kathchorki Enquiry] ${enquiry.topic} - ${enquiry.name}`)}?=`;
    const messageLines = [
      'To: izuku.midoriya.genzi@gmail.com',
      `Reply-To: ${enquiry.email}`,
      `Subject: ${utf8Subject}`,
      'Content-Type: text/plain; charset=utf-8',
      'MIME-Version: 1.0',
      '',
      emailBody,
    ].join('\r\n');

    const raw = encodeBase64UrlUtf8(messageLines);

    await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    });
  } catch (err) {
    console.warn('Google Workspace enquiry sync error:', err);
  }
}
