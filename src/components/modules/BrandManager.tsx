'use client';

import React, { useState } from 'react';
import { BookmarkCheck, Plus, CheckCircle2, Sparkles } from 'lucide-react';
import { BrandProfile } from '@/lib/studioModulesStorage';
import { FitType, GarmentType, Language, PrintMethod } from '@/types/studio';

interface BrandManagerProps {
  brands: BrandProfile[];
  activeBrandId: string;
  lang: Language;
  onSelectActiveBrand: (id: string) => void;
  onAddBrand: (brand: Omit<BrandProfile, 'id'>) => void;
  onApplyBrandToSpec: (brand: BrandProfile) => void;
}

export function BrandManager({
  brands,
  activeBrandId,
  lang,
  onSelectActiveBrand,
  onAddBrand,
  onApplyBrandToSpec,
}: BrandManagerProps) {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [tagline, setTagline] = useState('');
  const [defaultGarment, setDefaultGarment] = useState<GarmentType>('T-Shirt');
  const [defaultFit, setDefaultFit] = useState<FitType>('Oversized');
  const [defaultPrintMethod, setDefaultPrintMethod] = useState<PrintMethod>('Screen Printing');
  const [appliedMsg, setAppliedMsg] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddBrand({
      name: name.trim(),
      handle: handle.trim() || `@${name.trim().toLowerCase().replace(/\s+/g, '')}`,
      tagline: tagline.trim() || 'Custom apparel brand identity profile.',
      defaultGarment,
      defaultFit,
      defaultPrintMethod,
      defaultPalette: 'Garment: Washed Charcoal (#171717) · Ink: Off-White (#E8E4DC)',
      defaultTypography: 'Editorial Serif + Technical Mono',
    });
    setName('');
    setHandle('');
    setTagline('');
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
            {lang === 'id' ? 'IDENTITAS & PRESET LABEL' : 'BRAND IDENTITY & PRESETS'}
          </span>
          <h1 className="font-serif text-2xl text-[#F5F5F5]">
            {lang === 'id' ? 'Identitas Brand' : 'Brand Manager'}
          </h1>
        </div>
        {appliedMsg && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4F34A]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {appliedMsg}
          </span>
        )}
      </div>

      {/* Create Brand Profile */}
      <form
        onSubmit={handleCreate}
        className="border border-[#303030] bg-[#171717] rounded-[6px] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-3 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
            {lang === 'id' ? 'Nama Brand' : 'Brand Name'}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VELTORA"
            className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
          />
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">Handle</label>
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@veltorastudio"
            className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
          />
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">Garment</label>
          <select
            value={defaultGarment}
            onChange={(e) => setDefaultGarment(e.target.value as GarmentType)}
            className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
          >
            <option value="T-Shirt">T-Shirt</option>
            <option value="Hoodie">Hoodie</option>
            <option value="Sweatshirt">Sweatshirt</option>
            <option value="Jersey">Jersey</option>
            <option value="Long Sleeve">Long Sleeve</option>
            <option value="Tank Top">Tank Top</option>
          </select>
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">Fit & Print</label>
          <div className="flex gap-1">
            <select
              value={defaultFit}
              onChange={(e) => setDefaultFit(e.target.value as FitType)}
              className="w-1/2 px-2 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
            >
              <option value="Oversized">Oversized</option>
              <option value="Boxy">Boxy</option>
              <option value="Regular">Regular</option>
              <option value="Slim">Slim</option>
            </select>
            <select
              value={defaultPrintMethod}
              onChange={(e) => setDefaultPrintMethod(e.target.value as PrintMethod)}
              className="w-1/2 px-2 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
            >
              <option value="Screen Printing">Screen</option>
              <option value="DTF">DTF</option>
              <option value="DTG">DTG</option>
              <option value="Embroidery">Bordir</option>
            </select>
          </div>
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Tambah Profil Brand' : 'Add Brand Profile'}</span>
          </button>
        </div>

        <div className="md:col-span-12 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
            {lang === 'id' ? 'Arah Brand / Tagline' : 'Brand Direction / Tagline'}
          </label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder={
              lang === 'id'
                ? 'Contoh: Streetwear monokrom dengan detail arsir industrial & oversized cut'
                : 'e.g., Monochrome streetwear with industrial hatching & oversized cut'
            }
            className="w-full px-3 py-1.5 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
          />
        </div>
      </form>

      {/* Brand Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {brands.map((brand) => {
          const isActive = brand.id === activeBrandId;
          return (
            <div
              key={brand.id}
              className={`border rounded-[6px] p-5 space-y-4 transition-colors ${
                isActive ? 'bg-[#1C1C1C] border-[#E8E4DC]' : 'bg-[#171717] border-[#303030]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <BookmarkCheck className="w-4 h-4 text-[#D4F34A]" />
                    <h2 className="font-serif text-2xl text-[#F5F5F5]">{brand.name}</h2>
                  </div>
                  <span className="font-mono text-[11px] text-[#707070]">{brand.handle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectActiveBrand(brand.id)}
                  className={`px-2.5 py-1 rounded-[3px] font-mono text-[10px] border ${
                    isActive
                      ? 'border-[#D4F34A] text-[#D4F34A] bg-[#D4F34A]/10'
                      : 'border-[#303030] text-[#A0A0A0] bg-[#101010]'
                  }`}
                >
                  {isActive ? (lang === 'id' ? 'AKTIF' : 'ACTIVE') : lang === 'id' ? 'Pilih' : 'Select'}
                </button>
              </div>

              <p className="text-xs text-[#A0A0A0] leading-relaxed">{brand.tagline}</p>

              <div className="p-3 rounded-[4px] bg-[#101010] border border-[#282828] font-mono text-[11px] space-y-1 text-[#E8E4DC]">
                <div>
                  DEFAULT: {brand.defaultGarment} · {brand.defaultFit} · {brand.defaultPrintMethod}
                </div>
                <div className="text-[#A0A0A0] text-[10px]">{brand.defaultPalette}</div>
                <div className="text-[#707070] text-[10px]">{brand.defaultTypography}</div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectActiveBrand(brand.id);
                  onApplyBrandToSpec(brand);
                  setAppliedMsg(
                    lang === 'id'
                      ? `Preset ${brand.name} diterapkan ke brief aktif.`
                      : `Preset ${brand.name} applied to active brief.`
                  );
                  setTimeout(() => setAppliedMsg(''), 3000);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Terapkan ke Brief Aktif' : 'Apply to Active Brief'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
