// src/app/delete-account/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || data.message || 'Something went wrong. Please try again.');
  }
}

/** Public page where users can request account deletion without the app, as Google Play requires. */
export default function DeleteAccountPage() {
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetch('/api/auth/get-session')
      .then((response) => response.json())
      .then((data) => setSignedInEmail(data?.user?.email ?? null))
      .catch(() => setSignedInEmail(null))
      .finally(() => setIsCheckingSession(false));
  }, []);

  const submit = async (request: () => Promise<void>, message: string) => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await request();
      setSuccessMessage(message);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const requestConfirmationEmail = () =>
    submit(
      () => postJson('/api/auth/delete-user', {}),
      'Check your email. Open the confirmation link we sent you to permanently delete your account.'
    );

  const requestWithoutSignIn = (event: React.FormEvent) => {
    event.preventDefault();
    submit(
      () =>
        postJson('/api/customer-support', {
          type: 'general',
          email,
          query: 'Account deletion request from the website (the user could not sign in).',
        }),
      'We received your request. We will contact you at this email address to confirm that the account is yours before deleting it.'
    );
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Delete your Mom Stories account</CardTitle>
          <CardDescription>
            This permanently deletes your account and its data: your journal entries, photos and voice notes,
            children&apos;s profiles, health and fitness records, appointments, medications and AI Support
            conversations. It cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {successMessage ? (
            <p role="status">{successMessage}</p>
          ) : isCheckingSession ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading" />
          ) : signedInEmail ? (
            <div className="space-y-3">
              <p>
                You are signed in as <strong>{signedInEmail}</strong>. We will email you a link to confirm.
              </p>
              <Button variant="destructive" disabled={isSubmitting} onClick={requestConfirmationEmail}>
                Email me the deletion link
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <p>Sign in first, so we know the account is yours. We will then email you a link to confirm.</p>
                <Button asChild>
                  <Link href="/login?callbackUrl=/delete-account">Sign in to delete my account</Link>
                </Button>
              </div>
              <form className="space-y-3 border-t pt-6" onSubmit={requestWithoutSignIn}>
                <Label htmlFor="email">Can&apos;t sign in? Enter your account&apos;s email address.</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <Button type="submit" variant="outline" disabled={isSubmitting}>
                  Request deletion
                </Button>
              </form>
            </>
          )}
          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
