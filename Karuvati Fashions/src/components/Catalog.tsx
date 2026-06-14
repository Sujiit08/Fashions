/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { SlidersHorizontal, Search, Star, Heart, Eye, ShoppingBag } from 'lucide-react';

export const Catalog: React.FC = () => {
  const { 
    products, 
    categories, 
    selectedCategory, 
    setCategory, 
    searchQuery, 
    setSearch, 
    viewProductDetails, 
    toggleWishlist, 
    wishlist, 
    addToCart 
  } = useStore();

  const [priceRange, setPriceRange] = useState<number>(30000); // Max possible price
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'popularity'>('newest');
  const [showFilters, setShowFilters] = useState(false);

  // Extract all existing colors from catalog
  const availableColors = useMemo(() => {
    const colorsSet = new Set<string>();
    products.forEach(p => p.colors.forEach(c => colorsSet.add(c)));
    return Array.from(colorsSet);
  }, [products]);

  // Derived filter calculations
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Category filter
    if (selectedCategory && selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Search query index filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query) || 
        p.category.toLowerCase().includes(query)
      );
    }

    // Price limit filter
    result = result.filter(p => p.price <= priceRange);

    // Size filter
    if (selectedSize) {
      result = result.filter(p => p.sizes.includes(selectedSize));
    }

    // Color filter
    if (selectedColor) {
      result = result.filter(p => p.colors.includes(selectedColor));
    }

    // Advanced sorting indices
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popularity') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, selectedCategory, searchQuery, priceRange, selectedSize, selectedColor, sortBy]);

  const resetAllFilters = () => {
    setCategory('All');
    setSearch('');
    setPriceRange(30000);
    setSelectedSize(null);
    setSelectedColor(null);
    setSortBy('newest');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
      
      {/* Title Banner */}
      <div className="text-left space-y-1 mb-8">
        <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 font-sans block">ENTRANCE TO PLENTY</span>
        <h1 className="font-serif text-3xl font-light tracking-wide text-white uppercase">
          {selectedCategory === 'All' ? 'THE COUTURE BOUTIQUE' : selectedCategory}
        </h1>
        <div className="h-0.5 w-20 bg-amber-500" />
      </div>

      {/* Grid Layout Filter panels */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        
        {/* DESKTOP FILTER BAR (Sticky sidebar) */}
        <div className="hidden lg:block space-y-8 text-left bg-neutral-900 p-6 rounded-md border border-neutral-800">
          <div>
            <h3 className="font-serif text-sm tracking-widest text-white uppercase border-b border-neutral-800 pb-2 mb-4">
              Department Categories
            </h3>
            <div className="flex flex-col space-y-2">
              {categories.map((cat) => (
                <button
                  id={`filter-cat-${cat}`}
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`text-left text-xs font-semibold py-1 hover:text-amber-500 transition ${
                    selectedCategory === cat ? 'text-amber-500 underline' : 'text-neutral-450'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing slider */}
          <div>
            <h3 className="font-serif text-sm tracking-widest text-white uppercase border-b border-neutral-800 pb-2 mb-4">
              Pricing Limit (₹)
            </h3>
            <div className="space-y-2">
              <input
                id="range-price-filter"
                type="range"
                min="1000"
                max="30000"
                step="500"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-1.5 rounded-lg bg-neutral-850"
              />
              <div className="flex items-center justify-between text-xs font-mono text-neutral-450">
                <span>₹1,000</span>
                <span className="font-bold text-amber-500">Up to ₹{priceRange.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Size choices */}
          <div>
            <h3 className="font-serif text-sm tracking-widest text-white uppercase border-b border-neutral-800 pb-2 mb-4">
              Couture Sizes
            </h3>
            <div className="flex flex-wrap gap-2">
              {['S', 'M', 'L', 'XL'].map((size) => (
                <button
                  id={`filter-size-${size}`}
                  key={size}
                  onClick={() => setSelectedSize(selectedSize === size ? null : size)}
                  className={`h-8 w-10 flex items-center justify-center border rounded-md text-xs font-semibold uppercase transition-all ${
                    selectedSize === size 
                      ? 'border-amber-500 bg-neutral-850 text-amber-500' 
                      : 'border-neutral-800 text-neutral-300 hover:border-amber-500'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color choices */}
          <div>
            <h3 className="font-serif text-sm tracking-widest text-white uppercase border-b border-neutral-800 pb-2 mb-4">
              Shade Swatch
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {availableColors.map((col) => (
                <button
                  id={`filter-color-${col.replace('#', '')}`}
                  key={col}
                  onClick={() => setSelectedColor(selectedColor === col ? null : col)}
                  className={`h-6 w-6 rounded-full border transition-all ${
                    selectedColor === col 
                      ? 'scale-115 ring-2 ring-amber-500 ring-offset-2 ring-offset-neutral-950' 
                      : 'border-neutral-800/40 hover:scale-105'
                  }`}
                  style={{ backgroundColor: col }}
                  title={col}
                />
              ))}
            </div>
          </div>

          {/* Reset Filters button */}
          <button
            id="btn-sidebar-reset-filters"
            onClick={resetAllFilters}
            className="w-full text-center text-xs font-bold tracking-widest uppercase text-amber-500 hover:text-amber-400 py-2.5 border border-neutral-800 hover:border-amber-500 rounded bg-transparent transition-all"
          >
            Clear Filter Fields
          </button>
        </div>

        {/* MAIN RESULTS AND SEARCH CATALOG */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Controls Bar (Search, sort select, mobile filters button) */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-4">
            
            {/* Search inputs */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-450" />
              <input
                id="catalog-search-field"
                type="text"
                placeholder="Search premium silk, gown designs..."
                value={searchQuery}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded border border-neutral-800 pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-amber-500 bg-neutral-900/50 text-white placeholder-neutral-500 md:text-[13px]"
              />
            </div>

            {/* Right actions: sorting & filter button on mobile */}
            <div className="flex items-center justify-between sm:justify-end gap-3">
              
              <button
                id="btn-mobile-filters-trigger"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-1 text-xs font-semibold px-3 py-2 border rounded border-neutral-800 text-white lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-400 whitespace-nowrap">Sort By</span>
                <select
                  id="select-sorting-indicator"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="rounded border border-neutral-800 px-2 py-2 text-xs font-semibold focus:outline-none focus:border-amber-500 bg-neutral-900 text-white"
                >
                  <option value="newest">Just Handloomed</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="popularity">Most Loved</option>
                </select>
              </div>
            </div>
          </div>

          {/* MOBILE FILTERS DRAWER */}
          {showFilters && (
            <div className="grid grid-cols-1 gap-6 p-5 border rounded-md border-neutral-800 bg-neutral-900/80 text-left lg:hidden animate-fade-in">
              <div>
                <h4 className="font-serif text-xs tracking-widest text-white border-b border-neutral-800 pb-1 uppercase mb-2">Category</h4>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      id={`mob-cat-${cat}`}
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`text-xs px-2.5 py-1 rounded transition border ${
                        selectedCategory === cat ? 'bg-amber-500 text-neutral-950 font-bold border-amber-500' : 'bg-neutral-950 border-neutral-850'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-serif text-xs tracking-widest text-white border-b border-neutral-800 pb-1 uppercase mb-2">Price Limit</h4>
                <input
                  id="mob-range-price"
                  type="range"
                  min="1000"
                  max="30000"
                  step="500"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-1 rounded"
                />
                <p className="text-xs text-amber-500 font-mono text-center mt-1">₹{priceRange.toLocaleString()}</p>
              </div>

              <div>
                <h4 className="font-serif text-xs tracking-widest text-white border-b border-neutral-800 pb-1 uppercase mb-2">Sizes</h4>
                <div className="flex gap-2">
                  {['S', 'M', 'L', 'XL'].map((size) => (
                    <button
                      id={`mob-size-${size}`}
                      key={size}
                      onClick={() => setSelectedSize(selectedSize === size ? null : size)}
                      className={`h-8 w-10 flex items-center justify-center border rounded-md text-xs font-semibold uppercase ${
                        selectedSize === size ? 'border-amber-500 bg-neutral-800 text-amber-500' : 'bg-neutral-950 border-neutral-850 text-neutral-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  id="btn-mob-apply"
                  onClick={() => setShowFilters(false)}
                  className="flex-1 bg-amber-500 text-xs font-bold py-2.5 text-neutral-950 uppercase rounded hover:bg-amber-600"
                >
                  Apply Filters
                </button>
                <button
                  id="btn-mob-reset"
                  onClick={() => {
                    resetAllFilters();
                    setShowFilters(false);
                  }}
                  className="flex-1 border border-neutral-800 bg-transparent text-xs font-bold py-2.5 text-white uppercase rounded hover:bg-neutral-800"
                >
                  Clear All
                </button>
              </div>
            </div>
          )}            {/* PRODUCT MATRIX GRID */}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <span className="font-serif text-lg tracking-widest text-neutral-400 uppercase">
                No matching robes in our library
              </span>
              <p className="text-xs text-neutral-500 max-w-sm">
                No designs met the active filter criteria. Try resetting the pricing sliders or selecting alternative size tags.
              </p>
              <button
                id="btn-no-results-reset"
                onClick={resetAllFilters}
                className="rounded bg-amber-500 px-6 py-2 text-xs font-bold tracking-widest text-neutral-950 uppercase hover:bg-amber-600 transition-all"
              >
                Reset Filter Choices
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="group relative flex flex-col justify-between bg-neutral-900 p-3 rounded-md border border-neutral-800 hover:border-amber-505/30 hover:shadow-md transition-all duration-300"
                >
                  {/* Media */}
                  <div 
                    className="relative h-[250px] w-full overflow-hidden rounded-sm cursor-pointer bg-neutral-950 sm:h-[300px]"
                    onClick={() => viewProductDetails(product.id)}
                  >
                    {product.isNewArrival && (
                      <span className="absolute top-2 left-2 z-20 rounded bg-amber-500 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-neutral-950">
                        New
                      </span>
                    )}
                    {product.originalPrice > product.price && (
                      <span className="absolute top-2 right-2 z-20 rounded bg-rose-600 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-white">
                        Sale
                      </span>
                    )}
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />

                    {/* Quick bag overlay on hover */}
                    <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition duration-300 z-10 flex items-end justify-center p-3 gap-2">
                      <button
                        id={`btn-cat-quickcart-${product.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product, product.sizes[0], product.colors[0]);
                        }}
                        className="flex items-center justify-center gap-1 bg-amber-505 text-[10px] tracking-wider text-neutral-950 hover:bg-amber-500 p-2 rounded w-full uppercase font-bold shadow-sm bg-amber-500"
                      >
                        <ShoppingBag className="h-3 w-3" /> Quick Bag
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="mt-3 text-left space-y-1">
                    <div className="flex items-center justify-between text-[9px] font-semibold text-neutral-450 tracking-wider">
                      <span>{product.category}</span>
                      <span>Stock: {product.stock > 0 ? `${product.stock} units` : 'Sold Out'}</span>
                    </div>
                    <h3 
                      className="font-serif text-sm tracking-wide text-neutral-100 hover:text-amber-500 cursor-pointer transition truncate"
                      onClick={() => viewProductDetails(product.id)}
                    >
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-sm font-semibold text-amber-500">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="font-sans text-xs line-through text-neutral-510">
                          ₹{product.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-amber-500 pt-0.5">
                      <div className="flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        <span className="text-neutral-300 ml-1">{product.rating}</span>
                        <span className="text-neutral-500 text-[9px]">({product.reviewsCount})</span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          id={`btn-cat-viewdetails-${product.id}`}
                          onClick={() => viewProductDetails(product.id)}
                          className="text-neutral-400 hover:text-amber-550 p-1"
                          title="Quick View"
                        >
                          <Eye className="h-4 w-4 text-neutral-400 hover:text-amber-500" />
                        </button>
                        <button
                          id={`btn-cat-wish-${product.id}`}
                          onClick={() => toggleWishlist(product.id)}
                          className="text-neutral-400 hover:text-rose-500 p-1"
                        >
                          <Heart className={`h-4.5 w-4.5 ${wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
