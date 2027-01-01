import { publicViewport } from '@/lib/site/public-viewport';

export const viewport = publicViewport;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return children;
}
