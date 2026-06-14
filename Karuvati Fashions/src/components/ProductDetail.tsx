/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ChevronLeft, Star, Heart, ShoppingBag, Truck, Undo2, ShieldCheck, Plus, Minus } from 'lucide-react';

export const ProductDetail: React.FC = () => {
  const { 
    products, 
    selectedProductId, 
    setTab, 
    addToCart, 
    toggleWishlist, 
    wishlist, 
    updateProductDetails,
    currentUser
  } = useStore();

  const product = products.find(p => p.id === selectedProductId);

  if (!product) {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-lg text-neutral-450">Apparel Design Not Found.</p>
        <button
          id="btn-error-return-shop"
          onClick={() => setTab('shop')}
          className="mt-4 rounded bg-amber-500 px-6 py-2.5 text-xs font-bold tracking-widest text-neutral-950 uppercase hover:bg-amber-600 transition-all"
        >
          Return to Boutique
        </button>
      </div>
    );
  }

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [qty, setQty] = useState(1);
  const [hoveringImg, setHoveringImg] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Custom customer review states
  const [activeAccordion, setActiveAccordion] = useState<'desc' | 'care' | 'chart'>('desc');
  const [reviewName, setReviewName] = useState(currentUser?.name || '');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Zoom magnifier effect calculations
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewContent.trim()) return;

    const newReview = {
      id: `rev-${Date.now()}`,
      author: reviewName.trim(),
      rating: reviewRating,
      title: reviewTitle.trim() || 'Wonderful Apparel',
      content: reviewContent.trim(),
      date: new Date().toISOString().split('T')[0]
    };

    const updatedReviews = [newReview, ...product.reviews];
    const avgRating = Number(
      (updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1)
    );

    const updatedProduct = {
      ...product,
      reviews: updatedReviews,
      reviewsCount: updatedReviews.length,
      rating: avgRating
    };

    await updateProductDetails(updatedProduct);

    // Reset review form
    setReviewTitle('');
    setReviewContent('');
    setReviewRating(5);
    setShowReviewForm(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
      
      {/* Return link */}
      <button
        id="btn-back-to-shop"
        onClick={() => setTab('shop')}
        className="group flex items-center gap-1.5 text-xs font-bold tracking-widest text-amber-500 hover:text-amber-400 py-6 uppercase cursor-pointer"
      >
        <ChevronLeft className="h-4.5 w-4.5 transition-transform group-hover:-translate-x-0.5" />
        Back to Boutique Collection
      </button>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        
        {/* LEFT COLUMN: MULTIPLE IMAGES SLIDESHOW + MAGNIFIER */}
        <div className="space-y-4">
          
          {/* Main Showcase Image with Zoom Magnifier on Hover */}
          <div
            className="relative h-[380px] w-full overflow-hidden rounded-md border border-neutral-800 bg-neutral-950 cursor-zoom-in sm:h-[500px]"
            onMouseEnter={() => setHoveringImg(true)}
            onMouseLeave={() => setHoveringImg(false)}
            onMouseMove={handleMouseMove}
            style={{ touchAction: 'none' }}
          >
            <img
              src={product.images[activeImageIdx]}
              alt={product.name}
              className={`h-full w-full object-cover object-top transition-transform duration-200 ${
                hoveringImg ? 'scale-175' : 'scale-100'
              }`}
              style={
                hoveringImg
                  ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` }
                  : undefined
              }
              referrerPolicy="no-referrer"
            />
            {hoveringImg && (
              <span className="absolute bottom-3 left-3 rounded-full bg-neutral-900/90 border border-neutral-800 px-2.5 py-1 text-[9px] font-bold text-amber-500 tracking-widest uppercase pointer-events-none">
                Zari Zoom Active
              </span>
            )}
          </div>

          {/* Sibling Thumbnails Grid */}
          <div className="flex gap-3">
            {product.images.map((img, idx) => (
              <button
                id={`btn-thumb-selector-${idx}`}
                key={idx}
                onClick={() => setActiveImageIdx(idx)}
                className={`h-20 w-20 overflow-hidden rounded border transition-all ${
                  idx === activeImageIdx 
                    ? 'border-amber-500 ring-2 ring-amber-500/20' 
                    : 'border-neutral-800 opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={img}
                  alt="Garment closeup"
                  className="h-full w-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </button>
            ))}
          </div>
        </div>


        {/* RIGHT COLUMN: COUTURE DETAILS & BASKET FORM */}
        <div className="text-left space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 block">
              {product.category}
            </span>
            <h1 className="font-serif text-2xl font-light tracking-wide text-white sm:text-3xl">
              {product.name}
            </h1>
            
            {/* Stars align */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-4 w-4 ${i < Math.round(product.rating) ? 'fill-amber-500 text-amber-500' : 'text-neutral-800'}`} 
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-neutral-300">
                {product.rating} Stars
              </span>
              <span className="text-xs text-neutral-450">
                ({product.reviewsCount} customer reviews)
              </span>
            </div>
          </div>

          {/* Prices */}
          <div className="flex items-baseline gap-3 border-y border-neutral-800 py-4">
            <span className="font-serif text-2xl font-bold text-amber-500">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice > product.price && (
              <>
                <span className="font-sans text-sm line-through text-neutral-500">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] font-bold text-rose-500 bg-rose-950/40 border border-rose-900/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Save {Math.round((1 - product.price/product.originalPrice)*100)}%
                </span>
              </>
            )}
          </div>

          {/* Size choices */}
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-semibold uppercase">
              <span className="text-neutral-300">Select Couture Size</span>
              <button 
                id="btn-sizes-panel"
                onClick={() => setActiveAccordion('chart')}
                className="text-amber-500 hover:text-amber-400 hover:underline cursor-pointer"
              >
                Size Guide
              </button>
            </div>
            <div className="flex gap-2">
              {product.sizes.map((size) => (
                <button
                  id={`btn-detail-size-${size}`}
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`h-10 w-12 border rounded-md text-xs font-bold uppercase transition-all ${
                    selectedSize === size 
                      ? 'border-amber-500 bg-neutral-850 text-amber-500' 
                      : 'border-neutral-800 hover:border-amber-500 text-neutral-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Colors choices */}
          <div className="space-y-3">
            <span className="text-xs font-semibold text-neutral-300 block uppercase">
              Shade Tone
            </span>
            <div className="flex gap-3">
              {product.colors.map((color) => (
                <button
                  id={`btn-detail-color-${color.replace('#', '')}`}
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`h-8 w-8 rounded-full border transition-all ${
                    selectedColor === color 
                      ? 'scale-115 ring-2 ring-amber-500 ring-offset-2 ring-offset-neutral-950' 
                      : 'border-neutral-805 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Quantity adjustment & Actions */}
          <div className="space-y-4 pt-4">
            <div className="flex flex-col sm:flex-row gap-4">
              
              {/* Qty panel */}
              <div className="flex items-center justify-between border border-neutral-800 rounded-md py-2.5 px-3 w-full sm:w-[130px]">
                <button
                  id="btn-detail-qty-minus"
                  onClick={() => setQty(prev => Math.max(1, prev - 1))}
                  className="text-neutral-400 hover:text-white p-1 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono text-sm font-bold text-white">{qty}</span>
                <button
                  id="btn-detail-qty-plus"
                  onClick={() => setQty(prev => Math.min(product.stock, prev + 1))}
                  className="text-neutral-400 hover:text-white p-1 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Add to Bag */}
              <button
                id="btn-detail-add-to-cart"
                onClick={() => addToCart(product, selectedSize, selectedColor, qty)}
                disabled={product.stock <= 0}
                className="flex-1 flex items-center justify-center gap-2 rounded bg-amber-500 py-3 text-xs font-bold tracking-widest text-neutral-950 uppercase hover:bg-amber-600 active:bg-amber-700 disabled:bg-neutral-800 disabled:text-neutral-550 transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock > 0 ? 'Add To Shopping Bag' : 'Out Of Stock'}
              </button>

              {/* Add to Wishlist */}
              <button
                id="btn-detail-add-to-wish"
                onClick={() => toggleWishlist(product.id)}
                className="rounded-md border border-neutral-800 p-3 text-neutral-450 hover:border-amber-550 hover:text-amber-500 transition-all cursor-pointer"
                title="Save Design"
              >
                <Heart className={`h-5 w-5 ${wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
            
            <p className="text-[10px] text-neutral-450 font-sans tracking-wide">
              {product.stock <= 5 && product.stock > 0 
                ? `⚠️ Only ${product.stock} items remaining in this handloom batch!` 
                : '✓ Free premium gift wrap & courier shipping included.'}
            </p>
          </div>

          {/* Accordion / Drawer Tabs (Details, Guide, care) */}
          <div className="border border-neutral-805 rounded bg-neutral-900/40 divide-y divide-neutral-805">
            
            {/* Description Tab */}
            <div>
              <button
                id="btn-desc-section"
                onClick={() => setActiveAccordion(activeAccordion === 'desc' ? 'desc' : 'desc')}
                className="w-full flex items-center justify-between p-4 text-xs font-bold tracking-wide text-amber-500 uppercase hover:text-amber-450"
              >
                Garment Description
              </button>
              {activeAccordion === 'desc' && (
                <div className="px-4 pb-4 text-xs text-neutral-300 font-light leading-relaxed space-y-2">
                  <p>{product.description}</p>
                </div>
              )}
            </div>

            {/* Care guidelines */}
            <div>
              <button
                id="btn-care-section"
                onClick={() => setActiveAccordion(activeAccordion === 'care' ? 'desc' : 'care')}
                className="w-full flex items-center justify-between p-4 text-xs font-bold tracking-wide text-amber-500 uppercase hover:text-amber-450"
              >
                Craft & Care Guidelines
              </button>
              {activeAccordion === 'care' && (
                <div className="px-4 pb-4 text-xs text-neutral-300 text-left font-light leading-relaxed space-y-2">
                  <p>• <strong>Weave density</strong>: Genuine Hand-Loom weaving with fine zari threads.</p>
                  <p>• <strong>Washing</strong>: Strictly dry clean only to preserve core silk luster and golden embroidery density.</p>
                  <p>• <strong>Ironing</strong>: Warm temperature iron only. Never hover direct steam above bare hand embroidery.</p>
                </div>
              )}
            </div>

            {/* Size Chart guideline */}
            <div>
              <button
                id="btn-chart-section"
                onClick={() => setActiveAccordion(activeAccordion === 'chart' ? 'desc' : 'chart')}
                className="w-full flex items-center justify-between p-4 text-xs font-bold tracking-wide text-amber-500 uppercase hover:text-amber-405"
              >
                Atelier Metric Size Chart
              </button>
              {activeAccordion === 'chart' && (
                <div className="px-4 pb-4 font-mono text-[10px] text-neutral-300 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-800">
                        <th className="py-1 text-neutral-400">Size</th>
                        <th className="py-1 text-neutral-400">Bust / Chest (in)</th>
                        <th className="py-1 text-neutral-400">Waist (in)</th>
                        <th className="py-1 text-neutral-400">Hip (in)</th>
                        <th className="py-1 text-neutral-400">Length (in)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-neutral-850">
                        <td className="py-1 font-bold text-amber-500">S</td>
                        <td className="py-1">36</td>
                        <td className="py-1">30</td>
                        <td className="py-1">38</td>
                        <td className="py-1">42</td>
                      </tr>
                      <tr className="border-b border-neutral-850">
                        <td className="py-1 font-bold text-amber-500">M</td>
                        <td className="py-1">38</td>
                        <td className="py-1">32</td>
                        <td className="py-1">40</td>
                        <td className="py-1">44</td>
                      </tr>
                      <tr className="border-b border-neutral-850">
                        <td className="py-1 font-bold text-amber-500">L</td>
                        <td className="py-1">40</td>
                        <td className="py-1">34</td>
                        <td className="py-1">42</td>
                        <td className="py-1">45</td>
                      </tr>
                      <tr>
                        <td className="py-1 font-bold text-amber-500">XL</td>
                        <td className="py-1">42</td>
                        <td className="py-1">36</td>
                        <td className="py-1">44</td>
                        <td className="py-1">46</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Delivery & return info */}
          <div className="grid grid-cols-2 gap-4 text-left border-t border-neutral-800 pt-4 text-[11px] text-neutral-400">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-amber-500" />
              <div>
                <p className="font-semibold text-neutral-200">Imperial Courier</p>
                <p>Delivery in 2-4 business days</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Undo2 className="h-5 w-5 text-amber-500" />
              <div>
                <p className="font-semibold text-neutral-200">Hassle-Free Returns</p>
                <p>Easy 10-day exchange window</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* REVIEWS SECTION */}
      <section className="mt-16 text-left border-t border-neutral-800 pt-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h3 className="font-serif text-xl font-light tracking-wide text-white">
              Client Appreciations & Feedbacks
            </h3>
            <p className="text-xs text-neutral-450 mt-1">
              Read transparent reviews submitted by verified patrons who purchased this design.
            </p>
          </div>
          
          <button
            id="btn-write-review-trigger"
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="rounded bg-transparent border border-amber-500/80 px-4 py-2 text-xs font-bold tracking-widest text-amber-500 uppercase hover:bg-amber-500 hover:text-neutral-950 transition duration-300 text-center"
          >
            {showReviewForm ? 'Review Cancel' : 'Submit Appreciations'}
          </button>
        </div>

        {/* CUSTOM REVIEW ENTRY FORM */}
        {showReviewForm && (
          <form 
            onSubmit={handleReviewSubmit}
            className="p-5 border rounded-lg border-neutral-800 bg-neutral-900/80 shadow-md max-w-xl mb-8 space-y-4 animate-fade-in"
          >
            <h4 className="font-serif text-xs font-bold tracking-widest text-amber-500 uppercase">
              Submit your experience
            </h4>
            
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] font-semibold text-neutral-400 uppercase mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="e.g. Sabyasachi Roy"
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-amber-500 bg-neutral-950 border-neutral-800 text-white placeholder-neutral-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-neutral-400 uppercase mb-1">Feedback Rating</label>
                <div className="flex gap-1.5 items-center h-[38px]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      id={`btn-form-star-${star}`}
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="text-amber-500 p-0.5 hover:scale-115 transition"
                    >
                      <Star className={`h-5 w-5 ${star <= reviewRating ? 'fill-amber-500 text-amber-500' : 'text-neutral-800'}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-neutral-400 uppercase mb-1">Heading Title</label>
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g. Majestic weave density, loved it!"
                className="w-full border rounded p-2 text-xs focus:outline-none focus:border-amber-500 bg-neutral-950 border-neutral-800 text-white placeholder-neutral-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-neutral-400 uppercase mb-1">Appreciation Description</label>
              <textarea
                rows={4}
                required
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                placeholder="Describe your tactile experience with the silk, quality index, and fitting accuracy..."
                className="w-full border rounded p-2 text-xs focus:outline-none focus:border-amber-500 bg-neutral-950 border-neutral-800 text-white placeholder-neutral-550"
              />
            </div>

            <button
              id="btn-form-review-submit"
              type="submit"
              className="rounded bg-amber-500 px-6 py-2.5 text-xs font-bold tracking-widest text-neutral-950 uppercase hover:bg-amber-600 transition-all"
            >
              Securely Publish Appreciation
            </button>
          </form>
        )}

        {/* REVIEWS MATRIX CARDS */}
        {product.reviews.length === 0 ? (
          <div className="p-8 text-center border border-dashed rounded border-neutral-800 text-neutral-450 text-xs font-light">
            Be the first distinguished client to submit feedback for this masterpiece design!
          </div>
        ) : (
          <div className="space-y-6">
            {product.reviews.map((rev) => (
              <div 
                key={rev.id}
                className="border-b border-neutral-800 pb-5 space-y-2 last:border-0"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-serif text-sm font-semibold text-white">{rev.author}</p>
                    <div className="flex gap-0.5 text-amber-500 text-xs">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-neutral-800'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-neutral-450">{rev.date}</span>
                </div>
                <div>
                  <h5 className="font-serif text-xs font-semibold tracking-wide text-amber-500 uppercase">{rev.title}</h5>
                  <p className="font-sans text-xs font-light text-neutral-300 leading-relaxed mt-1">
                    {rev.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};
