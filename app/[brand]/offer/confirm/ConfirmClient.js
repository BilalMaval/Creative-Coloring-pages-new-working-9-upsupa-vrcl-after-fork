'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2, AlertTriangle, Gift, Copy, Download } from 'lucide-react';

export default function ConfirmClient() {
  const [token, setToken] = useState(null);
  const [state, setState] = useState('ready'); // ready | working | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('t');
    setToken(t || '');
    if (!t) { setState('error'); setError('This link is not valid.'); }
  }, []);

  const confirm = async () => {
    setState('working');
    try {
      const res = await fetch('/api/offer/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
      const data = await res.json();
      if (!data.success) { setState('error'); setError(data.error || 'Something went wrong. Please try again.'); return; }
      setResult(data);
      setState('done');
    } catch {
      setState('error');
      setError('Something went wrong. Please check your connection and try again.');
    }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(result.reward.code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  const reward = result?.reward;

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="max-w-xl mx-auto">
        <Card>
          <CardContent className="py-10 text-center">
            {state === 'ready' && token && (
              <>
                <Gift className="h-16 w-16 text-purple-500 mx-auto mb-5" aria-hidden="true" />
                <h1 className="text-2xl font-bold mb-2">Confirm your email</h1>
                <p className="text-muted-foreground mb-6">Press the button to confirm your email address and get your free gift.</p>
                <Button size="lg" onClick={confirm} className="min-h-[44px]">Confirm my email</Button>
              </>
            )}

            {state === 'working' && (
              <>
                <Loader2 className="h-14 w-14 mx-auto mb-5 animate-spin text-primary" aria-hidden="true" />
                <h1 className="text-xl font-bold" role="status">Confirming...</h1>
              </>
            )}

            {state === 'done' && (
              <>
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-5" aria-hidden="true" />
                <h1 className="text-2xl font-bold mb-2">{result.justConfirmed ? "You're confirmed!" : 'Your gift'}</h1>

                {reward?.available && reward.type === 'coupon' && (
                  <>
                    <p className="text-muted-foreground mb-4">Here is your discount code{reward.discount ? ` (${reward.discount})` : ''}. We have also emailed it to you.</p>
                    <div className="mx-auto max-w-xs rounded-lg border-2 border-dashed border-purple-400 bg-purple-50 px-4 py-4 mb-4">
                      <p className="text-3xl font-black tracking-widest select-all" data-testid="coupon-code">{reward.code}</p>
                    </div>
                    <div className="flex flex-wrap gap-3 justify-center">
                      <Button variant="outline" onClick={copy} className="min-h-[44px]"><Copy className="h-4 w-4 mr-2" aria-hidden="true" />{copied ? 'Copied!' : 'Copy code'}</Button>
                      <Link href="/"><Button className="min-h-[44px]">Start shopping</Button></Link>
                    </div>
                    <p className="text-sm text-muted-foreground mt-4">Enter the code at checkout.</p>
                  </>
                )}

                {reward?.available && reward.type === 'product' && (
                  <>
                    <p className="text-muted-foreground mb-5">Your free gift{reward.title ? `, ${reward.title},` : ''} is ready.</p>
                    {/* A plain form post, so the browser saves the streamed file itself */}
                    <form method="POST" action="/api/offer/download">
                      <input type="hidden" name="token" value={token} />
                      <Button type="submit" size="lg" className="min-h-[44px]"><Download className="h-5 w-5 mr-2" aria-hidden="true" />Download my gift</Button>
                    </form>
                    <p className="text-sm text-muted-foreground mt-4">We have also emailed you a link to this page, so you can download again later.</p>
                  </>
                )}

                {reward && !reward.available && (
                  <p className="text-muted-foreground">{reward.message}</p>
                )}
              </>
            )}

            {state === 'error' && (
              <>
                <AlertTriangle className="h-14 w-14 text-yellow-500 mx-auto mb-5" aria-hidden="true" />
                <h1 className="text-xl font-bold mb-2">We could not confirm this</h1>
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
