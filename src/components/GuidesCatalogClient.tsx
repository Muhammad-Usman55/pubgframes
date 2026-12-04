'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { GuideArticle } from '@/data/guides';
import { Clock, Search, X } from 'lucide-react';

const CATEGORIES = ['All', 'Hardware', 'Optimization', 'Settings', 'Competitive'] as const;
type CategoryFilter = typeof CATEGORIES[number];

export function GuidesCatalogClient({ guides }: { guides: GuideArticle[] }) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [query, setQuery] = useState('');

  const filteredGuides = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return guides.filter((guide) => {
      if (selectedCategory !== 'All' && guide.category !== selectedCategory) return false;
      if (!clean) return true;
      return (
        guide.title.toLowerCase().includes(clean) ||
        guide.excerpt.toLowerCase().includes(clean) ||
        guide.category.toLowerCase().includes(clean)
      );
    });
  }, [guides, selectedCategory, query]);

  return (
    <div className="space-y-6">
      <div className="p-4 sm:p-5 rounded-lg bg-[#ffffff] border border-[#e2e5ea] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0b0c0e] text-white'
                    : 'bg-[#eef0f3] text-[#3d4350] hover:text-[#0b0c0e]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#525866] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides (e.g. 120 FPS, gyro)..."
            aria-label="Search guides"
            className="w-full pl-9 pr-9 py-2.5 sm:py-2 rounded-md bg-[#eef0f3] text-base sm:text-sm text-[#0b0c0e] placeholder-[#525866] focus:outline-none focus:ring-2 focus:ring-[#1f2de6]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear guide search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#525866] hover:text-[#0b0c0e] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredGuides.length === 0 ? (
        <div className="p-10 rounded-lg bg-[#ffffff] border border-[#e2e5ea] text-center space-y-3">
          <p className="text-[15px] text-[#525866]">No guides matched your current filter.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
            className="px-4 py-2 rounded-md bg-[#1f2de6] text-white text-sm font-medium cursor-pointer"
          >
            Show all guides
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredGuides.map((guide) => (
            <article
              key={guide.id}
              className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] hover:border-[#c5cbd4] transition-colors duration-150 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[13px] text-[#525866]">
                  <span className="px-2.5 py-0.5 rounded bg-[#eef0f3] text-[#0b0c0e] font-medium">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {guide.readTime}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-[#0b0c0e] leading-snug">
                  <Link href={`/guides/${guide.slug}`} className="hover:text-[#1f2de6]">
                    {guide.title}
                  </Link>
                </h3>

                <p className="text-[15px] text-[#525866] leading-relaxed line-clamp-3">
                  {guide.excerpt}
                </p>
              </div>

              <div className="pt-4 flex items-center justify-between text-[14px]">
                <span className="text-[#525866]">{guide.author.name}</span>
                <Link href={`/guides/${guide.slug}`} className="text-[#1f2de6] font-medium hover:underline">
                  Read article
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
