import React, { useState } from 'react';
import { ShareableProfile, openWhatsAppProfileShare } from '../utils/whatsappShare';

interface WhatsAppShareButtonProps {
  profile: ShareableProfile;
  variant?: 'primary' | 'secondary' | 'compact' | 'icon-only';
  customPhone?: string;
  className?: string;
  label?: string;
}

export const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  profile,
  variant = 'primary',
  customPhone,
  className = '',
  label = 'Send Profile to WhatsApp',
}) => {
  const [copied, setCopied] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openWhatsAppProfileShare(profile, customPhone);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const whatsappIcon = (
    <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.301-.15-1.782-.879-2.057-.98-.276-.1-.477-.15-.678.15-.2.301-.778.98-.954 1.18-.175.201-.351.226-.652.075-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.501-1.786-1.677-2.087-.175-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.175.2-.301.301-.502.101-.201.05-.376-.025-.526-.075-.15-.678-1.635-.929-2.239-.244-.589-.493-.509-.678-.519l-.578-.01c-.201 0-.527.075-.803.376-.276.301-1.054 1.03-1.054 2.511s1.079 2.912 1.23 3.113c.15.201 2.123 3.242 5.143 4.547.718.311 1.279.497 1.716.636.723.23 1.381.197 1.901.12.579-.087 1.782-.728 2.033-1.431.251-.703.251-1.305.176-1.431-.076-.126-.277-.201-.578-.351zm-5.462 7.618a10.02 10.02 0 0 1-5.118-1.401l-.367-.218-3.805.998 1.016-3.71-.24-.381A10.016 10.016 0 0 1 12.01 2c5.534 0 10.02 4.486 10.02 10.02 0 5.535-4.486 10-10.02 10zm0-18.037c-4.42 0-8.017 3.597-8.017 8.017 0 1.41.368 2.784 1.066 3.992l.164.285-.634 2.316 2.37-.621.276.164a7.994 7.994 0 0 0 4.775 1.481c4.42 0 8.017-3.597 8.017-8.017 0-4.42-3.597-8.017-8.017-8.017z" />
    </svg>
  );

  if (variant === 'icon-only') {
    return (
      <button
        type="button"
        onClick={handleClick}
        title="Send Profile to WhatsApp"
        className={`p-2.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all shadow-sm active:scale-95 ${className}`}
      >
        {whatsappIcon}
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 hover:border-transparent transition-all active:scale-95 ${className}`}
      >
        {whatsappIcon}
        <span>{copied ? 'WhatsApp Opened!' : label}</span>
      </button>
    );
  }

  if (variant === 'secondary') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-300/80 hover:border-emerald-400 transition-all shadow-sm active:scale-95 ${className}`}
      >
        {whatsappIcon}
        <span>{copied ? 'WhatsApp Opened!' : label}</span>
      </button>
    );
  }

  // Default Primary Variant
  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all transform active:scale-95 ${className}`}
    >
      {whatsappIcon}
      <span>{copied ? 'Opening WhatsApp...' : label}</span>
    </button>
  );
};
