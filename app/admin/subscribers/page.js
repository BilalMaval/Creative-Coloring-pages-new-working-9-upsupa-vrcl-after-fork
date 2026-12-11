'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Mail, Gift, Trash2, Download, Search, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

const STATUS_BADGE = {
  confirmed: { label: 'Confirmed', cls: 'bg-green-100 text-green-700' },
  pending: { label: 'Waiting', cls: 'bg-yellow-100 text-yellow-800' },
  unsubscribed: { label: 'Unsubscribed', cls: 'bg-gray-200 text-gray-700' },
};
const FILTERS = [['', 'All'], ['confirmed', 'Confirmed'], ['pending', 'Waiting'], ['unsubscribed', 'Unsubscribed']];
const selectCls = 'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring';
const fmt = (d) => (d ? new Date(d).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '-');

export default function AdminSubscribersPage() {
  const [setupError, setSetupError] = useState('');
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [info, setInfo] = useState(null);          // { brand, rewardOk, rewardProblem, coupons, product }
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);    // { type, text }

  const [productQuery, setProductQuery] = useState('');
  const [productResults, setProductResults] = useState([]);
  const [pickedProduct, setPickedProduct] = useState(null);

  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState([]);
  const [totalMatching, setTotalMatching] = useState(0);
  const [pageSize, setPageSize] = useState(50);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [qDebounced, setQDebounced] = useState('');
  const [loadingList, setLoadingList] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/offer');
      const data = await res.json();
      if (data.setupRequired) { setSetupError(data.error); return; }
      if (!data.success) { setSaveMsg({ type: 'error', text: data.error || 'Failed to load the offer settings' }); return; }
      setInfo(data);
      setForm(data.settings);
      setPickedProduct(data.product);
    } finally { setLoadingSettings(false); }
  }, []);

  const loadList = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (status) params.set('status', status);
      if (qDebounced) params.set('q', qDebounced);
      const res = await fetch(`/api/admin/subscribers?${params}`);
      const data = await res.json();
      if (data.setupRequired) { setSetupError(data.error); return; }
      if (data.success) { setRows(data.data); setStats(data.stats); setTotalMatching(data.totalMatching); setPageSize(data.pageSize); }
    } finally { setLoadingList(false); }
  }, [page, status, qDebounced]);

  useEffect(() => { loadSettings(); }, [loadSettings]);
  useEffect(() => { loadList(); }, [loadList]);
  useEffect(() => { const t = setTimeout(() => { setQDebounced(q.trim()); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);

  // Product search for the reward picker
  useEffect(() => {
    if (!form || form.rewardType !== 'product') return undefined;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/offer/products?q=${encodeURIComponent(productQuery)}`);
        const data = await res.json();
        if (data.success) setProductResults(data.data);
      } catch {}
    }, 250);
    return () => clearTimeout(t);
  }, [productQuery, form?.rewardType]);

  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setSaveMsg(null); };

  const save = async () => {
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch('/api/admin/offer', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (data.success) { setSaveMsg({ type: 'ok', text: 'Saved. Visitors see the change within a couple of minutes.' }); loadSettings(); }
      else setSaveMsg({ type: 'error', text: data.error || 'Failed to save' });
    } catch { setSaveMsg({ type: 'error', text: 'Failed to save' }); }
    finally { setSaving(false); }
  };

  const remove = async (row) => {
    if (!confirm(`Delete ${row.email}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/subscribers/${row.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.success) { alert(data.error || 'Failed to delete'); return; }
    loadList();
  };

  const exportHref = `/api/admin/subscribers/export?${new URLSearchParams({ ...(status ? { status } : {}), ...(qDebounced ? { q: qDebounced } : {}) })}`;
  const pages = Math.max(Math.ceil(totalMatching / pageSize), 1);

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><Mail className="h-7 w-7" /> Subscribers</h1>
          <p className="text-muted-foreground">
            Free-gift popup and email list{info?.brand ? <> for <strong>{info.brand.name}</strong></> : null}. People only get their gift after confirming their email.
          </p>
        </div>
      </div>

      {setupError && (
        <Card className="mb-6 border-yellow-300 bg-yellow-50">
          <CardContent className="py-4 text-sm text-yellow-900">
            <p className="font-bold mb-1">One-time setup needed</p>
            <p>{setupError}</p>
            <p className="mt-2">Until then the popup stays hidden on the website and nothing else is affected.</p>
          </CardContent>
        </Card>
      )}

      {!setupError && (
        <>
          {/* Offer settings */}
          <Card className="mb-6">
            <CardHeader><CardTitle className="flex items-center gap-2"><Gift className="h-5 w-5" /> Offer settings</CardTitle></CardHeader>
            <CardContent>
              {loadingSettings || !form ? (
                <div className="py-6 text-center"><Loader2 className="h-6 w-6 animate-spin inline" /></div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <Label htmlFor="offer-enabled" className="font-bold">Show the popup on the website</Label>
                      <p className="text-xs text-muted-foreground">It can only be switched on when the gift below can be delivered.</p>
                    </div>
                    <Switch id="offer-enabled" checked={form.enabled} onCheckedChange={(v) => set({ enabled: v })} />
                  </div>

                  <div>
                    <Label className="font-bold">What do people get?</Label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button type="button" variant={form.rewardType === 'coupon' ? 'default' : 'outline'} onClick={() => set({ rewardType: 'coupon' })}>A discount coupon</Button>
                      <Button type="button" variant={form.rewardType === 'product' ? 'default' : 'outline'} onClick={() => set({ rewardType: 'product' })}>A free download</Button>
                    </div>
                  </div>

                  {form.rewardType === 'coupon' ? (
                    <div>
                      <Label htmlFor="offer-coupon">Coupon to give</Label>
                      <select id="offer-coupon" className={selectCls} value={form.rewardCouponId || ''} onChange={(e) => set({ rewardCouponId: e.target.value || null })}>
                        <option value="">Choose a coupon...</option>
                        {info.coupons.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.code} ({c.discountType === 'PERCENT' ? `${c.discountValue}%` : `$${Number(c.discountValue).toFixed(2)}`} off){c.usable ? '' : ` - ${c.problem}`}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-muted-foreground mt-1">Create coupons on the Coupons page. The code is shown only after the person confirms their email.</p>
                    </div>
                  ) : (
                    <div>
                      <Label htmlFor="offer-product-search">Product to give away</Label>
                      {(form.rewardProductId && pickedProduct) && (
                        <p className="text-sm mt-1 mb-2 rounded-md bg-muted px-3 py-2">
                          Selected: <strong>{pickedProduct.title}</strong>{!pickedProduct.hasFile && <span className="text-red-600"> (no downloadable file)</span>}
                        </p>
                      )}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="offer-product-search" className="pl-9" placeholder="Search products by name..." value={productQuery} onChange={(e) => setProductQuery(e.target.value)} />
                      </div>
                      <div className="mt-2 max-h-48 overflow-y-auto rounded-md border divide-y">
                        {productResults.length === 0 && <p className="p-3 text-sm text-muted-foreground">No products found.</p>}
                        {productResults.map((p) => (
                          <button
                            type="button" key={p.id} disabled={!p.hasFile || !p.isActive}
                            onClick={() => { set({ rewardProductId: p.id }); setPickedProduct({ id: p.id, title: p.title, hasFile: p.hasFile, isActive: p.isActive }); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed ${form.rewardProductId === p.id ? 'bg-purple-50 font-bold' : ''}`}
                          >
                            {p.title}
                            {!p.hasFile && <span className="ml-2 text-xs text-red-600">no file</span>}
                            {p.hasFile && !p.isActive && <span className="ml-2 text-xs text-red-600">inactive</span>}
                            {p.hasFile && p.isActive && p.isFree && <span className="ml-2 text-xs text-green-700">free</span>}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">The file is sent through the website, so the storage address is never shown to anyone.</p>
                    </div>
                  )}

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="offer-headline">Headline</Label>
                      <Input id="offer-headline" maxLength={80} value={form.headline} onChange={(e) => set({ headline: e.target.value })} />
                    </div>
                    <div>
                      <Label htmlFor="offer-button">Button text</Label>
                      <Input id="offer-button" maxLength={30} value={form.buttonText} onChange={(e) => set({ buttonText: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="offer-description">Description</Label>
                    <Textarea id="offer-description" rows={3} maxLength={300} value={form.description} onChange={(e) => set({ description: e.target.value })} />
                  </div>
                  <div className="max-w-xs">
                    <Label htmlFor="offer-delay">Show after (seconds)</Label>
                    <Input id="offer-delay" type="number" min={0} max={300} value={form.delaySeconds} onChange={(e) => set({ delaySeconds: e.target.value === '' ? '' : parseInt(e.target.value, 10) })} />
                    <p className="text-xs text-muted-foreground mt-1">On computers it also opens when the visitor is about to leave. After it is closed it becomes a small "Free gift" button and stays quiet for 7 days.</p>
                  </div>

                  <div className={`flex items-start gap-2 rounded-md px-3 py-2 text-sm ${info.rewardOk ? 'bg-green-50 text-green-800' : 'bg-yellow-50 text-yellow-900'}`}>
                    {info.rewardOk ? <CheckCircle2 className="h-4 w-4 mt-0.5" /> : <AlertTriangle className="h-4 w-4 mt-0.5" />}
                    <span>{info.rewardOk ? 'The saved gift can be delivered.' : `The saved gift cannot be delivered yet: ${info.rewardProblem}.`}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save offer'}</Button>
                    {saveMsg && <span className={`text-sm ${saveMsg.type === 'ok' ? 'text-green-700' : 'text-red-600'}`} role="status">{saveMsg.text}</span>}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[['Total', stats?.total], ['Confirmed', stats?.confirmed], ['Waiting', stats?.waiting], ['Unsubscribed', stats?.unsubscribed]].map(([label, n]) => (
              <Card key={label}><CardContent className="py-4"><p className="text-sm text-muted-foreground">{label}</p><p className="text-2xl font-bold">{n ?? '-'}</p></CardContent></Card>
            ))}
          </div>

          {/* List */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9" placeholder="Search by email..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search subscribers by email" />
                </div>
                <div className="flex gap-1">
                  {FILTERS.map(([value, label]) => (
                    <Button key={label} size="sm" variant={status === value ? 'default' : 'outline'} onClick={() => { setStatus(value); setPage(1); }}>{label}</Button>
                  ))}
                </div>
                <a href={exportHref}><Button size="sm" variant="outline"><Download className="h-4 w-4 mr-1" /> Export CSV</Button></a>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead><TableHead>Status</TableHead><TableHead>Gift</TableHead>
                    <TableHead>Signed up</TableHead><TableHead>Confirmed</TableHead><TableHead className="text-right">Delete</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingList && <TableRow><TableCell colSpan={6} className="text-center py-6"><Loader2 className="h-5 w-5 animate-spin inline" /></TableCell></TableRow>}
                  {!loadingList && rows.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-6 text-muted-foreground">No subscribers found.</TableCell></TableRow>}
                  {!loadingList && rows.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium break-all">{r.email}</TableCell>
                      <TableCell><Badge className={STATUS_BADGE[r.status]?.cls}>{STATUS_BADGE[r.status]?.label || r.status}</Badge></TableCell>
                      <TableCell>{r.reward_type === 'coupon' ? 'Coupon' : 'Download'}{r.reward_type === 'product' && r.download_count > 0 ? ` (${r.download_count}x)` : ''}</TableCell>
                      <TableCell className="whitespace-nowrap">{fmt(r.created_at)}</TableCell>
                      <TableCell className="whitespace-nowrap">{fmt(r.confirmed_at)}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => remove(r)} aria-label={`Delete ${r.email}`}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {pages > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm">
                  <span className="text-muted-foreground">{totalMatching} matching</span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                    <span>Page {page} of {pages}</span>
                    <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </AdminLayout>
  );
}
