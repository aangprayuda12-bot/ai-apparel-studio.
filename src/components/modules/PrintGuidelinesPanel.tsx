'use client';

import React, { useState } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import { Language, PrintMethod } from '@/types/studio';

interface PrintGuidelinesPanelProps {
  lang: Language;
}

const METHOD_SPECS: Record<
  PrintMethod,
  {
    summaryId: string;
    summaryEn: string;
    rulesId: string[];
    rulesEn: string[];
  }
> = {
  'Screen Printing': {
    summaryId: 'Cocok untuk produksi batch/koleksi dengan separasi warna tegas dan rasa kain yang awet.',
    summaryEn: 'Ideal for batch apparel runs with clean color separation and durable fabric handfeel.',
    rulesId: [
      'Pisahkan warna tinta (spot color) dan hindari gradasi tipis tanpa halftone (disarankan 45–55 LPI).',
      'Jaga ketebalan garis minimum agar lubang screen tidak buntu saat proses afdruk.',
      'Beri jarak aman minimal 2–3 cm dari jahitan samping, kerah, dan lipatan bawah.',
    ],
    rulesEn: [
      'Separate spot colors cleanly and avoid micro-gradients without halftones (45–55 LPI recommended).',
      'Maintain minimum stroke thickness so mesh openings do not clog during exposure.',
      'Keep at least 2–3 cm clear of side seams, collar ribbing, and bottom hems.',
    ],
  },
  DTF: {
    summaryId: 'Fleksibel untuk grafis detail multi-warna, ilustrasi penuh, dan jumlah satuan maupun batch kecil.',
    summaryEn: 'Flexible for multi-color illustrations, fine shading, and short/on-demand runs.',
    rulesId: [
      'Pastikan latar belakang transparan bersih tanpa sisa tepi putih kasar (fringe/halo).',
      'Gunakan resolusi master 300 DPI sesuai ukuran fisik aktual (cm/inch) sebelum cetak film.',
      'Perhatikan area solid terlalu lebar agar sirkulasi udara dan kenyamanan pakai tetap terjaga.',
    ],
    rulesEn: [
      'Keep transparent alpha clean without rough white halos or stray semi-transparent pixels.',
      'Export at 300 DPI at actual physical dimensions (cm/inch) prior to film printing.',
      'Avoid oversized solid ink blocks that reduce breathability on heavy garments.',
    ],
  },
  DTG: {
    summaryId: 'Cocok untuk katun kombed berkualitas tinggi dengan gradasi warna natural menyatu dengan serat kain.',
    summaryEn: 'Suited for combed cotton with natural tonal gradients integrated into fabric fibers.',
    rulesId: [
      'Gunakan komposisi kain katun tinggi (100% cotton / combed) agar hasil pretreat dan tinta menempel rata.',
      'Sesuaikan lebar desain dengan ukuran platen mesin cetak pada tiap ukuran baju (S–XXL).',
      'Hindari teks super kecil di atas kain gelap yang membutuhkan lapisan putih dasar (underbase).',
    ],
    rulesEn: [
      'Use high-cotton combed fabrics for consistent pretreatment and ink adhesion.',
      'Match print width to garment platen limits across sizes (S–XXL).',
      'Avoid ultra-small text over dark garments that require a white underbase.',
    ],
  },
  Embroidery: {
    summaryId: 'Memberikan tekstur timbul elegan untuk crest, logo dada kiri, monogram, dan aksen koleksi.',
    summaryEn: 'Adds tactile raised relief for chest crests, monograms, and heritage collection marks.',
    rulesId: [
      'Gunakan desain sederhana, tegas, dan berdimensi ringkas (umumnya area dada kiri ~8–11 cm).',
      'Hindari detail garis super tipis atau huruf kecil di bawah ~5–6 mm yang sulit terbaca benang.',
      'Gunakan kain bergramasi cukup (misal 240–420 GSM) agar kain tidak mengerut saat ditarik hoop bordir.',
    ],
    rulesEn: [
      'Favor bold, clean shapes at compact dimensions (typically left chest ~8–11 cm).',
      'Avoid hairline strokes or tiny lettering under ~5–6 mm that lose legibility in thread.',
      'Use medium-to-heavyweight fabrics (e.g., 240–420 GSM) to prevent puckering inside the hoop.',
    ],
  },
};

export function PrintGuidelinesPanel({ lang }: PrintGuidelinesPanelProps) {
  const [selectedMethod, setSelectedMethod] = useState<PrintMethod>('Screen Printing');
  const current = METHOD_SPECS[selectedMethod];

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-[#E8E4DC]" />
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
              {lang === 'id' ? 'REFERENSI TEKNIS PRE-PRESS' : 'PRE-PRESS TECHNICAL REFERENCE'}
            </span>
            <h1 className="font-serif text-2xl text-[#F5F5F5]">
              {lang === 'id' ? 'Standar Produksi' : 'Print Guidelines'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['Screen Printing', 'DTF', 'DTG', 'Embroidery'] as PrintMethod[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMethod(m)}
              className={`px-3 py-1.5 rounded-[4px] font-mono text-xs border ${
                selectedMethod === m
                  ? 'bg-[#E8E4DC] text-[#101010] border-[#E8E4DC] font-semibold'
                  : 'bg-[#101010] text-[#A0A0A0] border-[#303030] hover:text-[#F5F5F5]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-6 space-y-5">
        <div className="space-y-1 border-b border-[#303030] pb-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#D4F34A]">
            {selectedMethod}
          </span>
          <h2 className="font-serif text-2xl text-[#F5F5F5]">
            {lang === 'id' ? current.summaryId : current.summaryEn}
          </h2>
        </div>

        <div className="space-y-3">
          {(lang === 'id' ? current.rulesId : current.rulesEn).map((rule, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-[4px] bg-[#101010] border border-[#2A2A2A] flex items-start gap-3"
            >
              <CheckCircle2 className="w-4 h-4 text-[#E8E4DC] shrink-0 mt-0.5" />
              <p className="text-xs text-[#F5F5F5] leading-relaxed">{rule}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
