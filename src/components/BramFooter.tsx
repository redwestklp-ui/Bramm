import { useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import type { ContactLang } from '../data/contactContent';
import { SocialLinks } from './SocialLinks';

export interface BramFooterProps {
  lang: ContactLang;
}

export function BramFooter({ lang }: BramFooterProps) {
  const [logoError, setLogoError] = useState(false);
  const { content } = useSiteContent();
  const copy = content[lang].footer;
  const brandName = lang === 'ar' ? content.shared.brandNameAr : content.shared.brandNameEn;

  return (
    <footer className="bg-white px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-32 lg:px-8">
      <div className="mx-auto flex max-w-[1140px] flex-col items-center border-t-2 border-[#C6C0B4] pt-10 text-center sm:pt-12">
        {!logoError ? (
          <img
            src="/assets/aistudio/image_21a0227c.png"
            alt={content.shared.brandNameEn}
            referrerPolicy="no-referrer"
            onError={() => setLogoError(true)}
            className="h-auto w-[184px] object-contain select-none sm:w-[220px] md:w-[248px]"
          />
        ) : (
          <span className="text-xl font-bold text-[#232427]">{brandName}</span>
        )}

        <p className="mt-3.5 max-w-md text-[13.5px] font-medium leading-[1.85] text-[#55565C]">
          {copy.about}
        </p>

        <div className="mt-5">
          <SocialLinks lang={lang} variant="footer" />
        </div>

        <div className="mt-6 w-full max-w-md border-t-2 border-[#C6C0B4] pt-4 text-[12.5px] font-semibold text-[#535459] tabular-nums">
          {copy.copyright}
        </div>
      </div>
    </footer>
  );
}

export default BramFooter;
