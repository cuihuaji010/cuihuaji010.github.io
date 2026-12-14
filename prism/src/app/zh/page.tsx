import type { Metadata } from 'next';
import { LocalizedHome } from '@/components/home/LocalizedHome';

export const metadata: Metadata = { title: { absolute: '崔瀚文' } };

export default function ChineseHome() {
  return <LocalizedHome initialLocale="zh" />;
}
