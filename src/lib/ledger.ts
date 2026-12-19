import type { CollectionEntry } from 'astro:content';

type RecordData = CollectionEntry<'subscriptions'>['data'];
export const cycles = {
  monthly: ['月', 12],
  yearly: ['年', 1],
  'half-yearly': ['半年', 2],
  quarterly: ['季', 4],
  weekly: ['周', 52],
} as const;

export const usdRate = 7.2;
export function monthly(data: RecordData) {
  const amount = (data.price * cycles[data.billingCycle][1]) / 12;
  return data.currency === 'USD' ? amount * usdRate : data.currency === 'CNY' ? amount : null;
}

export function money(amount: number, currency = 'CNY') {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function group(data: RecordData) {
  if (data.category === '域名') return '域名';
  if (['房贷', '租赁'].includes(data.category ?? '')) return '生活开支';
  return '数字服务';
}

export function today() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' });
}

export function status(date: string, now: string) {
  const days = (Date.parse(date) - Date.parse(now)) / 86400000;
  if (days < 0) return { key: 'expired', text: `已过期 ${-days} 天` };
  if (days <= 7) return { key: 'soon', text: days ? `${days} 天后到期` : '今天到期' };
  return { key: 'normal', text: `${days} 天后到期` };
}
