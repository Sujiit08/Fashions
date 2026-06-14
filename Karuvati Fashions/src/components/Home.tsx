/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ChevronLeft, ChevronRight, ArrowRight, Star, Mail, ShieldCheck, Heart, ShoppingBag } from 'lucide-react';

const HERO_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1600&q=80",
    title: "Unveiling Ancient Luxury",
    sub: "Kanchipuram Silks",
    desc: "Experience heritage handloom sarees, woven with pure silk and triple-weave pure gold zari, designed for generations to cherish."
  },
  {
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1600&q=80",
    title: "Bespoke Bridal Elegance",
    sub: "Royal Banarasi Lehengas",
    desc: "Exquisite hand-threaded Crimson sets crafted over months of meticulous weaving by master generational craftsmen."
  },
  {
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1600&q=80",
    title: "Modern Ethnic Coutures",
    sub: "Designer Men's Ensemble",
    desc: "Luxury raw silk Sherwanis and minimalist French linen kurtas tailored to absolute custom fit perfection."
  }
];

const TESTIMONIALS = [
  {
    name: "Karan Johar",
    role: "Art Director, Mumbai",
    quote: "Karuvati's wedding Sherwani is a masterpiece. The fabric's density, the classic raw silk weave, and the hand-embroidered buttoning portray royal perfection. Exceptional service!",
    rating: 5
  },
  {
    name: "Deepika Padukone",
    role: "Patron Client, Bengaluru",
    quote: "The bridal Kanchipuram silk saree is incredibly fluid. It drapes like a dream, and the heavy temple gold pallu attracted everyone's eye. True curators of Indian heritage.",
    rating: 5
  },
  {
    name: "Aishwarya Sen",
    role: "Fashion Curator, Kolkata",
    quote: "I am stunned by their design language. Combining block-printed light cotton kurtis with majestic velvet gowns. They have mastered the balance between comfort and pure luxury.",
    rating: 5
  }
];

export const Home: React.FC = () => {
  const { products, setTab, viewProductDetails, setCategory, toggleWishlist, wishlist, addToCart } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Auto scroll slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % HERO_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    }
  };

  // Get subset of items for showcasing
  const featuredProducts = products.filter(p => p.isFeatured).slice(0, 4);
  const newArrivals = products.filter(p => p.isNewArrival).slice(0, 4);

  // Categories details
  const promoCategories = [
    {
      title: "Traditional Wear",
      tagLine: "Pure silk heritage drapes",
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80"
    },
    {
      title: "Anarkalis & Gowns",
      tagLine: "Floor-skimming imperial elegance",
      image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=600&q=80"
    },
    {
      title: "Lehengas & Bridal",
      tagLine: "Handcrafted wedding stories",
      image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80"
    },
    {
      title: "Men's Ethnic",
      tagLine: "Tailored sherwanis & kurtas",
      image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80"
    }
  ];

  return (
    <div className="flex flex-col space-y-16 pb-16">
      
      {/* 1. HERO SLIDER */}
      <section className="relative h-[480px] w-full overflow-hidden sm:h-[600px] lg:h-[700px]">
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={index}
            className={`absolute top-0 left-0 h-full w-full transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Background Image */}
            <div className="absolute inset-0 bg-black/40 z-10" />
            <img
              src={slide.image}
              alt={slide.title}
              className="h-full w-full object-cover object-center transform scale-105 transition-transform duration-[6000ms] ease-out"
              referrerPolicy="no-referrer"
            />

            {/* Slide Content */}
            <div className="absolute inset-x-0 bottom-0 top-0 z-20 flex items-center justify-start px-4 sm:px-12 lg:px-24">
              <div className="max-w-2xl text-left text-white animate-fade-in space-y-4">
                <span className="font-sans text-xs font-bold tracking-[0.4em] text-amber-500 uppercase">
                  {slide.sub}
                </span>
                <h1 className="font-serif text-3xl font-light tracking-wide sm:text-5xl lg:text-6xl text-white">
                  {slide.title}
                </h1>
                <p className="font-sans text-xs font-light tracking-wide text-neutral-205 sm:text-sm max-w-lg leading-relaxed">
                  {slide.desc}
                </p>
                <div className="pt-4">
                  <button
                    id={`btn-hero-explore-${index}`}
                    onClick={() => setTab('shop')}
                    className="group flex items-center gap-2 border border-amber-500 bg-transparent px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-amber-500 hover:text-neutral-950 transition-all duration-300 animate-pulse"
                  >
                    Explore Atelier
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation Arrows */}
        <button
          id="btn-hero-prev"
          onClick={prevSlide}
          className="absolute left-4 top-1/2 z-30 -translate-y-1/2 rounded-full border border-neutral-800 bg-neutral-900/60 p-2 text-white hover:bg-amber-500 hover:text-neutral-950 transition-all duration-200"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          id="btn-hero-next"
          onClick={nextSlide}
          className="absolute right-4 top-1/2 z-30 -translate-y-1/2 rounded-full border border-neutral-800 bg-neutral-900/60 p-2 text-white hover:bg-amber-500 hover:text-neutral-950 transition-all duration-200"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Indicators */}
        <div className="absolute bottom-6 left-0 right-0 z-30 flex justify-center space-x-2">
          {HERO_SLIDES.map((_, idx) => (
            <button
              id={`btn-hero-dot-${idx}`}
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentSlide ? 'w-8 bg-amber-500' : 'w-2 bg-neutral-800'
              }`}
              onClick={() => setCurrentSlide(idx)}
            />
          ))}
        </div>
      </section>

      {/* Brand values / Perks Bar */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 border-y border-neutral-800 py-8 sm:grid-cols-3">
          <div className="flex flex-col items-center text-center">
            <span className="font-serif text-sm font-semibold tracking-widest uppercase text-amber-500">Generational Weavers</span>
            <span className="mt-1 text-xs text-neutral-450">Directly supporting 150+ master weaver families</span>
          </div>
          <div className="flex flex-col items-center text-center border-y border-neutral-800 py-4 sm:border-y-0 sm:border-x sm:border-neutral-800 sm:py-0">
            <span className="font-serif text-sm font-semibold tracking-widest uppercase text-amber-500">Heritage Certified</span>
            <span className="mt-1 text-xs text-neutral-450">100% genuine Silk Mark & Handloom Mark apparel</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <span className="font-serif text-sm font-semibold tracking-widest uppercase text-amber-500">Perfect Fit Couture</span>
            <span className="mt-1 text-xs text-neutral-450">Tailored adjustment controls right before delivery</span>
          </div>
        </div>
      </section>

      {/* 2. BOUTIQUE CATEGORIES DISPLAY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-1 mb-10">
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 font-sans">Curated Vaults</span>
          <h2 className="font-serif text-2xl font-light tracking-widest text-white sm:text-3xl">
            SHOP BY ETHNIC COUTURE
          </h2>
          <div className="mx-auto h-0.5 w-16 bg-amber-500 mt-2" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promoCategories.map((cat, idx) => (
            <div
              key={idx}
              onClick={() => {
                setCategory(cat.title);
                setTab('shop');
              }}
              className="group relative h-[320px] w-full overflow-hidden rounded-md cursor-pointer border border-neutral-800 shadow-md"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 transition-colors duration-300 group-hover:from-black/90" />
              <img
                src={cat.image}
                alt={cat.title}
                className="h-full w-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-0 bottom-6 z-20 px-5 text-left text-white">
                <h3 className="font-serif text-md tracking-wide text-white group-hover:text-amber-500 transition-colors">
                  {cat.title}
                </h3>
                <p className="font-sans text-[10px] font-light tracking-widest text-neutral-300 mt-1 uppercase">
                  {cat.tagLine}
                </p>
                <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-amber-500 mt-3 uppercase tracking-widest">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. NEW ARRIVALS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <div className="flex items-end justify-between border-b border-neutral-800 pb-4 mb-8 col-span-2">
          <div>
            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 block">JUST UNFOLDED</span>
            <h2 className="font-serif text-2xl font-light tracking-wider text-white sm:text-3xl">
              THE SEPTEMBER COUTURE
            </h2>
          </div>
          <button
            id="btn-all-new-arrivals"
            onClick={() => {
              setCategory('All');
              setTab('shop');
            }}
            className="flex items-center gap-1 text-xs font-bold tracking-widest uppercase text-amber-500 hover:text-amber-400 transition"
          >
            All Apparel <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {newArrivals.map((product) => (
            <div
              key={product.id}
              className="group relative flex flex-col justify-between bg-neutral-900 p-3 rounded-md border border-neutral-800 hover:border-amber-500/30 shadow-md transition-all duration-300"
            >
              {/* Product Card Media */}
              <div 
                className="relative h-[240px] w-full overflow-hidden rounded-sm cursor-pointer bg-neutral-950"
                onClick={() => viewProductDetails(product.id)}
              >
                <span className="absolute top-2 left-2 z-20 rounded bg-amber-500 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-neutral-950">
                  New
                </span>
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  referrerPolicy="no-referrer"
                />
                
                {/* Overlay Quick purchase tools */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition duration-300 z-10 flex items-end justify-center p-3 gap-2">
                  <button
                    id={`btn-card-quickcart-${product.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product, product.sizes[0], product.colors[0]);
                    }}
                    className="flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-600 text-[10px] tracking-wider text-neutral-950 p-2 rounded w-full uppercase font-bold"
                  >
                    <ShoppingBag className="h-3 w-3" /> Bag It
                  </button>
                </div>
              </div>

              {/* Product Info */}
              <div className="mt-3 text-left space-y-1">
                <span className="text-[9px] font-semibold text-neutral-400 tracking-wider">
                  {product.category}
                </span>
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
                    <span className="font-sans text-xs line-through text-neutral-500">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                
                {/* Stars alignment */}
                <div className="flex items-center justify-between text-[11px] text-amber-500">
                  <div className="flex items-center gap-0.5">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    <span className="text-neutral-300 ml-1">{product.rating}</span>
                  </div>
                  <button
                    id={`btn-card-wish-${product.id}`}
                    onClick={() => toggleWishlist(product.id)}
                    className="text-neutral-400 hover:text-rose-500 p-1"
                  >
                    <Heart className={`h-4.5 w-4.5 ${wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Highlight/Featured Banner Section - split layout */}
      <section className="bg-neutral-900/45 border-y border-neutral-850 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 items-center md:grid-cols-2">
            <div className="relative h-[350px] w-full overflow-hidden rounded-md shadow-md lg:h-[420px]">
              <img
                src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"
                alt="Weaving loom details"
                className="h-full w-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/25" />
            </div>

            <div className="text-left space-y-5">
              <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 block">THE MAESTRO PROMISE</span>
              <h2 className="font-serif text-3xl font-light tracking-wide text-white lg:text-4xl">
                WEAVING CULTURE, SILK BY SILK
              </h2>
              <p className="text-xs text-neutral-300 leading-relaxed max-w-lg">
                At Karuvati Fashions, our pursuit is simple yet absolute—preserving the ancient weft patterns of Indian handloom. Every thread is selected by expert curators, tested under dynamic light guidelines, and processed natively to safeguard the organic texture of mulberry silk and premium Egyptian cotton. No shortcuts, only pure architectural honesty in cloth design.
              </p>
              <div className="flex gap-4">
                <button
                  id="btn-learn-about-weavers"
                  onClick={() => setTab('shop')}
                  className="rounded bg-amber-500 px-5 py-2.5 text-xs font-bold tracking-widest text-neutral-950 uppercase hover:bg-amber-600 transition duration-300"
                >
                  Explore Collection
                </button>
                <div className="flex items-center gap-1.5 text-amber-550 font-sans text-xs font-semibold">
                  <ShieldCheck className="h-5 w-5 text-amber-500" />
                  Authenticity Verified
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-1 mb-8">
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 font-sans">EXPERTS REVIEWS LIST</span>
          <h2 className="font-serif text-2xl font-light tracking-widest text-white sm:text-3xl">
            FEATURED WORKS OF ART
          </h2>
          <div className="mx-auto h-0.5 w-16 bg-amber-500 mt-2" />
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="group relative flex flex-col justify-between bg-neutral-900 p-3 rounded-md border border-neutral-800 hover:border-amber-500/30 shadow-md transition-all duration-300"
            >
              <div 
                className="relative h-[240px] w-full overflow-hidden rounded-sm cursor-pointer bg-neutral-950"
                onClick={() => viewProductDetails(product.id)}
              >
                {product.originalPrice > product.price && (
                  <span className="absolute top-2 left-2 z-20 rounded bg-rose-600 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white">
                    Sale
                  </span>
                )}
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition duration-300 z-10 flex items-end justify-center p-3 gap-2">
                  <button
                    id={`btn-feat-quick-${product.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product, product.sizes[0], product.colors[0]);
                    }}
                    className="flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-600 text-[10px] tracking-wider text-neutral-950 p-2 rounded w-full uppercase font-bold"
                  >
                    <ShoppingBag className="h-3 w-3" /> Bag It
                  </button>
                </div>
              </div>

              <div className="mt-3 text-left space-y-1">
                <span className="text-[9px] font-semibold text-neutral-400 tracking-wider">
                  {product.category}
                </span>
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
                    <span className="font-sans text-xs line-through text-neutral-500">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-[11px] text-amber-500">
                  <div className="flex items-center gap-0.5">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    <span className="text-neutral-300 ml-1">{product.rating}</span>
                  </div>
                  <button
                    id={`btn-feat-wish-${product.id}`}
                    onClick={() => toggleWishlist(product.id)}
                    className="text-neutral-400 hover:text-rose-500 p-1"
                  >
                    <Heart className={`h-4.5 w-4.5 ${wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CUSTOMER TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-10">
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 font-sans block">PATRONS' APPRECIATIONS</span>
          <h2 className="font-serif text-2xl font-light tracking-wide text-white sm:text-3xl">
            TESTIMONIALS FROM OUR SOCIETY
          </h2>
          <div className="mx-auto h-0.5 w-16 bg-amber-500" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((test, index) => (
            <div
              key={index}
              className="flex flex-col justify-between bg-neutral-900 p-6 rounded-md border border-neutral-800 shadow-lg"
            >
              <div className="space-y-4">
                <div className="flex gap-1 text-amber-500">
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="font-sans text-xs font-light tracking-wide leading-relaxed text-neutral-300 italic">
                  "{test.quote}"
                </p>
              </div>

              <div className="mt-6 text-left border-t border-neutral-800 pt-4">
                <h4 className="font-serif text-sm tracking-wide text-amber-500">
                  {test.name}
                </h4>
                <p className="text-[10px] font-semibold text-neutral-450 tracking-wide">
                  {test.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. NEWSLETTER SUBSCRIPTION */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="relative rounded-lg bg-neutral-900 px-6 py-12 text-center shadow-lg border border-neutral-800 sm:px-12 sm:py-16">
          <div className="absolute inset-x-0 bottom-0 top-0 z-0 bg-amber-500/5 rounded-lg pointer-events-none" />
          
          <div className="relative z-10 max-w-lg mx-auto space-y-4 text-center">
            <Mail className="mx-auto h-8 w-8 text-amber-500 animate-bounce" />
            <h3 className="font-serif text-xl sm:text-2xl font-light tracking-widest text-amber-500">
              JOIN THE KARUVATI CIRCLE
            </h3>
            <p className="text-xs text-neutral-400 font-light max-w-md mx-auto leading-relaxed">
              Subscribe to unlock early access pass to our premium bridal collections, seasonal loom previews, and exclusive invite-only VIP rewards.
            </p>

            {newsletterSubscribed ? (
              <div className="rounded border border-amber-500 bg-neutral-950 px-4 py-3 text-xs text-amber-500 animate-pulse font-semibold">
                Congratulations! You are officially subscribed to Karuvati elite newsletters.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2 sm:flex-row sm:max-w-md mx-auto pt-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full rounded bg-neutral-950 border border-neutral-800 px-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  id="btn-newsletter-subscribe"
                  type="submit"
                  className="rounded bg-amber-500 px-6 py-2.5 text-xs font-bold tracking-widest text-neutral-950 uppercase hover:bg-amber-600 transition-colors"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

    </div>
  );
};
