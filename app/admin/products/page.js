'use client';

import { useState, useEffect, useDeferredValue } from 'react';
import { variantUrl } from '@/lib/images';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Plus, Edit, Trash2, Loader2, Package, Star, X, Image as ImageIcon, Search, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { isVideoUrl, videoPosterUrl, MAX_VIDEO_BYTES } from '@/lib/media';
import DescriptionEditor from '@/components/DescriptionEditor';
import { descriptionToPlainText } from '@/lib/descriptionFormat';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploading, setUploading] = useState({ image: false, pdf: false, gallery: false });
  const [pdfProgress, setPdfProgress] = useState(0);
  const [galleryStatus, setGalleryStatus] = useState(''); // e.g. "Uploading video 2 of 3 - 45%"


  // Filter states
  const [filterCollection, setFilterCollection] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  // Only a page of cards is drawn at a time (the catalogue has ~760 products). The deferred copy of the search text lets the
  // input stay responsive while the list catches up.
  const PAGE_SIZE = 24;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const deferredSearch = useDeferredValue(searchQuery);
  
  // Form states - Single collection, multiple categories
  const [selectedCollection, setSelectedCollection] = useState('');
  const [availableCategories, setAvailableCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    metaTitle: '',
    metaDescription: '',
    tags: '',
    image: '',
    pdfPath: '',
    categoryId: '',
    price: '0',
    salePrice: '',
    pricingType: 'free', // 'free' or 'paid'
    gallery: [],
    printLength: '',
    language: '',
    dimensions: '',
    downloads: '0',
    views: '0'
  });

  // Validation errors
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Update available categories when selected collection changes
    if (selectedCollection) {
      const cats = allCategories.filter(cat => 
        cat.parentId && cat.parentId === selectedCollection
      );
      setAvailableCategories(cats);
    } else {
      setAvailableCategories([]);
    }
  }, [selectedCollection, allCategories]);

  // Check if Bookshop or Printables is selected
  const isBookshopSelected = () => {
    const col = collections.find(c => c.id === selectedCollection);
    return col?.slug === 'bookshop';
  };
  
  const isPrintablesOrBookshopSelected = () => {
    const col = collections.find(c => c.id === selectedCollection);
    return col?.slug === 'bookshop' || col?.slug === 'printables';
  };

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes, collectionsRes] = await Promise.all([
        fetch('/api/printables?limit=1000'),
        fetch('/api/categories'),
        fetch('/api/collections')
      ]);

      const productsData = await productsRes.json();
      const categoriesData = await categoriesRes.json();
      const collectionsData = await collectionsRes.json();

      if (productsData.success) setProducts(productsData.data);
      if (categoriesData.success) setAllCategories(categoriesData.data);
      if (collectionsData.success) setCollections(collectionsData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTitleChange = (title) => {
    setFormData({
      ...formData,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    });
  };

  const handleCollectionChange = (collectionId) => {
    setSelectedCollection(collectionId);
    setSelectedCategories([]); // Reset categories when collection changes
  };

  const handleCategoryToggle = (categoryId) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  // Downloadable files (up to 300MB) go straight from the browser to storage with a signed URL,
  // because Vercel rejects request bodies over 4.5MB.
  const putWithProgress = (url, file, contentType, onProgress) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', url);
      xhr.setRequestHeader('Content-Type', contentType);
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) onProgress(Math.round((ev.loaded / ev.total) * 100));
      };
      xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Storage rejected the upload (HTTP ${xhr.status})`)));
      xhr.onerror = () => reject(new Error('NETWORK_OR_CORS'));
      xhr.send(file);
    });

  const uploadDownloadableFile = async (file) => {
    if (file.size > 300 * 1024 * 1024) {
      alert('File too large. Max size: 300MB');
      return;
    }
    setUploading((prev) => ({ ...prev, pdf: true }));
    setPdfProgress(0);
    try {
      const res = await fetch('/api/upload/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, size: file.size })
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.error || 'Upload failed');
        return;
      }
      await putWithProgress(data.uploadUrl, file, data.contentType, setPdfProgress);
      setFormData((prev) => ({ ...prev, pdfPath: data.url }));
    } catch (error) {
      alert(
        error.message === 'NETWORK_OR_CORS'
          ? 'Upload was blocked. Check your connection; if it keeps happening, the storage bucket needs a CORS rule that allows this website.'
          : (error.message || 'Upload failed')
      );
    } finally {
      setUploading((prev) => ({ ...prev, pdf: false }));
      setPdfProgress(0);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'pdf') {
      await uploadDownloadableFile(file);
      return;
    }

    setUploading({ ...uploading, [type]: true });
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('type', type);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData
      });

      const data = await res.json();
      if (data.success) {
        setFormData(prev => ({
          ...prev,
          [type === 'image' ? 'image' : 'pdfPath']: data.url
        }));
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (error) {
      alert('Upload failed');
    } finally {
      setUploading({ ...uploading, [type]: false });
    }
  };

  // A cover picture for a video, taken in the browser from the first moments of the clip (JPEG, max 800px wide).
  // Returns null if the browser cannot decode the file; the product page then falls back to the video's own first frame.
  const captureVideoPoster = (file) =>
    new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      const done = (blob) => { URL.revokeObjectURL(url); resolve(blob); };
      const timer = setTimeout(() => done(null), 15000);
      video.onerror = () => { clearTimeout(timer); done(null); };
      video.onloadeddata = () => {
        video.currentTime = Math.min(1, (video.duration || 1) * 0.1);
      };
      video.onseeked = () => {
        try {
          const w = Math.min(800, video.videoWidth || 800);
          const h = Math.round(w * ((video.videoHeight || 600) / (video.videoWidth || 800)));
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(video, 0, 0, w, h);
          canvas.toBlob((b) => { clearTimeout(timer); done(b); }, 'image/jpeg', 0.82);
        } catch { clearTimeout(timer); done(null); }
      };
      video.src = url;
    });

  const uploadGalleryVideo = async (file, label) => {
    if (file.size > MAX_VIDEO_BYTES) throw new Error(`${file.name}: video is too large (max 100MB)`);
    const res = await fetch('/api/upload/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: file.name, size: file.size, kind: 'video' })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Video upload failed');
    const poster = await captureVideoPoster(file);
    if (poster) {
      try { await putWithProgress(data.posterUploadUrl, poster, data.posterContentType, () => {}); } catch { /* cover is optional */ }
    }
    await putWithProgress(data.uploadUrl, file, data.contentType, (pct) => setGalleryStatus(`${label} - ${pct}%`));
    return data.url;
  };

  // Images and videos go into the same gallery list, in the order they are chosen
  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading((prev) => ({ ...prev, gallery: true }));
    const uploadedUrls = [];
    const problems = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isVideo = /\.(mp4|webm)$/i.test(file.name) || /^video\/(mp4|webm)$/.test(file.type);
        setGalleryStatus(`Uploading ${isVideo ? 'video' : 'image'} ${i + 1} of ${files.length}`);
        try {
          if (isVideo) {
            uploadedUrls.push(await uploadGalleryVideo(file, `Uploading video ${i + 1} of ${files.length}`));
          } else if (file.type.startsWith('video/') || /\.(mov|avi|mkv|wmv)$/i.test(file.name)) {
            problems.push(`${file.name}: only MP4 or WebM videos are supported`);
          } else {
            const uploadFormData = new FormData();
            uploadFormData.append('file', file);
            uploadFormData.append('type', 'image');
            const res = await fetch('/api/upload', { method: 'POST', body: uploadFormData });
            const data = await res.json();
            if (data.success) uploadedUrls.push(data.url);
            else problems.push(`${file.name}: ${data.error || 'upload failed'}`);
          }
        } catch (err) {
          problems.push(err.message === 'NETWORK_OR_CORS' ? `${file.name}: upload was blocked (check your connection)` : `${file.name}: ${err.message || 'upload failed'}`);
        }
      }

      if (uploadedUrls.length > 0) {
        setFormData(prev => ({ ...prev, gallery: [...prev.gallery, ...uploadedUrls] }));
      }
      if (problems.length > 0) {
        alert(`Uploaded ${uploadedUrls.length} of ${files.length}.\n\n${problems.join('\n')}`);
      }
    } finally {
      setUploading((prev) => ({ ...prev, gallery: false }));
      setGalleryStatus('');
      e.target.value = '';
    }
  };

  const removeGalleryImage = (index) => {
    setFormData(prev => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index)
    }));
  };

  const moveGalleryItem = (index, delta) => {
    setFormData(prev => {
      const to = index + delta;
      if (to < 0 || to >= prev.gallery.length) return prev;
      const next = [...prev.gallery];
      [next[index], next[to]] = [next[to], next[index]];
      return { ...prev, gallery: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Reset validation errors
    const errors = {};
    
    // Validate required fields
    if (!selectedCollection) {
      errors.collection = 'Please select a collection';
    }
    
    if (selectedCategories.length === 0) {
      errors.categories = 'Please select at least one category';
    }
    
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    
    if (!formData.slug.trim()) {
      errors.slug = 'Slug is required';
    }
    
    if (!formData.image) {
      errors.image = 'Preview image is required';
    }
    
    if (!formData.pdfPath) {
      errors.pdf = 'Downloadable file (PDF) is required';
    }
    
    if (formData.pricingType === 'paid' && (!formData.price || parseFloat(formData.price) <= 0)) {
      errors.price = 'Please enter a valid price greater than $0';
    }
    
    // If there are validation errors, show them and stop
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      // Show alert with all errors
      const errorMessages = Object.values(errors).join('\\n');
      alert('Please fix the following errors:\\n\\n' + errorMessages);
      return;
    }
    
    setValidationErrors({});
    
    try {
      const url = '/api/printables';
      const method = editingProduct ? 'PUT' : 'POST';
      const tags = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      
      const mainCategoryId = selectedCategories[0];
      const isFree = formData.pricingType === 'free';
      const price = isFree ? 0 : parseFloat(formData.price) || 0;
      
      const body = {
        ...formData,
        tags,
        categoryId: mainCategoryId,
        price,
        isFree,
        gallery: formData.gallery,
        downloads: parseInt(formData.downloads) || 0,
        views: parseInt(formData.views) || 0,
        printLength: formData.printLength || null,
        language: formData.language || null,
        dimensions: formData.dimensions || null,
        customFields: {
          additionalCategories: selectedCategories.slice(1),
          collection: selectedCollection,
          metaTitle: formData.metaTitle.trim() || null,
          metaDescription: formData.metaDescription.trim() || null,
          salePrice: (formData.pricingType === 'paid' && formData.salePrice && parseFloat(formData.salePrice) > 0)
            ? parseFloat(formData.salePrice)
            : null,
        }
      };
      
      if (editingProduct) {
        body.id = editingProduct.id;
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (data.success) {
        setDialogOpen(false);
        setEditingProduct(null);
        resetForm();
        fetchData();
        alert('Product saved successfully!');
      } else {
        alert(data.error || 'Failed to save product');
      }
    } catch (error) {
      alert('Failed to save product');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      description: '',
      metaTitle: '',
      metaDescription: '',
      tags: '',
      image: '',
      pdfPath: '',
      categoryId: '',
      price: '0',
      salePrice: '',
      pricingType: 'free',
      gallery: [],
      printLength: '',
      language: '',
      dimensions: '',
      downloads: '0',
      views: '0'
    });
    setSelectedCollection('');
    setSelectedCategories([]);
    setValidationErrors({});
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    
    const category = allCategories.find(c => c.id === product.categoryId);
    const collectionId = product.customFields?.collection || category?.parentId || '';
    
    const additionalCategories = product.customFields?.additionalCategories || [];
    
    setSelectedCollection(collectionId);
    setSelectedCategories([product.categoryId, ...additionalCategories]);
    
    const isFree = product.isFree !== false;
    
    setFormData({
      title: product.title,
      slug: product.slug,
      description: product.description || '',
      metaTitle: product.customFields?.metaTitle || '',
      metaDescription: product.customFields?.metaDescription || '',
      tags: Array.isArray(product.tags) ? product.tags.join(', ') : '',
      image: product.webpPath || '',
      pdfPath: product.pdfPath || '',
      categoryId: product.categoryId,
      price: String(product.price || 0),
      salePrice: product.customFields?.salePrice ? String(product.customFields.salePrice) : '',
      pricingType: isFree ? 'free' : 'paid',
      gallery: product.gallery || [],
      printLength: product.printLength || '',
      language: product.language || '',
      dimensions: product.dimensions || '',
      downloads: String(product.downloads || 0),
      views: String(product.views || 0)
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`/api/printables?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  const openNewDialog = () => {
    setEditingProduct(null);
    resetForm();
    setDialogOpen(true);
  };

  // Filter products
  const childCategories = allCategories.filter(cat => cat.parentId !== null);
  const filterCategories = filterCollection === 'all' 
    ? childCategories 
    : childCategories.filter(cat => cat.parentId === filterCollection);
  
  const filteredProducts = products.filter(product => {
    // Search filter
    if (deferredSearch) {
      const query = deferredSearch.toLowerCase();
      const matchesSearch = 
        product.title?.toLowerCase().includes(query) ||
        product.slug?.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.tags?.some(tag => tag.toLowerCase().includes(query));
      if (!matchesSearch) return false;
    }
    
    if (filterCollection !== 'all') {
      const category = allCategories.find(c => c.id === product.categoryId);
      if (!category || category.parentId !== filterCollection) return false;
    }
    if (filterCategory !== 'all' && product.categoryId !== filterCategory) return false;
    return true;
  });

  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [deferredSearch, filterCollection, filterCategory]);

  const getCategoryName = (categoryId) => {
    const category = allCategories.find(c => c.id === categoryId);
    return category?.name || 'Unknown';
  };

  const getCollectionName = (categoryId) => {
    const category = allCategories.find(c => c.id === categoryId);
    if (!category) return 'Unknown';
    const collection = collections.find(c => c.id === category.parentId);
    return collection?.name || 'Unknown';
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Products</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog} disabled={collections.length === 0}>
              <Plus className="h-4 w-4 mr-2" />
              Add New Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
              <DialogDescription>
                {editingProduct ? 'Update product information' : 'Create a new product'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Single Collection Selection */}
              <div>
                <Label>Select Collection *</Label>
                <Select value={selectedCollection} onValueChange={handleCollectionChange}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Choose a collection" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((collection) => (
                      <SelectItem key={collection.id} value={collection.id}>
                        {collection.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Multiple Categories Selection */}
              {selectedCollection && (
                <div>
                  <Label>Select Categories * (can select multiple)</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2 p-3 border rounded-md bg-muted/50 max-h-48 overflow-y-auto">
                    {availableCategories.map((category) => (
                      <div key={category.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`category-${category.id}`}
                          checked={selectedCategories.includes(category.id)}
                          onCheckedChange={() => handleCategoryToggle(category.id)}
                        />
                        <label
                          htmlFor={`category-${category.id}`}
                          className="text-sm cursor-pointer"
                        >
                          {category.name}
                        </label>
                      </div>
                    ))}
                  </div>
                  {availableCategories.length === 0 && (
                    <p className="text-sm text-muted-foreground mt-2">No categories in selected collection</p>
                  )}
                </div>
              )}

              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  required
                  placeholder="e.g. Beautiful Butterfly Mandala"
                />
              </div>

              <div>
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                  placeholder="auto-generated-from-title"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <div className="mt-1">
                  <DescriptionEditor
                    value={formData.description}
                    onChange={(v) => setFormData((prev) => ({ ...prev, description: v }))}
                  />
                </div>
              </div>

              {/* SEO Meta Fields */}
              <div className="border-2 border-amber-200 rounded-lg p-4 bg-amber-50">
                <Label className="text-amber-800 font-bold mb-3 block">🔍 SEO Meta (optional — overrides auto-generated)</Label>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="metaTitle">Meta Title</Label>
                    <Input
                      id="metaTitle"
                      value={formData.metaTitle}
                      onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                      placeholder="Custom SEO title (leave blank to auto-generate)"
                      maxLength={70}
                    />
                    <p className="text-xs text-muted-foreground mt-1">{formData.metaTitle.length}/70 characters</p>
                  </div>
                  <div>
                    <Label htmlFor="metaDescription">Meta Description</Label>
                    <Textarea
                      id="metaDescription"
                      value={formData.metaDescription}
                      onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                      placeholder="Custom SEO description (leave blank to auto-generate from description)"
                      rows={2}
                      maxLength={160}
                    />
                    <p className="text-xs text-muted-foreground mt-1">{formData.metaDescription.length}/160 characters</p>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="mandala, butterfly, nature"
                />
              </div>

              {/* Pricing - Radio buttons for Free or Paid */}
              <div className="border rounded-lg p-4">
                <Label className="mb-3 block">Pricing *</Label>
                <RadioGroup
                  value={formData.pricingType}
                  onValueChange={(value) => setFormData({ ...formData, pricingType: value, price: value === 'free' ? '0' : formData.price })}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="free" id="pricing-free" />
                    <Label htmlFor="pricing-free" className="cursor-pointer font-normal">Free Download</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="paid" id="pricing-paid" />
                    <Label htmlFor="pricing-paid" className="cursor-pointer font-normal">Paid</Label>
                  </div>
                </RadioGroup>
                
                {formData.pricingType === 'paid' && (
                  <div className="mt-3 flex flex-wrap gap-4">
                    <div>
                      <Label htmlFor="price">Price ($)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="9.99"
                        className="w-32"
                      />
                    </div>
                    <div>
                      <Label htmlFor="salePrice">Sale Price ($) <span className="text-muted-foreground font-normal">(optional)</span></Label>
                      <Input
                        id="salePrice"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={formData.salePrice}
                        onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                        placeholder="Leave empty for no sale"
                        className="w-48"
                      />
                      {formData.salePrice && parseFloat(formData.salePrice) > 0 && (
                        <p className="text-xs text-green-700 mt-1">
                          Regular <span className="line-through">${parseFloat(formData.price || 0).toFixed(2)}</span> → <strong>${parseFloat(formData.salePrice).toFixed(2)}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Downloads and Views - Initial numbers */}
              <div className="border-2 border-green-200 rounded-lg p-4 bg-green-50">
                <Label className="text-green-800 font-bold mb-3 block">📊 Initial Stats (Will increment from these values)</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="downloads">Downloads Count</Label>
                    <Input
                      id="downloads"
                      type="number"
                      min="0"
                      value={formData.downloads}
                      onChange={(e) => setFormData({ ...formData, downloads: e.target.value })}
                      placeholder="0"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Set initial download count</p>
                  </div>
                  <div>
                    <Label htmlFor="views">Views Count</Label>
                    <Input
                      id="views"
                      type="number"
                      min="0"
                      value={formData.views}
                      onChange={(e) => setFormData({ ...formData, views: e.target.value })}
                      placeholder="0"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Set initial view count</p>
                  </div>
                </div>
              </div>

              {/* Book Parameters - Only for Bookshop */}
              {isBookshopSelected() && (
                <div className="border-2 border-purple-200 rounded-lg p-4 bg-purple-50">
                  <Label className="text-purple-800 font-bold mb-3 block">📚 Book Parameters</Label>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="printLength">Print Length</Label>
                      <Input
                        id="printLength"
                        value={formData.printLength}
                        onChange={(e) => setFormData({ ...formData, printLength: e.target.value })}
                        placeholder="e.g. 150 pages"
                      />
                    </div>
                    <div>
                      <Label htmlFor="language">Language</Label>
                      <Input
                        id="language"
                        value={formData.language}
                        onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                        placeholder="e.g. English"
                      />
                    </div>
                    <div>
                      <Label htmlFor="dimensions">Dimensions</Label>
                      <Input
                        id="dimensions"
                        value={formData.dimensions}
                        onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                        placeholder="e.g. 8.5 x 11 in"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="image" className="flex items-center gap-2">
                  Preview Image *
                  {validationErrors.image && <span className="text-red-500 text-xs">({validationErrors.image})</span>}
                </Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'image')}
                  disabled={uploading.image}
                  className={validationErrors.image ? 'border-red-500' : ''}
                />
                {validationErrors.image && (
                  <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                    <strong>📐 Recommended Dimensions:</strong> 600 x 800 pixels (3:4 aspect ratio)<br/>
                    <strong>Accepted formats:</strong> JPG, PNG, WebP • <strong>Max size:</strong> 5MB
                  </div>
                )}
                {formData.image && (
                  <div className="mt-2 flex items-center gap-3">
                    <img src={formData.image} alt="Preview" className="h-32 w-auto rounded border" />
                    <span className="text-green-600 text-sm font-medium">✓ Image uploaded</span>
                  </div>
                )}
                {uploading.image && <p className="text-sm text-muted-foreground mt-2">Uploading image...</p>}
              </div>

              {/* Photo Gallery - Available for all products */}
              <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
                <Label className="text-blue-800 font-bold mb-1 block">🖼️ Product Gallery (images and videos)</Label>
                <p className="text-xs text-muted-foreground mb-3">
                  Customers see these in a slider on the product page, after the Preview Image. Add pictures (JPG, PNG, WebP, up to 5MB each) and/or short videos (MP4 or WebM, up to 100MB). You can pick several files at once.
                </p>
                <Input
                  type="file"
                  accept="image/*,video/mp4,video/webm,.mp4,.webm"
                  multiple
                  onChange={handleGalleryUpload}
                  disabled={uploading.gallery}
                />
                {uploading.gallery && <p className="text-sm text-blue-700 mt-2">⏳ {galleryStatus || 'Uploading...'}</p>}

                {formData.gallery.length > 0 && (
                  <ul className="flex flex-wrap gap-3 mt-3" aria-label="Gallery items in display order">
                    {formData.gallery.map((item, index) => (
                      <li key={item + index} className="relative w-24">
                        <div className="relative h-24 w-24 rounded overflow-hidden bg-gray-800 border">
                          {isVideoUrl(item) ? (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={videoPosterUrl(item)} alt="" className="h-full w-full object-cover" onError={(ev) => { ev.currentTarget.style.display = 'none'; }} />
                              <span className="absolute inset-0 flex items-center justify-center"><span className="bg-black/60 rounded-full p-1.5"><Play className="h-4 w-4 text-white fill-white" /></span></span>
                              <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] text-center">VIDEO</span>
                            </>
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item} alt={`Gallery ${index + 1}`} className="h-full w-full object-cover" />
                          )}
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                            aria-label={`Remove gallery item ${index + 1}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <button type="button" onClick={() => moveGalleryItem(index, -1)} disabled={index === 0} className="p-1 rounded border bg-white disabled:opacity-30" aria-label="Move earlier"><ChevronLeft className="h-3.5 w-3.5" /></button>
                          <span className="text-xs text-muted-foreground">{index + 1}</span>
                          <button type="button" onClick={() => moveGalleryItem(index, 1)} disabled={index === formData.gallery.length - 1} className="p-1 rounded border bg-white disabled:opacity-30" aria-label="Move later"><ChevronRight className="h-3.5 w-3.5" /></button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Use the arrows to change the order. Videos never start by themselves; customers press play. Tip: short MP4 clips (under 30MB) load fastest.
                </p>
              </div>

              <div>
                <Label htmlFor="pdf" className="flex items-center gap-2">
                  Downloadable File (PDF/ZIP/EPUB/JPG/PNG) *
                  {validationErrors.pdf && <span className="text-red-500 text-xs">({validationErrors.pdf})</span>}
                </Label>
                <Input
                  id="pdf"
                  type="file"
                  accept=".pdf,.zip,.epub,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileUpload(e, 'pdf')}
                  disabled={uploading.pdf}
                  className={validationErrors.pdf ? 'border-red-500' : ''}
                />
                {validationErrors.pdf && (
                  <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                    <strong>⚠️ Required:</strong> This is the file customers will download<br/>
                    <strong>Accepted formats:</strong> PDF, ZIP, EPUB, JPG, PNG • <strong>Max size:</strong> 300MB
                  </div>
                )}
                {formData.pdfPath && (
                  <p className="text-sm text-green-600 mt-2 font-medium">✓ File uploaded and ready for download</p>
                )}
                {uploading.pdf && (
                  <div className="mt-2">
                    <p className="text-sm text-blue-600">📤 Uploading file... {pdfProgress}%</p>
                    <div className="h-2 w-full bg-blue-100 rounded mt-1 overflow-hidden">
                      <div className="h-full bg-blue-500 transition-all" style={{ width: `${pdfProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="border-t pt-4 mt-4">
                {Object.keys(validationErrors).length > 0 && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm font-medium">⚠️ Please fill all required fields marked with *</p>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1" disabled={uploading.image || uploading.pdf || uploading.gallery}>
                    {uploading.image || uploading.pdf || uploading.gallery ? 'Uploading...' : editingProduct ? 'Update Product' : 'Create Product'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {collections.length === 0 && (
        <Card className="mb-4">
          <CardContent className="py-6">
            <p className="text-muted-foreground text-center">
              Please create at least one collection and category before adding products.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      {collections.length > 0 && (
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <Label>Search Products</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, slug, description, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <Label>Filter by Collection</Label>
            <Select value={filterCollection} onValueChange={(val) => { setFilterCollection(val); setFilterCategory('all'); }}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Collections</SelectItem>
                {collections.map((collection) => (
                  <SelectItem key={collection.id} value={collection.id}>
                    {collection.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Filter by Category</Label>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {filterCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredProducts.length > 0 ? (
        <>
        <p className="text-sm text-muted-foreground mb-3">
          Showing {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length} products
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.slice(0, visibleCount).map((product) => (
            <Card key={product.id}>
              <CardHeader>
                {product.webpPath && (
                  <div className="mb-2 aspect-[3/4] relative rounded overflow-hidden bg-muted">
                    <img
                      src={variantUrl(product.webpPath, 'thumb')}
                      alt={product.title}
                      className="object-cover w-full h-full"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => { if (e.currentTarget.src !== product.webpPath) e.currentTarget.src = product.webpPath; }}
                    />
                  </div>
                )}
                <CardTitle className="line-clamp-1 flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  {product.title}
                </CardTitle>
                <div className="text-xs space-y-1">
                  <p className="text-blue-600">Collection: {getCollectionName(product.categoryId)}</p>
                  <p className="text-green-600">Category: {getCategoryName(product.categoryId)}</p>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                  {descriptionToPlainText(product.description) || 'No description'}
                </p>
                <div className="flex items-center gap-2 mb-4">
                  {product.isFree ? (
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">FREE</span>
                  ) : product.customFields?.salePrice ? (
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-medium">
                      <span className="line-through opacity-60">${product.price}</span> → ${product.customFields.salePrice}
                    </span>
                  ) : (
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium">${product.price}</span>
                  )}
                  <span className="text-xs text-muted-foreground">{product.downloads || 0} downloads</span>
                  {product.gallery?.length > 0 && (
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium flex items-center gap-1">
                      <ImageIcon className="h-3 w-3" /> {product.gallery.length}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(product)}>
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(product.id)}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {visibleCount < filteredProducts.length && (
          <div className="flex justify-center mt-6">
            <Button variant="outline" size="lg" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
              Show {Math.min(PAGE_SIZE, filteredProducts.length - visibleCount)} more ({filteredProducts.length - visibleCount} left)
            </Button>
          </div>
        )}
        </>
      ) : (
        <Card>
          <CardContent className="text-center py-20">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">No products yet</p>
            {collections.length > 0 && childCategories.length > 0 && (
              <Button onClick={openNewDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Product
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </AdminLayout>
  );
}
