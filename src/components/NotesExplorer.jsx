import React, { useState, useMemo, memo } from 'react';
import { noteCategories, fragranceNotes } from '../data/notes';
import { useProducts } from '../context/ProductContext';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from './ProductCard';

export const NotesExplorer = memo(() => {
  const { products } = useProducts();
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'top', 'heart', 'base'
  const [selectedNote, setSelectedNote] = useState(fragranceNotes[0]); // default Bergamot

  const filteredNotes = useMemo(() => (
    activeTab === 'all'
      ? fragranceNotes
      : fragranceNotes.filter(n => n.type === activeTab)
  ), [activeTab]);

  const matchingProducts = useMemo(() => {
    const noteName = selectedNote.name.toLowerCase();
    const noteWord = selectedNote.id.toLowerCase();
    const matchesList = (list) =>
      list.some(item => {
        const itemLower = item.toLowerCase();
        return itemLower.includes(noteName) || itemLower.includes(noteWord);
      });

    return products.filter(p =>
      matchesList(p.topNotes) || matchesList(p.heartNotes) || matchesList(p.baseNotes)
    ).slice(0, 4);
  }, [products, selectedNote]);

  return (
    <section className="py-16 sm:py-24 bg-white/60 border-y border-luxury-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
            The Anatomy of Scent
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal">
            Fragrance Notes Explorer
          </h2>
          <p className="text-sm sm:text-base text-charcoal/70 mt-3">
            Every fine perfume is an olfactory symphony composed of three distinct stages. Explore rare natural essences and discover perfumes built around them.
          </p>
        </div>

        {/* 3 Pyramids Explanatory Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          <div className="bg-white p-6 rounded-2xl border border-luxury-border shadow-sm hover:border-gold/50 transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-xs uppercase tracking-wider mb-4 border border-emerald-100">
              Top
            </div>
            <h4 className="font-serif text-xl font-bold text-charcoal mb-1">
              {noteCategories.top.title}
            </h4>
            <span className="text-xs text-gold font-semibold uppercase tracking-wider block mb-2">
              {noteCategories.top.tagline}
            </span>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              {noteCategories.top.description}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-luxury-border shadow-sm hover:border-gold/50 transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-800 flex items-center justify-center font-bold text-xs uppercase tracking-wider mb-4 border border-rose-100">
              Heart
            </div>
            <h4 className="font-serif text-xl font-bold text-charcoal mb-1">
              {noteCategories.heart.title}
            </h4>
            <span className="text-xs text-gold font-semibold uppercase tracking-wider block mb-2">
              {noteCategories.heart.tagline}
            </span>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              {noteCategories.heart.description}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-luxury-border shadow-sm hover:border-gold/50 transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center font-bold text-xs uppercase tracking-wider mb-4 border border-amber-100">
              Base
            </div>
            <h4 className="font-serif text-xl font-bold text-charcoal mb-1">
              {noteCategories.base.title}
            </h4>
            <span className="text-xs text-gold font-semibold uppercase tracking-wider block mb-2">
              {noteCategories.base.tagline}
            </span>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              {noteCategories.base.description}
            </p>
          </div>
        </div>

        {/* Note Filter Tabs */}
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {[
            { id: 'all', label: 'All Raw Essences' },
            { id: 'top', label: 'Top Notes' },
            { id: 'heart', label: 'Heart Notes' },
            { id: 'base', label: 'Base Notes' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'bg-charcoal text-ivory shadow-md'
                  : 'bg-white border border-luxury-border text-charcoal/70 hover:border-gold'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Note Buttons Carousel/Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-10">
          {filteredNotes.map((note) => {
            const isSelected = selectedNote.id === note.id;
            return (
              <button
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className={`p-3 rounded-xl border text-left transition-[transform,background-color,border-color] duration-200 flex flex-col justify-between transform-gpu ${
                  isSelected
                    ? 'bg-charcoal text-ivory border-gold shadow-lg scale-[1.02] ring-2 ring-gold/40'
                    : 'bg-white hover:bg-ivory border-luxury-border text-charcoal hover:border-gold/40'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gold">
                    {note.type} note
                  </span>
                  <span className="text-[10px] opacity-60">
                    {note.family}
                  </span>
                </div>
                <h5 className="font-serif text-sm font-bold tracking-wide">
                  {note.name}
                </h5>
              </button>
            );
          })}
        </div>

        {/* Selected Note Spotlight Banner */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-luxury-border shadow-sm mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="aspect-square sm:aspect-video md:aspect-square rounded-xl overflow-hidden bg-ivory">
              <img
                src={selectedNote.image}
                alt={selectedNote.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-2 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-gold/15 text-gold font-bold text-xs uppercase tracking-wider rounded-full">
                  {selectedNote.type} Note Spotlight
                </span>
                <span className="text-xs text-charcoal/60 font-medium">
                  Origin: {selectedNote.origin}
                </span>
              </div>
              <h3 className="font-serif text-3xl font-bold text-charcoal">
                {selectedNote.name}
              </h3>
              <p className="text-sm text-charcoal/80 leading-relaxed">
                {selectedNote.description}
              </p>
              <div className="p-3.5 bg-ivory rounded-xl border border-luxury-border/60 text-xs">
                <strong className="text-charcoal font-semibold">Olfactory Profile:</strong> {selectedNote.scentProfile}
              </div>
              <div className="pt-2">
                <Link
                  to={`/shop?search=${encodeURIComponent(selectedNote.name)}`}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-charcoal hover:text-gold transition-colors"
                >
                  <span>Search all perfumes featuring {selectedNote.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Matching Perfumes Showcase */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gold">Curated Recommendations</span>
              <h3 className="font-serif text-2xl font-bold text-charcoal">
                Iconic Fragrances Featuring {selectedNote.name}
              </h3>
            </div>
            <Link
              to={`/shop?search=${encodeURIComponent(selectedNote.name)}`}
              className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {matchingProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

NotesExplorer.displayName = 'NotesExplorer';
