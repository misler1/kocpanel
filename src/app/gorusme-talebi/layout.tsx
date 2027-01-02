import { publicViewport } from '@/lib/site/public-viewport';
import { PublicFormShell } from '@/components/marketing/PublicFormShell';

export const viewport = publicViewport;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <PublicFormShell consultation>{children}</PublicFormShell>;
}
