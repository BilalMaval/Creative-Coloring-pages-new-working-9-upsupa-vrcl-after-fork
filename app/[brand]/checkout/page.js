'use client';

import { useState, useEffect, useRef } from 'react';
import { pixelTrack, cartParams } from '@/lib/metaPixel';
import TrustBadges from '@/components/TrustBadges';
import PurchaseNotes from '@/components/PurchaseNotes';
import { useRouter } from 'next/navigation';
import ThumbImage from '@/components/ThumbImage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, CreditCard, Lock, ArrowLeft, Trash2, Plus, Minus } from 'lucide-react';
import Link from 'next/link';
import CouponBox from '@/components/CouponBox';

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [completedItems, setCompletedItems] = useState([]);
  const [formData, setFormData] = useState({
    email: '',
    name: ''
  });
  const [error, setError] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [downloads, setDownloads] = useState([]);
  const [redirecting, setRedirecting] = useState(false);
  const [canceled, setCanceled] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const items = JSON.parse(savedCart);
      if (items.length === 0) {
        router.push('/cart');
        return;
      }
      setCartItems(items);
    } else {
      router.push('/cart');
    }
    setLoading(false);
  }, [router]);

  const updateCart = (newCart) => {
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cartUpdated'));
    
    if (newCart.length === 0) {
      router.push('/cart');
    }
  };

  const removeItem = (productId) => {
    const newCart = cartItems.filter(item => item.id !== productId);
    updateCart(newCart);
  };

  const updateQuantity = (productId, delta) => {
    const newCart = cartItems.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    });
    updateCart(newCart);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (parseFloat(item.price) || 0) * item.quantity, 0);
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);

  // Meta Pixel: the customer reached checkout with something to pay for (sent once per visit to this page)
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (loading || checkoutTracked.current || cartItems.length === 0 || subtotal <= 0) return;
    checkoutTracked.current = true;
    pixelTrack('InitiateCheckout', cartParams(cartItems));
  }, [loading, cartItems, subtotal]);

  // Same signed-link download the product page uses; the order itself already counted the download
  const downloadPurchased = async (d, keepBusy = false) => {
    if (!keepBusy) setDownloadingId(d.productId);
    try {
      const fileName = d.title.replace(/[^a-z0-9]/gi, '_') + '.' + d.ext;
      const res = await fetch(`/api/download?file=${encodeURIComponent(d.key)}&name=${encodeURIComponent(fileName)}&order=${encodeURIComponent(orderNumber)}&pt=${encodeURIComponent(d.token)}&format=json`);
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error('Download failed');
      const link = document.createElement('a');
      link.href = data.url;
      link.download = fileName;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      alert('Download failed. Please try again, or contact support with your order number.');
    } finally {
      if (!keepBusy) setDownloadingId(null);
    }
  };

  // Several files at once: browsers may ask permission for multiple downloads, so they are started one after another
  const downloadAllInBundle = async (bundleId) => {
    const files = downloads.filter(d => d.bundleId === bundleId);
    setDownloadingId(`all-${bundleId}`);
    for (const d of files) {
      await downloadPurchased(d, true);
      await new Promise(r => setTimeout(r, 900));
    }
    setDownloadingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setError('');

    try {
      const res = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          customerName: formData.name,
          couponCode: coupon?.code || undefined,
          // Only WHAT is in the cart is sent; the server works out every price itself
          items: cartItems.map(item => (
            item.type === 'bundle'
              ? { bundleId: item.id, quantity: item.quantity }
              : { productId: item.id, quantity: item.quantity }
          ))
        })
      });

      const data = await res.json();

      if (data.success && data.url) {
        // Paid order: continue on Stripe's secure payment page (the cart stays saved until payment is confirmed)
        setRedirecting(true);
        window.location.assign(data.url);
        return;
      }

      if (data.success && data.free) {
        // Nothing to pay (free items or a 100% coupon): the order is complete right away
        setOrderNumber(data.orderNumber);
        setDownloads(Array.isArray(data.downloads) ? data.downloads : []);
        setCompletedItems([...cartItems]);
        setOrderComplete(true);
        localStorage.removeItem('cart');
        localStorage.removeItem('appliedCoupon');
        window.dispatchEvent(new Event('cartUpdated'));
      } else {
        setError(data.error || 'Failed to process order');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  // Coming back from Stripe with the browser's Back button must not leave the button stuck on "Redirecting..."
  useEffect(() => {
    const onShow = (e) => { if (e.persisted) { setRedirecting(false); setProcessing(false); } };
    window.addEventListener('pageshow', onShow);
    if (new URLSearchParams(window.location.search).get('canceled') === '1') setCanceled(true);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
              <h1 className="text-3xl font-bold mb-2">Order Complete!</h1>
              <p className="text-xl text-muted-foreground mb-4">
                Order #{orderNumber}
              </p>
              <p className="text-muted-foreground mb-6">
                Thank you for your purchase! Your downloads are ready.
              </p>
              <div className="bg-green-50 rounded-lg p-6 mb-6">
                <h3 className="font-semibold mb-3">Your Downloads:</h3>
                <div className="space-y-2">
                  {completedItems.map(item => item.type === 'bundle' ? (
                    <div key={item.id} className="p-3 bg-white rounded text-left">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-semibold">🎁 {item.title}</span>
                        {downloads.filter(d => d.bundleId === item.id).length > 1 && (
                          <Button variant="outline" size="sm" disabled={!!downloadingId} onClick={() => downloadAllInBundle(item.id)}>
                            {downloadingId === `all-${item.id}` ? 'Preparing...' : 'Download all'}
                          </Button>
                        )}
                      </div>
                      <div className="space-y-1">
                        {downloads.filter(d => d.bundleId === item.id).map(d => (
                          <div key={d.productId} className="flex items-center justify-between gap-2 text-sm bg-gray-50 rounded px-2 py-1">
                            <span className="truncate">{d.title}</span>
                            <Button variant="outline" size="sm" disabled={downloadingId === d.productId || downloadingId === `all-${item.id}`} onClick={() => downloadPurchased(d)}>
                              {downloadingId === d.productId ? 'Preparing...' : 'Download'}
                            </Button>
                          </div>
                        ))}
                        {downloads.filter(d => d.bundleId === item.id).length === 0 && (
                          <p className="text-sm text-muted-foreground">Files for this bundle are not available yet. Please contact support with your order number.</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded">
                      <span>{item.title}</span>
                      {downloads.find(d => d.productId === item.id && !d.bundleId) ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={downloadingId === item.id}
                          onClick={() => downloadPurchased(downloads.find(d => d.productId === item.id && !d.bundleId))}
                        >
                          {downloadingId === item.id ? 'Preparing...' : 'Download'}
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/product/${item.slug}`}>View product</Link>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <Link href="/">
                <Button size="lg">
                  Continue Shopping
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/cart" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Cart
      </Link>
      
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Checkout Form */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Checkout Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="your@email.com"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Order confirmation will be sent to this email
                  </p>
                </div>

                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Your full name"
                  />
                </div>

                {canceled && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-900">Your payment was not completed and you have not been charged. Your cart is saved, so you can try again whenever you are ready.</p>
                  </div>
                )}

                {total > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-900">
                      <strong>Secure payment by Stripe.</strong> After you click the button you will pay on Stripe&apos;s own page with a card, Apple Pay or Google Pay. Your card details never touch our website, and your downloads unlock the moment the payment succeeds.
                    </p>
                  </div>
                )}

                {error && (
                  <div className="bg-destructive/10 text-destructive px-4 py-3 rounded text-sm">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" size="lg" disabled={processing || redirecting || cartItems.length === 0}>
                  {redirecting ? 'Opening secure payment...' : processing ? 'Processing...' : total === 0 ? 'Complete Free Order' : `Pay $${total.toFixed(2)} securely`}
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  <span>Secure checkout</span>
                </div>

                <TrustBadges variant="compact" only={['ssl', 'pay', 'instant', 'print']} />
                <PurchaseNotes paid className="mt-3" />
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary with Edit Capability */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
              <p className="text-sm text-muted-foreground">You can modify your order below</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="relative w-16 h-16 flex-shrink-0">
                      <ThumbImage
                        src={item.image || '/placeholder.png'}
                        alt={item.title}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.title}</p>
                      <p className="text-sm font-semibold mt-1">
                        {item.isFree || parseFloat(item.price) === 0 ? 'FREE' : `$${(parseFloat(item.price) * item.quantity).toFixed(2)}`}
                      </p>
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <div className="border-t pt-4 mt-4 space-y-3">
                  <CouponBox items={cartItems} email={formData.email} onChange={setCoupon} />
                  {discount > 0 && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-green-700">
                        <span>Coupon ({coupon.code})</span>
                        <span>-${discount.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{total === 0 ? 'FREE' : `$${total.toFixed(2)}`}</span>
                  </div>
                </div>
                
                <Link href="/" className="block">
                  <Button variant="outline" className="w-full" size="sm">
                    + Add More Items
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
