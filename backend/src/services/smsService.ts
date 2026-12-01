import twilio from 'twilio';
import axios from 'axios';

/**
 * Check whether Twilio credentials are configured.
 */
export function isTwilioConfigured(): boolean {
  const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
  const authToken = process.env.TWILIO_AUTH_TOKEN || '';
  const twilioPhone = process.env.TWILIO_PHONE_NUMBER || '';

  return Boolean(
    accountSid &&
    authToken &&
    twilioPhone &&
    accountSid !== 'your_twilio_account_sid' &&
    authToken !== 'your_twilio_auth_token' &&
    twilioPhone !== 'your_twilio_phone_number'
  );
}

/**
 * Check whether Fast2SMS credentials are configured.
 */
export function isFast2SmsConfigured(): boolean {
  const fast2smsKey = (process.env.FAST2SMS_API_KEY || '').trim();
  return Boolean(
    fast2smsKey &&
    fast2smsKey !== 'your_fast2sms_api_key'
  );
}

/**
 * Send an SMS to user phone number using configured provider.
 * Supports Fast2SMS (Indian numbers) & Twilio.
 */
export async function sendSms(to: string, body: string, otpOnly?: string): Promise<boolean> {
  // Extract clean 10-digit Indian phone number
  const cleanDigits = to.replace(/\D/g, '').replace(/^91/, '').slice(-10);
  // Extract 6-digit OTP number
  const otpCode = otpOnly || body.match(/\b\d{6}\b/)?.[0] || body.replace(/\D/g, '').slice(0, 6);

  // 1. Try Fast2SMS (for Indian numbers)
  if (isFast2SmsConfigured() && cleanDigits.length === 10) {
    const fast2smsKey = (process.env.FAST2SMS_API_KEY || '').trim();
    try {
      const response = await axios.post(
        'https://www.fast2sms.com/dev/bulkV2',
        {
          route: 'otp',
          variables_values: otpCode,
          numbers: cleanDigits,
        },
        {
          headers: {
            authorization: fast2smsKey,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      if (response.data?.return === true) {
        console.log(`[FAST2SMS DELIVERED] Successfully dispatched OTP ${otpCode} to +91${cleanDigits}`);
        return true;
      } else {
        console.warn(`[FAST2SMS RESPONSE]`, response.data);
        if (response.data?.message) {
          // If returned an array of messages or single string
          return response.data?.status_code === 200 || response.data?.return === true;
        }
      }
    } catch (err: any) {
      console.error('[FAST2SMS ERROR]', err.response?.data || err.message);
    }
  }

  // 2. Try Twilio
  if (isTwilioConfigured()) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
    const authToken = process.env.TWILIO_AUTH_TOKEN || '';
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER || '';

    try {
      const client = twilio(accountSid, authToken);
      const msg = await client.messages.create({
        body,
        from: twilioPhone,
        to: to.startsWith('+') ? to : `+91${to}`,
      });
      console.log(`[TWILIO SMS SENT] SID: ${msg.sid} | To: ${to}`);
      return true;
    } catch (err: any) {
      console.error(`[TWILIO SMS ERROR] Failed to send to ${to}:`, err.message || err);
    }
  }

  // If no SMS provider succeeded
  console.warn(
    `[SMS NOTICE] Fast2SMS/Twilio delivery attempt finished for ${to}. OTP: ${otpCode}`
  );
  return false;
}
