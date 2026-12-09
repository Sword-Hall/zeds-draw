/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const KOLPONA_ROUTING_EMAILS = {
  orders: process.env.KOLPONA_ORDERS_EMAIL?.trim() || 'orders@swordhall.tech',
  general: 'hello@swordhall.tech',
  partnership: 'business@swordhall.tech',
  support: 'support@swordhall.tech',
} as const;

export interface NotificationPayload {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
}

/**
 * Dispatches internal & customer notifications via Resend when RESEND_API_KEY is configured,
 * or via an optional webhook URL (KOLPONA_NOTIFY_WEBHOOK_URL).
 * Always fails safely after the database record has already been persisted.
 */
export async function sendNotificationEmail(
  payload: NotificationPayload
): Promise<'sent' | 'logged' | 'failed'> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromAddress =
    process.env.KOLPONA_NOTIFY_FROM?.trim() ||
    'Kolpona Studio <orders@swordhall.tech>';
  const webhookUrl = process.env.KOLPONA_NOTIFY_WEBHOOK_URL?.trim();

  if (resendKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [payload.to],
          reply_to: payload.replyTo || undefined,
          subject: payload.subject,
          text: payload.text,
        }),
      });
      if (!response.ok) {
        console.warn('[notify] Resend returned non-2xx:', response.status);
        return 'failed';
      }
      return 'sent';
    } catch (err) {
      console.warn('[notify] Resend dispatch error:', err);
      return 'failed';
    }
  }

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return response.ok ? 'sent' : 'failed';
    } catch (err) {
      console.warn('[notify] Webhook dispatch error:', err);
      return 'failed';
    }
  }

  console.info(
    `[notify] Notification recorded for ${payload.to}: ${payload.subject}`
  );
  return 'logged';
}
