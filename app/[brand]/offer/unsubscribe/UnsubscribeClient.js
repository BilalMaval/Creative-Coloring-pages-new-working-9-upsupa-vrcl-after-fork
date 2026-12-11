'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2, AlertTriangle, MailX } from 'lucide-react';

export default function UnsubscribeClient() {
  const [token, setToken] = useState(null);
  const [state, setState] = useState('ready'); // ready | working | done | error
  const [error, setError] = useState('');

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('t');
    setToken(t || '');
    if (!t) { setState('error'); setError('This link is not valid.'); }
  }, []);

  const unsubscribe = async () => {
    setState('working');
    try {
      const res = await fetch('/api/offer/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
      const data = await res.json();
      if (!data.success) { setState('error'); setError(data.error || 'Something went wrong. Please try again.'); return; }
      setState('done');
    } catch {
      setState('error');
      setError('Something went wrong. Please check your connection and try again.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="max-w-xl mx-auto">
        <Card>
          <CardContent className="py-10 text-center">
            {state === 'ready' && token && (
              <>
                <MailX className="h-16 w-16 text-gray-400 mx-auto mb-5" aria-hidden="true" />
                <h1 className="text-2xl font-bold mb-2">Unsubscribe</h1>
                <p className="text-muted-foreground mb-6">Press the button to stop receiving emails from us.</p>
                <Button size="lg" variant="destructive" onClick={unsubscribe} className="min-h-[44px]">Unsubscribe me</Button>
              </>
            )}
            {state === 'working' && (
              <>
                <Loader2 className="h-14 w-14 mx-auto mb-5 animate-spin text-primary" aria-hidden="true" />
                <h1 className="text-xl font-bold" role="status">Unsubscribing...</h1>
              </>
            )}
            {state === 'done' && (
              <>
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-5" aria-hidden="true" />
                <h1 className="text-2xl font-bold mb-2">You are unsubscribed</h1>
                <p className="text-muted-foreground mb-6">We will not email you again.</p>
                <Link href="/"><Button variant="outline" className="min-h-[44px]">Back to the shop</Button></Link>
              </>
            )}
            {state === 'error' && (
              <>
                <AlertTriangle className="h-14 w-14 text-yellow-500 mx-auto mb-5" aria-hidden="true" />
                <h1 className="text-xl font-bold mb-2">We could not do that</h1>
                <p className="text-muted-foreground mb-6" role="alert">{error}</p>
                <Link href="/"><Button variant="outline" className="min-h-[44px]">Back to the shop</Button></Link>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
