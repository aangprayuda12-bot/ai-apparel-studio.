'use client';

import React, { useState } from 'react';
import { Plus, Layers, Trash2, Image as ImageIcon, Type, BadgeCheck } from 'lucide-react';
import { StudioAssetItem } from '@/lib/studioStorage';
import { Language } from '@/types/studio';

interface AssetLibraryProps {
  assets: StudioAssetItem[];
  lang: Language;
  onAddAsset: (item: Omit<StudioAssetItem, 'id'>) => void;
  onDeleteAsset: (id: string) => void;
  onInsertAssetToCanvas: (item: StudioAssetItem) => void;
}

export function AssetLibrary({
  assets,
  lang,
  onAddAsset,
  onDeleteAsset,
  onInsertAssetToCanvas,
}: AssetLibraryProps) {
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<StudioAssetItem['category']>('Graphic');
  const [styleTag, setStyleTag] = useState<string>('Industrial Engraving');
  const [textPreset, setTextPreset] = useState<string>('ARCHIVE // MARK');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddAsset({
      name: name.trim(),
      category,
      styleTag: styleTag.trim() || 'Editorial Studio',
      defaultColor: category === 'Emblem' ? '#D4F34A' : '#E8E4DC',
      textPreset: category !== 'Graphic' ? textPreset.trim() || name.trim() : undefined,
      fontStyle: category === 'Typography' ? 'serif' : 'mono',
    });
    setName('');
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
          {lang === 'id'
            ? 'FASE 5 · PUSTAKA ASET GRAFIS, TEKS & EMBLEM'
            : 'PHASE 5 · GRAPHIC, TYPE & EMBLEM ASSET LIBRARY'}
        </span>
        <h1 className="font-serif text-2xl text-[#F5F5F5] mt-0.5">
          {lang === 'id' ? 'Pustaka Aset Studio' : 'Studio Asset Library'}
        </h1>
      </div>

      {/* Add Asset Form */}
      <form
        onSubmit={handleCreate}
        className="border border-[#303030] bg-[#171717] rounded-[6px] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-4 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
            {lang === 'id' ? 'Nama Aset' : 'Asset Name'}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'id' ? 'Contoh: Tarot Sun Engraving' : 'e.g., Tarot Sun Engraving'}
            className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
          />
        </div>

        <div className="md:col-span-3 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
            {lang === 'id' ? 'Kategori Layer' : 'Layer Category'}
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as StudioAssetItem['category'])}
            className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
          >
            <option value="Graphic">Graphic</option>
            <option value="Typography">Typography</option>
            <option value="Emblem">Emblem</option>
          </select>
        </div>

        <div className="md:col-span-3 space-y-1">
          <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
            {lang === 'id' ? 'Tag Gaya' : 'Style Tag'}
          </label>
          <input
            type="text"
            value={styleTag}
            onChange={(e) => setStyleTag(e.target.value)}
            className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Simpan' : 'Add'}</span>
          </button>
        </div>

        {category !== 'Graphic' && (
          <div className="md:col-span-6 space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Teks Bawaan saat Dimasukkan ke Kanvas' : 'Default Canvas Text'}
            </label>
            <input
              type="text"
              value={textPreset}
              onChange={(e) => setTextPreset(e.target.value)}
              className="w-full px-3 py-1.5 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
            />
          </div>
        )}
      </form>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {assets.map((item) => (
          <div
            key={item.id}
            className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#A0A0A0]">
                <span className="inline-flex items-center gap-1.5">
                  {item.category === 'Typography' ? (
                    <Type className="w-3.5 h-3.5 text-[#D4F34A]" />
                  ) : item.category === 'Emblem' ? (
                    <BadgeCheck className="w-3.5 h-3.5 text-[#E8E4DC]" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-[#A0A0A0]" />
                  )}
                  {item.category}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteAsset(item.id)}
                  className="text-[#707070] hover:text-rose-400"
                  title="Delete asset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <h2 className="font-serif text-lg text-[#F5F5F5]">{item.name}</h2>
              <p className="font-mono text-[10px] text-[#707070]">{item.styleTag}</p>
            </div>

            <button
              type="button"
              onClick={() => onInsertAssetToCanvas(item)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[4px] bg-[#202020] border border-[#404040] hover:border-[#E8E4DC] font-mono text-[11px] text-[#E8E4DC]"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Masukkan ke Kanvas' : 'Send to Canvas'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
