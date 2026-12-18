import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { api, CATEGORY_ICONS, CAT_LABELS } from '../utils/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch, faTag, faShoppingCart, faMapMarkerAlt,
  faCouch, faUniversity, faFilter
} from '@fortawesome/free-solid-svg-icons';

export default function ListingsPage() {
  const { filter, setFilter, setSelectedListing, showToast } = useApp();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(filter?.category || '');
  const [activeType, setActiveType] = useState(filter?.type || '');
  const [search, setSearch] = useState(filter?.search || '');

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (activeCategory) params.set('category', activeCategory);
    if (activeType) params.set('type', activeType);
    if (search.trim()) params.set('search', search.trim());

    api(`/listings/?${params.toString()}`)
      .then(data => {
        if (active) setListings(data.listings || []);
      })
      .catch(error => {
        if (!active) return;
        setListings([]);
        showToast(error.detail?.join(' ') || 'Unable to load listings.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [activeCategory, activeType, search, showToast]);

  const categories = Object.keys(CAT_LABELS);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 animate-fade-in">
      {/* Header */}
      <div className="mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[.15em] text-emerald-700 dark:text-emerald-400 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Business marketplace
          </span>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-gray-900 dark:text-white mb-2">
            Find your next <span className="bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent">opportunity</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Explore businesses ready for their next chapter.</p>
        </div>
        <div className="sm:text-right">
          <div className="text-2xl font-black text-gray-900 dark:text-white">{listings.length}</div>
          <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">matching listings</div>
        </div>
      </div>

      {/* Search + Type filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-7 p-3 sm:p-4 bg-white/80 dark:bg-gray-900/80 border border-gray-200/80 dark:border-gray-800 rounded-2xl shadow-sm backdrop-blur">
        <div className="flex items-center flex-1 min-w-0 bg-gray-50 dark:bg-gray-800/80 border border-transparent rounded-xl px-4 py-3 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 transition group">
          <FontAwesomeIcon icon={faSearch} className="text-gray-400 group-focus-within:text-emerald-500 transition mr-3" />
          <input
            className="flex-1 bg-transparent border-none outline-none text-gray-800 dark:text-gray-200 text-sm placeholder-gray-400"
            placeholder="Search listings, city..."
            value={search}
            onChange={e => { setLoading(true); setSearch(e.target.value); }}
          />
        </div>
        <div className="flex gap-2">
          {[['', 'All'], ['sell', 'For Sale'], ['buy', 'Wanted']].map(([val, label]) => (
            <button
              key={val}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border whitespace-nowrap ${
                activeType === val
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:border-emerald-300 hover:text-emerald-600'
              }`}
              onClick={() => {
                if (activeType !== val) {
                  setLoading(true);
                  setActiveType(val);
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Category filter */}
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-3">
          <FontAwesomeIcon icon={faFilter} className="text-emerald-600 dark:text-emerald-400 text-xs" />
          <span className="text-xs font-bold uppercase tracking-[.14em] text-gray-500 dark:text-gray-400">Browse categories</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {categories.map(c => (
          <button
            key={c}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              activeCategory === c
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 hover:border-emerald-300 hover:text-emerald-600 dark:hover:text-emerald-400'
            }`}
            onClick={() => {
              if (activeCategory !== c) {
                setLoading(true);
                setActiveCategory(c);
              }
            }}
          >
            <span className="mr-1.5">{c ? CATEGORY_ICONS[c] || '🏪' : '✦'}</span>
            {CAT_LABELS[c] || c}
          </button>
        ))}
        </div>
      </div>

      {/* Count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{listings.length} {listings.length === 1 ? 'business' : 'businesses'} found</p>
        {(activeCategory || activeType || search) && (
          <button
            className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300"
            onClick={() => { setLoading(true); setActiveCategory(''); setActiveType(''); setSearch(''); setFilter({}); }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Listings grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading && (
          <div className="col-span-full py-16 text-center text-sm font-medium text-gray-400">Loading listings…</div>
        )}
        {!loading && listings.map(l => (
          <div
            key={l.id}
            className="group bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:border-emerald-300 dark:hover:border-emerald-700 hover:-translate-y-1 hover:shadow-xl shadow-sm"
            onClick={() => { setSelectedListing(l); navigate(`/listing/${l.id}`); }}
          >
            {/* Image area */}
            <div className="h-44 bg-gradient-to-br from-emerald-50 via-gray-50 to-amber-50 dark:from-emerald-950/40 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center text-5xl border-b border-gray-100 dark:border-gray-800 group-hover:from-emerald-100 dark:group-hover:from-emerald-900/40 transition-all duration-300">
              {CATEGORY_ICONS[l.category] || '🏪'}
            </div>

            {/* Body */}
            <div className="p-5">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide mb-3 ${
                l.listing_type === 'sell'
                  ? 'bg-red-50 dark:bg-red-950/30 text-red-500 border border-red-200 dark:border-red-800'
                  : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
              }`}>
                <FontAwesomeIcon icon={l.listing_type === 'sell' ? faTag : faShoppingCart} className="text-[9px]" />
                {l.listing_type === 'sell' ? 'For Sale' : 'Wanted'}
              </span>

              <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{l.title}</h3>

              <p className="text-sm text-gray-400 mb-3 flex items-center gap-1.5">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[10px]" />
                {l.city}, {l.state}
              </p>

              <p className="text-xl font-black bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent mb-3">
                ₹{Number(l.price).toLocaleString('en-IN')}
              </p>

              <div className="flex gap-2 flex-wrap">
                {l.furniture_included && (
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700 flex items-center gap-1">
                    <FontAwesomeIcon icon={faCouch} className="text-[9px]" /> Furniture
                  </span>
                )}
                {l.loan_eligible && (
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700 flex items-center gap-1">
                    <FontAwesomeIcon icon={faUniversity} className="text-[9px]" /> Loan
                  </span>
                )}
                <span className="text-[11px] px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700">
                  {CAT_LABELS[l.category] || l.category}
                </span>
              </div>
            </div>
          </div>
        ))}

        {!loading && listings.length === 0 && (
          <div className="col-span-full text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">🔎</div>
            <div className="text-lg font-medium">No listings found</div>
            <p className="text-sm mt-1">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
