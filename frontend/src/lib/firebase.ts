import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  UserCredential
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase safely (prevent duplicate app errors in Vite HMR)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

/**
 * Check if Firebase is properly configured with real credentials
 */
export function isFirebaseConfigured(): boolean {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  return Boolean(
    apiKey &&
    apiKey !== 'your_firebase_api_key' &&
    projectId &&
    projectId !== 'your_project_id'
  );
}

/**
 * Sets up an invisible reCAPTCHA verifier for Firebase Phone Auth.
 * @param containerId The DOM element id (default 'recaptcha-container')
 */
export function setupRecaptcha(containerId = 'recaptcha-container'): RecaptchaVerifier {
  if (typeof window === 'undefined') return null as any;

  // Clear previous verifier if any exists
  const win = window as any;
  if (win._recaptchaVerifier) {
    try {
      win._recaptchaVerifier.clear();
    } catch {
      // ignore
    }
  }

  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: () => {
      // reCAPTCHA solved — will proceed with signInWithPhoneNumber
    },
    'expired-callback': () => {
      console.warn('[Firebase Auth] reCAPTCHA expired, please try again.');
    },
  });

  win._recaptchaVerifier = verifier;
  return verifier;
}

/**
 * Send OTP to a phone number using Firebase Phone Auth.
 * Uses: await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier)
 */
export async function firebaseSendOtp(
  phoneNumber: string,
  verifier?: RecaptchaVerifier
): Promise<ConfirmationResult> {
  const recaptchaVerifier = verifier || setupRecaptcha('recaptcha-container');
  // Send OTP via Firebase Phone Auth
  const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
  return confirmationResult;
}

/**
 * Verify OTP using Firebase confirmationResult.
 * Uses: const result = await confirmationResult.confirm(otp)
 */
export async function firebaseVerifyOtp(
  confirmationResult: ConfirmationResult,
  otp: string
): Promise<UserCredential> {
  // Verify OTP via Firebase Phone Auth
  const result = await confirmationResult.confirm(otp);
  return result;
}

export { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult };
export default app;
