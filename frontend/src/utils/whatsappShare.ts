/**
 * Helper to build and launch WhatsApp share links without requiring Meta WhatsApp Cloud API.
 * Uses universal wa.me & api.whatsapp.com protocols.
 */

export interface ShareableProfile {
  name?: string;
  email?: string;
  phoneNumber?: string;
  classLevel?: string;
  qualification?: string;
  board?: string;
  stream?: string;
  subgroup?: string;
  degree?: string;
  specialization?: string;
  targetExam?: string;
  careerGoal?: string;
  city?: string;
  state?: string;
  profileStrength?: number;
  languages?: string[];
  interests?: string[];
  [key: string]: any;
}

export function buildProfileWhatsAppMessage(profile: ShareableProfile): string {
  const name = profile.name || 'Student';
  const qual = profile.qualification || profile.classLevel || profile.degree || 'Student';
  const branch = [profile.stream, profile.subgroup, profile.specialization].filter(Boolean).join(' - ') || 'General';
  const goal = profile.targetExam || profile.careerGoal || 'Higher Education & Career Planning';
  const location = [profile.city, profile.state].filter(Boolean).join(', ');
  const strength = profile.profileStrength ? `${profile.profileStrength}%` : 'Complete';

  const lines = [
    `🎓 *U-THINK Student Profile*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `Hello! I am registered on *U-THINK* (AI-Based Personalized Career Guidance).`,
    ``,
    `👤 *Name:* ${name}`,
    `📚 *Qualification:* ${qual}`,
    `🔬 *Stream / Branch:* ${branch}`,
    `🎯 *Career Goal / Target:* ${goal}`,
    profile.email ? `📧 *Email:* ${profile.email}` : '',
    profile.phoneNumber ? `📱 *Mobile:* ${profile.phoneNumber}` : '',
    location ? `📍 *Location:* ${location}` : '',
    `⭐ *Profile Status:* ${strength}`,
    ``,
    `✅ *My U-THINK profile has been created successfully!*`,
    `🔗 Explore Career Roadmaps: https://uthink.app`,
  ].filter(Boolean);

  return lines.join('\n');
}

/**
 * Open WhatsApp with pre-filled profile message.
 * @param profile User profile data
 * @param recipientPhone Optional target phone number (e.g. parent, counselor, or own number)
 */
export function openWhatsAppProfileShare(profile: ShareableProfile, recipientPhone?: string) {
  const message = buildProfileWhatsAppMessage(profile);
  const encodedText = encodeURIComponent(message);

  let url = '';
  if (recipientPhone && recipientPhone.replace(/\D/g, '').length >= 7) {
    const cleanPhone = recipientPhone.replace(/\D/g, '');
    url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
  } else {
    // Universal share to any chat or status
    url = `https://api.whatsapp.com/send?text=${encodedText}`;
  }

  // Open in new tab or native WhatsApp app on mobile
  window.open(url, '_blank', 'noopener,noreferrer');
}
