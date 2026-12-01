import axios from 'axios';

/**
 * Check whether Meta WhatsApp Cloud API credentials are configured.
 */
export function isWhatsAppConfigured(): boolean {
  const token = (process.env.WHATSAPP_API_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();

  return Boolean(
    token &&
    phoneNumberId &&
    token !== 'your_whatsapp_token_here' &&
    phoneNumberId !== 'your_phone_number_id_here'
  );
}

/**
 * Format and normalize phone numbers for WhatsApp Cloud API.
 * WhatsApp requires international format without '+' (e.g., 919876543210 for India).
 */
export function normalizeWhatsAppNumber(rawPhone: string): string {
  // Strip non-digit characters
  let digits = rawPhone.replace(/\D/g, '');

  // Handle Indian numbers starting with 0 (e.g. 07483809306 -> 917483809306)
  if (digits.startsWith('0') && digits.length === 11) {
    digits = '91' + digits.slice(1);
  } else if (digits.length === 10) {
    // Default 10-digit Indian mobile number
    digits = '91' + digits;
  }

  return digits;
}

/**
 * Send OTP via Meta WhatsApp Cloud API.
 * Uses template if WHATSAPP_OTP_TEMPLATE_NAME is defined, or direct text message.
 */
export async function sendWhatsAppOtp(to: string, otp: string): Promise<boolean> {
  const targetNumber = normalizeWhatsAppNumber(to);

  if (!isWhatsAppConfigured()) {
    console.warn(`[WHATSAPP NOTICE] WhatsApp API credentials not set. Demo OTP for +${targetNumber}: ${otp}`);
    return false;
  }

  const token = (process.env.WHATSAPP_API_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const templateName = (process.env.WHATSAPP_OTP_TEMPLATE_NAME || '').trim();
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v19.0';
  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  try {
    let payload: any;

    if (templateName) {
      // Send as pre-approved WhatsApp Authentication/Utility Template
      payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: targetNumber,
        type: 'template',
        template: {
          name: templateName,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en_US' },
          components: [
            {
              type: 'body',
              parameters: [
                {
                  type: 'text',
                  text: otp,
                },
              ],
            },
            {
              type: 'button',
              sub_type: 'url',
              index: '0',
              parameters: [
                {
                  type: 'text',
                  text: otp,
                },
              ],
            },
          ],
        },
      };
    } else {
      // Send as interactive/session text message
      payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: targetNumber,
        type: 'text',
        text: {
          preview_url: false,
          body: `*U THINK Verification Code*\n\nYour one-time password (OTP) is: *${otp}*\n\nValid for 5 minutes. Do not share this code with anyone.`,
        },
      };
    }

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    const messageId = response.data?.messages?.[0]?.id;
    console.log(`[WHATSAPP OTP SENT] MessageId: ${messageId} | Recipient: +${targetNumber} | OTP: ${otp}`);
    return true;
  } catch (err: any) {
    const errorDetails = err.response?.data?.error || err.message;
    console.error(`[WHATSAPP OTP ERROR] Failed to send OTP to +${targetNumber}:`, errorDetails);
    return false;
  }
}

/**
 * Send WhatsApp notification (e.g. Welcome message, Profile saved, Roadmaps, Exam Alerts).
 */
export async function sendWhatsAppNotification(
  to: string,
  messageText: string,
  templateName?: string,
  parameters?: string[]
): Promise<boolean> {
  const targetNumber = normalizeWhatsAppNumber(to);

  if (!isWhatsAppConfigured()) {
    console.warn(`[WHATSAPP NOTICE] WhatsApp API credentials not configured. Notification not sent to +${targetNumber}`);
    return false;
  }

  const token = (process.env.WHATSAPP_API_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v19.0';
  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  try {
    let payload: any;

    if (templateName) {
      payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: targetNumber,
        type: 'template',
        template: {
          name: templateName,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en_US' },
          components: parameters && parameters.length > 0 ? [
            {
              type: 'body',
              parameters: parameters.map(p => ({ type: 'text', text: p })),
            }
          ] : [],
        },
      };
    } else {
      payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: targetNumber,
        type: 'text',
        text: {
          preview_url: false,
          body: messageText,
        },
      };
    }

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    const messageId = response.data?.messages?.[0]?.id;
    console.log(`[WHATSAPP NOTIFICATION SENT] MessageId: ${messageId} | Recipient: +${targetNumber}`);
    return true;
  } catch (err: any) {
    const errorDetails = err.response?.data?.error || err.message;
    console.error(`[WHATSAPP NOTIFICATION ERROR] Failed to send to +${targetNumber}:`, errorDetails);
    return false;
  }
}
