import { useEffect, useRef, useState } from 'react';
import { Check, Clock, Copy, Mail, Phone } from 'lucide-react';
import {
  CONTACT_CONTENT,
  type ContactLang,
} from '../data/contactContent';
import { useSiteContent } from '../context/SiteContentContext';
import { BramFooter } from './BramFooter';
import { SocialLinks } from './SocialLinks';

export interface ContactPageProps {
  lang: ContactLang;
  onActionNotice?: (message: string) => void;
}

function buildWhatsAppUrl(intlPhone: string, message: string): string {
  const digits = intlPhone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

function copyWithTextareaFallback(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);

  const selection = document.getSelection();
  const prevRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }

  document.body.removeChild(textarea);
  if (prevRange && selection) {
    selection.removeAllRanges();
    selection.addRange(prevRange);
  }
  return ok;
}

export function ContactPage({ lang, onActionNotice }: ContactPageProps) {
  const { content } = useSiteContent();
  const base = CONTACT_CONTENT[lang];
  const live = content[lang].contact;
  const emailAddress = content.shared.email;
  const t = {
    ...base,
    hero: live.hero,
    reception: live.reception,
    tips: live.tips,
    whatsappMessage: live.whatsappMessage,
    channels: {
      ...base.channels,
      ...live.channels,
      phones: [
        {
          id: 'primary',
          label: live.channels.phone1Label,
          local: content.shared.phone1Local,
          intl: content.shared.phone1Intl,
        },
        {
          id: 'secondary',
          label: live.channels.phone2Label,
          local: content.shared.phone2Local,
          intl: content.shared.phone2Intl,
        },
      ],
    },
  };
  const isArabic = lang === 'ar';

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopy(key: string, value: string, notice: string) {
    let ok = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      ok = copyWithTextareaFallback(value);
    }
    if (ok) {
      setCopiedKey(key);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        copyTimerRef.current = null;
      }, 2200);
      onActionNotice?.(notice);
    } else {
      onActionNotice?.(value);
    }
  }

  return (
    <div
      id="contact-page"
      dir={t.dir}
      className="w-full overflow-x-clip bg-white text-[#232427]"
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* 1. TYPOGRAPHIC HERO — Pure white canvas, direct WhatsApp & Call buttons */}
      <section className="bg-white px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10 md:pt-18 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-[1140px]">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309] sm:text-[13.5px]">
              {t.hero.kicker}
            </p>

            <h1
              className="mt-4 font-bold tracking-tight text-[#232427]"
              style={{
                fontSize: 'clamp(2rem, 4vw, 3.35rem)',
                lineHeight: isArabic ? 1.28 : 1.14,
                textWrap: 'balance',
              }}
            >
              {t.hero.title}
            </h1>

            <span
              aria-hidden="true"
              className="mt-6 h-[2px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#BD7F01] to-transparent sm:w-24"
            />

            <p className="mt-6 max-w-[56ch] text-[15px] font-medium leading-[1.9] text-[#4E4F54] sm:text-[16.5px] md:text-[17px]">
              {t.hero.description}
            </p>
          </div>
        </div>
      </section>

      {/* 2. OFFICIAL PHONES (2 LINES: CALL + WHATSAPP), EMAIL & SOCIAL PLATFORMS */}
      <section className="bg-white px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mx-auto max-w-[1140px] rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-5 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="text-center">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309]">
              {t.channels.kicker}
            </p>
            <h2 className="mt-1.5 text-[21px] font-bold text-[#232427] sm:text-[26px]">
              {t.channels.title}
            </h2>
            <p className="mx-auto mt-2 max-w-[56ch] text-[14px] font-medium leading-[1.85] text-[#4E4F54] sm:text-[15px]">
              {t.channels.subtitle}
            </p>
          </div>

          {/* 3 Balanced Light Cards: Phone 1 | Phone 2 | Email (ZERO black cards) */}
          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {t.channels.phones.map((phoneLine) => {
              const isCopied = copiedKey === phoneLine.id;
              return (
                <div
                  key={phoneLine.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 text-center sm:p-6"
                >
                  <div>
                    <p className="text-[12.5px] font-bold text-[#8F6309]">
                      {phoneLine.label}
                    </p>
                    <p
                      dir="ltr"
                      className="mt-2.5 text-[23px] font-bold tracking-wide text-[#232427] tabular-nums sm:text-[25px]"
                    >
                      {phoneLine.local}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={buildWhatsAppUrl(phoneLine.intl, t.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-3 py-2 text-[13.5px] font-bold text-[#1B1B1D] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        <span>{t.channels.whatsappCta}</span>
                      </a>

                      <a
                        href={`tel:${phoneLine.local}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-3 py-2 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#FAF9F6]"
                      >
                        <Phone className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                        <span>{t.channels.callCta}</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          phoneLine.id,
                          phoneLine.local,
                          isArabic
                            ? `تم نسخ الرقم: ${phoneLine.local}`
                            : `Number copied: ${phoneLine.local}`
                        )
                      }
                      className={`inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-[12.5px] font-bold transition-colors ${
                        isCopied
                          ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                          : 'border-[#D7D1C5] bg-[#FAF9F6] text-[#3A3B3F] hover:border-[#3A3B3F]'
                      }`}
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
                      ) : (
                        <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                      )}
                      <span>{isCopied ? t.channels.copiedLabel : t.channels.copyCta}</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Official Email Card */}
            <div className="flex flex-col justify-between rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 text-center md:col-span-2 lg:col-span-1 sm:p-6">
              <div>
                <p className="text-[12.5px] font-bold text-[#8F6309]">
                  {t.channels.emailLabel}
                </p>
                <p
                  dir="ltr"
                  className="mt-2.5 break-all text-[17px] font-bold text-[#232427] sm:text-[18.5px]"
                >
                  {emailAddress}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddress)}&su=${encodeURIComponent(
                    isArabic ? `استفسار حجز — ${content.shared.brandNameAr}` : `Reservation Inquiry — ${content.shared.brandNameEn}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-5 py-2 text-[13.5px] font-bold text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FAF9F6]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#BD7F01]" strokeWidth={2.2} />
                  <span>{t.channels.emailCta}</span>
                </a>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'email',
                      emailAddress,
                      isArabic
                        ? `تم نسخ البريد: ${emailAddress}`
                        : `Email copied: ${emailAddress}`
                    )
                  }
                  className={`inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-[12.5px] font-bold transition-colors ${
                    copiedKey === 'email'
                      ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                      : 'border-[#D7D1C5] bg-[#FAF9F6] text-[#3A3B3F] hover:border-[#3A3B3F]'
                  }`}
                >
                  {copiedKey === 'email' ? (
                    <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                  )}
                  <span>
                    {copiedKey === 'email'
                      ? t.channels.emailCopiedLabel
                      : t.channels.copyEmailCta}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Official Social Platforms (Snapchat & TikTok) */}
          <div className="mt-7 border-t-2 border-[#D7D1C5] pt-6 text-center">
            <p className="mb-4 text-[13.5px] font-bold text-[#3A3B3F]">
              {t.channels.socialTitle}
            </p>
            <SocialLinks lang={lang} variant="section" />
          </div>
        </div>
      </section>

      {/* 3. RECEPTION HOURS — Inset centered container, thicker borders */}
      <section className="bg-white px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-[1140px] rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-6 py-9 text-center sm:rounded-3xl sm:px-10 sm:py-12">
          <p className="text-[13px] font-semibold tracking-wide text-[#8F6309]">
            {t.reception.hoursKicker}
          </p>
          <h2 className="mt-2 inline-flex flex-wrap items-center justify-center gap-2 text-[21px] font-bold text-[#232427] sm:text-[25px]">
            <Clock className="h-5 w-5 shrink-0 text-[#BD7F01]" strokeWidth={2.2} />
            <span>{t.reception.hoursTitle}</span>
          </h2>
          <p className="mt-3 text-[17px] font-bold text-[#232427] tabular-nums sm:text-[18px]">
            {t.reception.hoursValue}
          </p>
          <p className="mx-auto mt-2 max-w-[54ch] text-[14.5px] font-medium leading-[1.85] text-[#4E4F54]">
            {t.reception.hoursDesc}
          </p>
        </div>
      </section>

      {/* 4. QUICK INQUIRY GUIDE — Refined light cards matching Official Channels box */}
      <section className="bg-white px-4 pt-4 pb-8 sm:px-6 sm:pt-6 sm:pb-10 lg:px-8 lg:pb-12">
        <div className="mx-auto max-w-[1140px] rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-5 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="max-w-2xl text-center sm:text-start">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309]">
              {t.tips.kicker}
            </p>
            <h2
              className="mt-1.5 font-bold tracking-tight text-[#232427]"
              style={{
                fontSize: 'clamp(1.35rem, 2.2vw, 1.85rem)',
                lineHeight: isArabic ? 1.32 : 1.2,
                textWrap: 'balance',
              }}
            >
              {t.tips.heading}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-7 md:grid-cols-3 lg:gap-5">
            {t.tips.items.map((item) => (
              <div
                key={item.number}
                className="flex flex-col rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 text-center sm:p-6 sm:text-start"
              >
                <span className="text-[13.5px] font-bold text-[#9E731A] tabular-nums">
                  {item.number}
                </span>
                <h3 className="mt-2 text-[16.5px] font-bold text-[#232427]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[14px] font-medium leading-[1.82] text-[#4E4F54]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SHARED FOOTER — With Snapchat & TikTok directly below the tagline */}
      <BramFooter lang={lang} />
    </div>
  );
}

export default ContactPage;
