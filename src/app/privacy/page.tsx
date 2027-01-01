// src/app/privacy/page.tsx
import type { Metadata } from 'next';
import { PRIVACY_POLICY } from '@/lib/privacy-policy';

export const metadata: Metadata = {
  title: 'Privacy Policy - Mom Stories',
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">Mom Stories Privacy Policy</h1>
      <div className="whitespace-pre-line leading-relaxed text-muted-foreground">{PRIVACY_POLICY}</div>
    </main>
  );
}
