import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { ADMIN_HOTEL_INFO, type AdminReservation } from '../data/adminMockData';

/* ============================================================================
   بيانات عقد الإيجار الإلكتروني — برام للشقق الفندقية (Bram Hotel & Suites)
   ثيم: الرمادي المعدني الفاخر والذهبي المعتّق (Gunmetal Gray & Antique Gold)
   ============================================================================ */
export interface BramContractData {
  bookingNumber: string;
  contractDate: string;
  apartmentsCount: number;
  apartmentLabel: string;
  brandNameAr: string;
  brandNameEn: string;
  addressAr: string;
  phone: string;
  checkInTime: string;
  checkOutTime: string;
  logoUrl: string;
  tenantName: string;
  tenantPhone: string;
  tenantIdNumber: string;
  guestsCount: number;
  checkInDate: string;
  checkOutDate: string;
  rentType: string;
  nightsCount: number;
  pricePerNight: number;
  totalAmount: number;
  currency: string;
  paymentStatusTextAr: string;
  paymentStatusTextEn: string;
  paymentTone: 'paid' | 'partial' | 'unpaid' | 'refunded';
  bookingStatusTextAr: string;
  bookingStatusTextEn: string;
  notes?: string;
}

export interface BramContractBrandOverrides {
  brandNameAr?: string;
  brandNameEn?: string;
  addressAr?: string;
  phone?: string;
  checkInTime?: string;
  checkOutTime?: string;
}

const escapeHtml = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const safeValue = (value: unknown, fallback = '—'): string => {
  if (value === null || value === undefined) return fallback;
  const str = String(value).trim();
  return str.length === 0 ? fallback : escapeHtml(str);
};

const formatDateLong = (isoStr: string): string => {
  const d = isoStr ? new Date(isoStr) : new Date();
  if (Number.isNaN(d.getTime())) return '—';
  const day = d.getDate();
  const year = d.getFullYear();
  const monthsAr = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ];
  return `${day} ${monthsAr[d.getMonth()]} ${year}`;
};

const formatShortDate = (isoStr: string): string => {
  if (!isoStr) return '—';
  const clean = isoStr.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return escapeHtml(clean);
  const d = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(d.getTime())) return escapeHtml(clean);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

function getPaymentMeta(payment: AdminReservation['payment']): {
  ar: string;
  en: string;
  tone: BramContractData['paymentTone'];
} {
  switch (payment) {
    case 'paid':
      return { ar: 'تم الدفع', en: 'Paid', tone: 'paid' };
    case 'partial':
      return { ar: 'مدفوع جزئياً', en: 'Partially Paid', tone: 'partial' };
    case 'refunded':
      return { ar: 'مسترد', en: 'Refunded', tone: 'refunded' };
    default:
      return { ar: 'غير مدفوع', en: 'Unpaid', tone: 'unpaid' };
  }
}

function getBookingStatusMeta(status: AdminReservation['status']): {
  ar: string;
  en: string;
} {
  switch (status) {
    case 'confirmed':
      return { ar: 'مؤكد', en: 'Confirmed' };
    case 'checked_in':
      return { ar: 'مقيم حالياً', en: 'Checked In' };
    case 'checked_out':
      return { ar: 'مكتمل (مغادر)', en: 'Completed' };
    case 'cancelled':
      return { ar: 'ملغى', en: 'Cancelled' };
    default:
      return { ar: 'بانتظار التأكيد', en: 'Pending' };
  }
}

function formatApartmentsAr(count: number): string {
  if (count === 1) return 'شقة واحدة';
  if (count === 2) return 'شقتان';
  if (count <= 10) return `${count} شقق`;
  return `${count} شقة`;
}

function formatNightsAr(count: number): string {
  if (count === 1) return 'ليلة واحدة';
  if (count === 2) return 'ليلتان';
  if (count <= 10) return `${count} ليالٍ`;
  return `${count} ليلة`;
}

function formatGuestsAr(count: number): string {
  if (count === 1) return 'ضيف واحد';
  if (count === 2) return 'ضيفان';
  if (count <= 10) return `${count} ضيوف`;
  return `${count} ضيف`;
}

export const buildBramContractData = (
  booking: AdminReservation,
  overrides?: BramContractBrandOverrides
): BramContractData => {
  const pay = getPaymentMeta(booking.payment);
  const st = getBookingStatusMeta(booking.status);

  return {
    bookingNumber: safeValue(booking.ref),
    contractDate: formatDateLong(new Date().toISOString()),
    apartmentsCount: Math.max(1, Number(booking.apartmentsCount) || 1),
    apartmentLabel: safeValue(booking.apt),
    brandNameAr: safeValue(overrides?.brandNameAr || ADMIN_HOTEL_INFO.nameAr),
    brandNameEn: safeValue(overrides?.brandNameEn || ADMIN_HOTEL_INFO.nameEn),
    addressAr: safeValue(overrides?.addressAr || ADMIN_HOTEL_INFO.addressAr),
    phone: safeValue(overrides?.phone || ADMIN_HOTEL_INFO.phone),
    checkInTime: safeValue(overrides?.checkInTime || ADMIN_HOTEL_INFO.checkIn),
    checkOutTime: safeValue(overrides?.checkOutTime || ADMIN_HOTEL_INFO.checkOut),
    logoUrl: '/assets/aistudio/image_21a0227c.png',
    tenantName: safeValue(booking.guestAr),
    tenantPhone: safeValue(booking.phone),
    tenantIdNumber: safeValue(booking.idNumber),
    guestsCount: Math.max(1, Number(booking.guestCount) || 1),
    checkInDate: formatShortDate(booking.checkIn),
    checkOutDate: formatShortDate(booking.checkOut),
    rentType: 'إيجار يومي',
    nightsCount: Math.max(0, Number(booking.nights) || 0),
    pricePerNight: Math.max(0, Number(booking.pricePerNight) || 0),
    totalAmount: Math.max(0, Number(booking.total) || 0),
    currency: 'SAR',
    paymentStatusTextAr: pay.ar,
    paymentStatusTextEn: pay.en,
    paymentTone: pay.tone,
    bookingStatusTextAr: st.ar,
    bookingStatusTextEn: st.en,
    notes: booking.notes ? safeValue(booking.notes) : undefined,
  };
};

/* ============================================================================
   تحويل الشعار إلى Data URL بأبعاده الدقيقة لضمان ظهوره 100% داخل html2canvas
   ============================================================================ */
interface ResolvedLogoAsset {
  src: string;
  width: number;
  height: number;
}

async function resolveLogoAsset(url: string): Promise<ResolvedLogoAsset | null> {
  const absUrl =
    url.startsWith('http') || url.startsWith('data:')
      ? url
      : `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`;

  const loadViaImage = (srcUrl: string): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      const timer = window.setTimeout(() => resolve(null), 5000);
      img.onload = () => {
        window.clearTimeout(timer);
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          resolve(img);
        } else {
          resolve(null);
        }
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
      img.src = srcUrl;
    });

  try {
    let img = await loadViaImage(absUrl);
    if (!img) {
      // Fallback: fetch as blob then create object URL
      const res = await fetch(absUrl, { cache: 'no-store' });
      if (!res.ok) return null;
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      img = await loadViaImage(objUrl);
      URL.revokeObjectURL(objUrl);
      if (!img) return null;
    }

    const maxW = 148;
    const maxH = 74;
    const ratio = img.naturalWidth / img.naturalHeight;
    let drawW = maxW;
    let drawH = Math.round(drawW / ratio);
    if (drawH > maxH) {
      drawH = maxH;
      drawW = Math.round(drawH * ratio);
    }

    // Rasterize at 3x on pure white canvas so html2canvas draws exact sharp pixels
    const scale = 3;
    const canvas = document.createElement('canvas');
    canvas.width = drawW * scale;
    canvas.height = drawH * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { src: absUrl, width: drawW, height: drawH };
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return {
      src: canvas.toDataURL('image/png'),
      width: drawW,
      height: drawH,
    };
  } catch {
    return null;
  }
}

/* ============================================================================
   رسم شارة حالة الدفع على Canvas أصلي لتوسيط النص بدقة بكسلية مثالية 100%
   ============================================================================ */
interface RenderedBadgeAsset {
  src: string;
  width: number;
  height: number;
}

function renderPaymentBadgeAsset(
  label: string,
  colors: { bg: string; border: string; text: string }
): RenderedBadgeAsset {
  const scale = 3;
  const padX = 20;
  const boxH = 30;
  const borderW = 1.5;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const fontSpec = '800 12px "Cairo", Tahoma, Arial, sans-serif';
  let textW = 110;
  if (mctx) {
    mctx.font = fontSpec;
    textW = Math.ceil(mctx.measureText(label).width);
  }
  const boxW = Math.max(136, textW + padX * 2);

  const canvas = document.createElement('canvas');
  canvas.width = boxW * scale;
  canvas.height = boxH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { src: '', width: boxW, height: boxH };
  }
  ctx.scale(scale, scale);

  // Clean rounded rectangle background + border
  const r = 10;
  const x = borderW / 2;
  const y = borderW / 2;
  const w = boxW - borderW;
  const h = boxH - borderW;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = colors.bg;
  ctx.fill();
  ctx.lineWidth = borderW;
  ctx.strokeStyle = colors.border;
  ctx.stroke();

  // Exact optical vertical centering from real ink bounds (zero html2canvas offset!)
  ctx.font = fontSpec;
  ctx.fillStyle = colors.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if ('direction' in ctx) {
    (ctx as CanvasRenderingContext2D & { direction: string }).direction = 'rtl';
  }
  const tm = ctx.measureText(label);
  const ascent = tm.actualBoundingBoxAscent || 9;
  const descent = tm.actualBoundingBoxDescent || 3;
  const baselineY = boxH / 2 + (ascent - descent) / 2;
  ctx.fillText(label, boxW / 2, baselineY);

  return {
    src: canvas.toDataURL('image/png'),
    width: boxW,
    height: boxH,
  };
}

function getPaymentBadgeColors(tone: BramContractData['paymentTone']): {
  bg: string;
  border: string;
  text: string;
} {
  if (tone === 'paid') {
    return { bg: '#EBF7EE', border: '#2F8046', text: '#165528' };
  }
  if (tone === 'partial') {
    return { bg: '#FBF3DC', border: '#C89119', text: '#6B4A06' };
  }
  if (tone === 'refunded') {
    return { bg: '#EFEFF1', border: '#7B7D85', text: '#3F4046' };
  }
  return { bg: '#FDEAEB', border: '#B8323F', text: '#8F212B' };
}

/* ============================================================================
   قالب HTML معزول تماماً (يُعرض داخل iframe لمنع تداخل Tailwind CSS)
   هوية برام: الرمادي المعدني الفاخر (#414145) + الذهبي المعتّق (#C89119 / #E6BF5A)
   استخدام جداول HTML نقية لمحاذاة مثالية 100% ومنع أي تشويه للحروف العربية
   ============================================================================ */
const buildBramContractHtml = (
  data: BramContractData,
  logoAsset: ResolvedLogoAsset | null
): string => {
  const totalDisplay = data.totalAmount.toLocaleString('en-US');
  const rateDisplay = data.pricePerNight.toLocaleString('en-US');

  const aptCountText = formatApartmentsAr(data.apartmentsCount);
  const nightsText = formatNightsAr(data.nightsCount);
  const guestsText = formatGuestsAr(data.guestsCount);

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>عقد إيجار إلكتروني | ${data.brandNameAr}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      letter-spacing: 0 !important;
      font-variant-ligatures: normal !important;
    }
    html, body {
      width: 794px;
      height: 1123px;
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #26272B;
      font-family: 'Cairo', Tahoma, Arial, sans-serif;
      font-size: 12.5px;
      line-height: 1.55;
      direction: rtl;
      text-align: right;
      -webkit-font-smoothing: antialiased;
    }
    .sheet {
      position: relative;
      width: 794px;
      height: 1123px;
      background: #F7F7F8;
      padding: 0;
      overflow: hidden;
    }
    .gold-strip {
      width: 100%;
      height: 7px;
      background: linear-gradient(90deg, #9A6C08 0%, #E6BF5A 35%, #C89119 65%, #9A6C08 100%);
    }
    .header-band {
      width: 100%;
      background: #414145;
      border-bottom: 3px solid #C89119;
      padding: 14px 30px;
    }
    .header-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .header-table td {
      vertical-align: middle;
      padding: 0 6px;
    }
    .header-right {
      width: 34%;
      text-align: right;
      color: #EAE9E6;
      font-size: 11px;
      line-height: 1.6;
    }
    .header-right .h-title {
      color: #FFFFFF;
      font-size: 13.5px;
      font-weight: 800;
      margin-bottom: 2px;
    }
    .header-right .h-time {
      color: #F2CE6E;
      font-weight: 700;
      margin-top: 2px;
    }
    .header-center {
      width: 32%;
      text-align: center;
    }
    .logo-card {
      display: inline-block;
      width: 170px;
      height: 80px;
      background: #FFFFFF;
      border: 2px solid #C89119;
      border-radius: 12px;
      text-align: center;
      vertical-align: middle;
      line-height: 80px;
    }
    .logo-fallback {
      display: inline-block;
      vertical-align: middle;
      font-size: 15px;
      font-weight: 800;
      color: #26272B;
      line-height: 1.3;
    }
    .header-left {
      width: 34%;
      text-align: left;
      direction: ltr;
      color: #EAE9E6;
      font-size: 11px;
      line-height: 1.6;
    }
    .header-left .h-title {
      color: #EBC35F;
      font-size: 12px;
      font-weight: 800;
      margin-bottom: 2px;
    }
    .header-left .h-ref {
      color: #FFFFFF;
      font-size: 12px;
      font-weight: 800;
      margin-top: 2px;
    }
    .content {
      padding: 18px 32px 14px;
    }
    .title-wrap {
      width: 100%;
      background: #FFFFFF;
      border: 1.5px solid #C89119;
      border-radius: 12px;
      margin-bottom: 14px;
      overflow: hidden;
    }
    .title-banner {
      width: 100%;
      border-collapse: collapse;
    }
    .title-banner td {
      padding: 10px 18px 12px;
      text-align: center;
      vertical-align: middle;
    }
    .title-accent {
      width: 8px;
      padding: 0 !important;
      background: #C89119;
    }
    .t-kicker {
      font-size: 10.5px;
      font-weight: 700;
      color: #8F6309;
      margin-bottom: 1px;
    }
    .t-main {
      font-size: 20px;
      font-weight: 800;
      color: #26272B;
      line-height: 1.35;
    }
    .t-sub {
      font-size: 10.5px;
      font-weight: 600;
      color: #62646B;
      margin-top: 2px;
    }
    .card {
      width: 100%;
      background: #FFFFFF;
      border: 1.5px solid #C4C5CA;
      border-radius: 12px;
      margin-bottom: 14px;
      overflow: hidden;
    }
    .card-head {
      width: 100%;
      background: #4A4B50;
      border-bottom: 2px solid #C89119;
      border-collapse: collapse;
    }
    .card-head td {
      padding: 7px 16px 9px;
      vertical-align: middle;
      font-size: 12.5px;
      font-weight: 800;
    }
    .card-head .ar {
      color: #FFFFFF;
      text-align: right;
    }
    .card-head .en {
      color: #F2CE6E;
      text-align: left;
      direction: ltr;
      font-size: 11px;
      font-weight: 700;
    }
    .info-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .info-table > tbody > tr:nth-child(even) > td {
      background: #F9F9FA;
    }
    .info-table > tbody > tr > td {
      padding: 7px 15px 9px;
      border-bottom: 1px solid #E4E4E7;
      vertical-align: middle;
      font-size: 12.5px;
      line-height: 1.4;
    }
    .info-table > tbody > tr:last-child > td {
      border-bottom: none;
    }
    .col-ar {
      width: 30%;
      text-align: right;
      font-weight: 700;
      color: #55565C;
    }
    .col-val {
      width: 42%;
      text-align: center;
      font-weight: 800;
      color: #232427;
    }
    .col-en {
      width: 28%;
      text-align: left;
      direction: ltr;
      font-weight: 700;
      color: #8F6309;
      font-size: 11px;
    }
    .ltr-num {
      direction: ltr;
      unicode-bidi: isolate;
      display: inline-block;
    }
    .stay-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .stay-table th {
      background: #EFEFF1;
      border-bottom: 1.5px solid #D1D2D6;
      border-left: 1px solid #DCDEE2;
      padding: 7px 6px 8px;
      text-align: center;
      vertical-align: middle;
      font-size: 11px;
      font-weight: 800;
      color: #34353A;
      line-height: 1.35;
    }
    .stay-table th:last-child {
      border-left: none;
    }
    .stay-table th .th-en {
      display: block;
      font-size: 9.5px;
      font-weight: 700;
      color: #8F6309;
      direction: ltr;
      margin-top: 1px;
    }
    .stay-table td {
      background: #FFFFFF;
      border-left: 1px solid #E4E4E7;
      padding: 9px 6px 11px;
      text-align: center;
      vertical-align: middle;
      font-size: 12px;
      font-weight: 800;
      color: #232427;
      line-height: 1.4;
    }
    .stay-table td:last-child {
      border-left: none;
    }
    .notes-box {
      background: #FFFFFF;
      border: 1.5px solid #C4C5CA;
      border-right: 5px solid #C89119;
      border-radius: 10px;
      padding: 9px 15px 11px;
      margin-bottom: 14px;
      font-size: 11.5px;
      color: #3B3C40;
      line-height: 1.55;
      word-wrap: break-word;
    }
    .notes-box .n-title {
      font-weight: 800;
      color: #8F6309;
      font-size: 11.5px;
      margin-bottom: 2px;
    }
    .total-wrap {
      width: 100%;
      background: #414145;
      border: 2px solid #C89119;
      border-radius: 12px;
      margin-top: 4px;
      overflow: hidden;
    }
    .total-band {
      width: 100%;
      border-collapse: collapse;
    }
    .total-band td {
      padding: 15px 22px 17px;
      vertical-align: middle;
    }
    .tot-ar {
      width: 36%;
      text-align: right;
    }
    .tot-ar .t-lbl {
      color: #FFFFFF;
      font-size: 14.5px;
      font-weight: 800;
    }
    .tot-ar .t-pay {
      color: #D9D8D4;
      font-size: 11px;
      font-weight: 600;
      margin-top: 3px;
    }
    .tot-mid {
      width: 38%;
      text-align: center;
      direction: ltr;
      color: #F2CE6E;
      font-size: 25px;
      font-weight: 800;
      white-space: nowrap;
    }
    .tot-en {
      width: 26%;
      text-align: left;
      direction: ltr;
      color: #EBC35F;
      font-size: 12px;
      font-weight: 800;
    }
    .footer-wrap {
      position: absolute;
      left: 32px;
      right: 32px;
      bottom: 20px;
      border-top: 2px solid #C89119;
      padding-top: 10px;
    }
    .footer-table {
      width: 100%;
      border-collapse: collapse;
    }
    .footer-table td {
      font-size: 10.5px;
      font-weight: 700;
      color: #55565C;
      vertical-align: middle;
    }
    .footer-gold {
      color: #8F6309 !important;
      font-weight: 800 !important;
    }
  </style>
</head>
<body>
  <div class="sheet" id="bram-rental-contract">
    <div class="gold-strip"></div>

    <!-- Header Band: Satin Gunmetal + Gold + White Logo Panel -->
    <div class="header-band">
      <table class="header-table">
        <tr>
          <td class="header-right">
            <div class="h-title">${data.brandNameAr}</div>
            <div>${data.addressAr}</div>
            <div class="h-time">الدخول: <span class="ltr-num">${data.checkInTime}</span> &nbsp;|&nbsp; المغادرة: <span class="ltr-num">${data.checkOutTime}</span></div>
          </td>
          <td class="header-center">
            <div class="logo-card" id="bram-logo-card">
              ${logoAsset ? '' : `<span class="logo-fallback">${data.brandNameEn}</span>`}
            </div>
          </td>
          <td class="header-left">
            <div class="h-title">${data.brandNameEn}</div>
            <div>Tel: ${data.phone}</div>
            <div class="h-ref">Ref: ${data.bookingNumber}</div>
          </td>
        </tr>
      </table>
    </div>

    <div class="content">
      <!-- Title Banner -->
      <div class="title-wrap">
        <table class="title-banner">
          <tr>
            <td class="title-accent"></td>
            <td>
              <div class="t-kicker">وثيقة حجز وإيجار إلكترونية رسمية</div>
              <div class="t-main">عقد إيجار شقة فندقية</div>
              <div class="t-sub">Electronic Rental Contract &nbsp;•&nbsp; ${data.contractDate}</div>
            </td>
            <td class="title-accent"></td>
          </tr>
        </table>
      </div>

      <!-- Section 1: Contract & Payment Info -->
      <div class="card">
        <table class="card-head">
          <tr>
            <td class="ar">معلومات العقد وحالة الدفع</td>
            <td class="en">Contract Information</td>
          </tr>
        </table>
        <table class="info-table">
          <tbody>
            <tr>
              <td class="col-ar">رقم الحجز / العقد</td>
              <td class="col-val"><span class="ltr-num">${data.bookingNumber}</span></td>
              <td class="col-en">Booking No.</td>
            </tr>
            <tr>
              <td class="col-ar">تاريخ إصدار العقد</td>
              <td class="col-val">${data.contractDate}</td>
              <td class="col-en">Issue Date</td>
            </tr>
            <tr>
              <td class="col-ar">الشقة المحجوزة</td>
              <td class="col-val">${data.apartmentLabel} (${aptCountText})</td>
              <td class="col-en">Apartments</td>
            </tr>
            <tr>
              <td class="col-ar">حالة الحجز</td>
              <td class="col-val">${data.bookingStatusTextAr}</td>
              <td class="col-en">Booking Status</td>
            </tr>
            <tr>
              <td class="col-ar">حالة الدفع</td>
              <td class="col-val" id="bram-payment-badge-slot" style="height: 46px;">
                <span style="display:inline-block;width:136px;height:30px;"></span>
              </td>
              <td class="col-en">Payment Status</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Section 2: Guest / Tenant Info -->
      <div class="card">
        <table class="card-head">
          <tr>
            <td class="ar">بيانات المستأجر (الضيف)</td>
            <td class="en">Guest Information</td>
          </tr>
        </table>
        <table class="info-table">
          <tbody>
            <tr>
              <td class="col-ar">اسم المستأجر</td>
              <td class="col-val">${data.tenantName}</td>
              <td class="col-en">Guest Name</td>
            </tr>
            <tr>
              <td class="col-ar">رقم الجوال</td>
              <td class="col-val"><span class="ltr-num">${data.tenantPhone}</span></td>
              <td class="col-en">Phone Number</td>
            </tr>
            <tr>
              <td class="col-ar">رقم الهوية / الإقامة</td>
              <td class="col-val"><span class="ltr-num">${data.tenantIdNumber}</span></td>
              <td class="col-en">ID / Iqama No.</td>
            </tr>
            <tr>
              <td class="col-ar">عدد الضيوف</td>
              <td class="col-val">${guestsText}</td>
              <td class="col-en">Guests Count</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Section 3: Stay Schedule Table -->
      <div class="card">
        <table class="card-head">
          <tr>
            <td class="ar">جدول تفاصيل الإقامة</td>
            <td class="en">Stay Schedule</td>
          </tr>
        </table>
        <table class="stay-table">
          <thead>
            <tr>
              <th>تاريخ الدخول<span class="th-en">Check-in</span></th>
              <th>تاريخ المغادرة<span class="th-en">Check-out</span></th>
              <th>نوع الإيجار<span class="th-en">Rent Type</span></th>
              <th>عدد الليالي<span class="th-en">Nights</span></th>
              <th>سعر الليلة<span class="th-en">Rate / Night</span></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="ltr-num">${data.checkInDate}</span></td>
              <td><span class="ltr-num">${data.checkOutDate}</span></td>
              <td>${data.rentType}</td>
              <td>${nightsText}</td>
              <td><span class="ltr-num">${rateDisplay} ${data.currency}</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      ${
        data.notes
          ? `<div class="notes-box">
              <div class="n-title">ملاحظات الحجز:</div>
              <div>${data.notes}</div>
            </div>`
          : ''
      }

      <!-- Total Summary Band -->
      <div class="total-wrap">
        <table class="total-band">
          <tr>
            <td class="tot-ar">
              <div class="t-lbl">الإجمالي النهائي للعقد</div>
              <div class="t-pay">حالة الدفع: ${data.paymentStatusTextAr}</div>
            </td>
            <td class="tot-mid">${totalDisplay} ${data.currency}</td>
            <td class="tot-en">TOTAL AMOUNT</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer-wrap">
      <table class="footer-table">
        <tr>
          <td class="footer-gold" style="text-align: right; width: 35%;">${data.brandNameAr}</td>
          <td style="text-align: center; width: 35%;">عقد إلكتروني معتمد &nbsp;•&nbsp; ${data.brandNameEn}</td>
          <td style="text-align: left; width: 30%; direction: ltr;">${data.bookingNumber}</td>
        </tr>
      </table>
    </div>
  </div>
</body>
</html>`;
};

const waitForIframeReady = async (iframe: HTMLIFrameElement): Promise<Document> => {
  const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
  if (!doc) throw new Error('Unable to access isolated contract frame');

  // Ensure Cairo font is loaded inside iframe document
  if (doc.fonts) {
    try {
      await Promise.race([
        doc.fonts.load('700 14px "Cairo"').then(() => doc.fonts.load('800 22px "Cairo"')),
        new Promise((r) => window.setTimeout(r, 4000)),
      ]);
      await Promise.race([
        doc.fonts.ready,
        new Promise((r) => window.setTimeout(r, 4000)),
      ]);
    } catch {
      // Continue safely with fallback font
    }
  }

  // Wait for logo image decode
  const img = doc.getElementById('bram-contract-logo') as HTMLImageElement | null;
  if (img && !img.complete) {
    await new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => resolve(), 3500);
      img.onload = () => {
        window.clearTimeout(timer);
        resolve();
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        resolve();
      };
    });
  }

  // Extra paint tick for crisp Arabic ligature shaping
  await new Promise((r) => window.setTimeout(r, 260));
  return doc;
};

export const generateBramContractPDF = async (
  booking: AdminReservation,
  overrides?: BramContractBrandOverrides
): Promise<Blob> => {
  const data = buildBramContractData(booking, overrides);

  // Ensure parent page Cairo font is ready before drawing the badge on canvas
  if (document.fonts) {
    try {
      await Promise.race([
        document.fonts.load('800 12px "Cairo"'),
        new Promise((r) => window.setTimeout(r, 3000)),
      ]);
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 3000)),
      ]);
    } catch {
      // Safe fallback
    }
  }

  const logoAsset = await resolveLogoAsset(data.logoUrl);
  const badgeColors = getPaymentBadgeColors(data.paymentTone);
  const badgeAsset = renderPaymentBadgeAsset(
    `${data.paymentStatusTextAr}  •  ${data.paymentStatusTextEn}`,
    badgeColors
  );

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.left = '-10000px';
  iframe.style.top = '0';
  iframe.style.width = '794px';
  iframe.style.height = '1123px';
  iframe.style.border = '0';
  iframe.style.margin = '0';
  iframe.style.padding = '0';
  iframe.style.visibility = 'visible';
  iframe.style.opacity = '1';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc) throw new Error('Contract iframe document unavailable');

    doc.open();
    doc.write(buildBramContractHtml(data, logoAsset));
    doc.close();

    const readyDoc = await waitForIframeReady(iframe);
    const element = readyDoc.getElementById('bram-rental-contract');
    if (!element) {
      throw new Error('Contract element missing inside iframe');
    }

    const rootRect = element.getBoundingClientRect();
    const logoCardEl = readyDoc.getElementById('bram-logo-card');
    const logoCardRect = logoCardEl?.getBoundingClientRect() ?? null;
    const badgeSlotEl = readyDoc.getElementById('bram-payment-badge-slot');
    const badgeSlotRect = badgeSlotEl?.getBoundingClientRect() ?? null;

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      logging: false,
      backgroundColor: '#F7F7F8',
      width: 794,
      height: 1123,
      windowWidth: 794,
      windowHeight: 1123,
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
    });

    const imgData = canvas.toDataURL('image/png', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pxToMmX = 210 / 794;
    const pxToMmY = 297 / 1123;

    // 1. Base rendered A4 contract background & Arabic tables
    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');

    // 2. Stamp official Bram logo natively into PDF inside the gold-bordered white card
    if (logoAsset && logoAsset.src && logoCardRect) {
      const innerPadX = 12;
      const innerPadY = 10;
      const availW = Math.max(40, logoCardRect.width - innerPadX * 2);
      const availH = Math.max(24, logoCardRect.height - innerPadY * 2);
      const ratio = logoAsset.width / logoAsset.height;
      let drawW = availW;
      let drawH = drawW / ratio;
      if (drawH > availH) {
        drawH = availH;
        drawW = drawH * ratio;
      }
      const xPx = logoCardRect.left - rootRect.left + (logoCardRect.width - drawW) / 2;
      const yPx = logoCardRect.top - rootRect.top + (logoCardRect.height - drawH) / 2;
      pdf.addImage(
        logoAsset.src,
        'PNG',
        xPx * pxToMmX,
        yPx * pxToMmY,
        drawW * pxToMmX,
        drawH * pxToMmY,
        undefined,
        'FAST'
      );
    }

    // 3. Stamp pixel-centered payment status badge natively into PDF
    if (badgeAsset.src && badgeSlotRect) {
      const maxBadgeW = badgeSlotRect.width - 12;
      const ratio = badgeAsset.width / badgeAsset.height;
      const drawW = Math.min(badgeAsset.width, maxBadgeW);
      const drawH = drawW / ratio;
      const xPx = badgeSlotRect.left - rootRect.left + (badgeSlotRect.width - drawW) / 2;
      const yPx = badgeSlotRect.top - rootRect.top + (badgeSlotRect.height - drawH) / 2;
      pdf.addImage(
        badgeAsset.src,
        'PNG',
        xPx * pxToMmX,
        yPx * pxToMmY,
        drawW * pxToMmX,
        drawH * pxToMmY,
        undefined,
        'FAST'
      );
    }

    return pdf.output('blob');
  } finally {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }
};

export const downloadBramContractPDF = async (
  booking: AdminReservation,
  overrides?: BramContractBrandOverrides
): Promise<string> => {
  const safeRef = String(booking.ref || 'booking').replace(/[^A-Za-z0-9_-]/g, '_');
  const fileName = `Bram-Contract-${safeRef}.pdf`;

  const blob = await generateBramContractPDF(booking, overrides);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  return fileName;
};
