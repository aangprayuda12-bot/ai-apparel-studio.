import { FitType, GarmentType, PrintMethod } from '@/types/studio';

export type FieldSource = 'user' | 'ai' | 'undecided';

export interface SpecField<T extends string> {
  value: T;
  source: FieldSource;
  noteId: string;
  noteEn: string;
}

export type PlacementOption =
  | 'Full Back'
  | 'Center Chest'
  | 'Left Chest'
  | 'Front + Back'
  | 'Sleeve'
  | 'Bottom Hem';

export type FrontZoneOption = 'Left Chest' | 'Center Chest' | 'Full Chest' | 'None';
export type BackZoneOption = 'Full Back' | 'Upper Back Yoke' | 'Lower Back Hem' | 'None';
export type PrintSizeOption =
  | 'Small (8-10 cm)'
  | 'Medium (18-22 cm)'
  | 'Large (28-32 cm)'
  | 'Oversized Master (35-42 cm)';

export interface DesignBriefSpec {
  rawPrompt: string;
  referenceImageName?: string;
  referenceImageUrl?: string;
  title: string;
  garment: SpecField<GarmentType>;
  fit: SpecField<FitType>;
  placement: SpecField<PlacementOption>;
  frontZone: SpecField<FrontZoneOption>;
  frontSize: SpecField<PrintSizeOption>;
  backZone: SpecField<BackZoneOption>;
  backSize: SpecField<PrintSizeOption>;
  printMethod: SpecField<PrintMethod>;
  visualStyle: SpecField<string>;
  palette: SpecField<string>;
  typography: SpecField<string>;
  density: SpecField<string>;
  approvalMode: 'require-approval' | 'auto-continue';
  approved: boolean;
  lastPatchSummaryId?: string;
  lastPatchSummaryEn?: string;
  lastPatchLogId?: string;
  lastPatchLogEn?: string;
  workflowState: string;
}

export function createInitialSpec(prompt = ''): DesignBriefSpec {
  return {
    rawPrompt: prompt,
    referenceImageName: '',
    referenceImageUrl: '',
    title: 'Untitled Capsule Concept',
    garment: {
      value: 'T-Shirt',
      source: 'ai',
      noteId: 'Default editorial tee; bisa diganti di Langkah 02.',
      noteEn: 'Default editorial tee; adjustable in Step 02.',
    },
    fit: {
      value: 'Oversized',
      source: 'ai',
      noteId: 'Potongan dropped-shoulder untuk proporsi grafis modern.',
      noteEn: 'Dropped-shoulder silhouette for modern graphic proportion.',
    },
    placement: {
      value: 'Full Back',
      source: 'ai',
      noteId: 'Fokus area cetak punggung penuh sebagai titik pusat.',
      noteEn: 'Full back print zone prioritized as focal anchor.',
    },
    frontZone: {
      value: 'Left Chest',
      source: 'ai',
      noteId: 'Aksen dada kiri ringkas sebagai pelengkap depan.',
      noteEn: 'Compact left chest accent complementing the back master.',
    },
    frontSize: {
      value: 'Small (8-10 cm)',
      source: 'ai',
      noteId: 'Ukuran standar emblem/logo dada kiri.',
      noteEn: 'Standard size for left chest emblem or mark.',
    },
    backZone: {
      value: 'Full Back',
      source: 'ai',
      noteId: 'Area utama punggung untuk grafis dominan.',
      noteEn: 'Primary back zone for hero artwork.',
    },
    backSize: {
      value: 'Large (28-32 cm)',
      source: 'ai',
      noteId: 'Ukuran proporsional untuk grafis punggung utama.',
      noteEn: 'Balanced dimension for main back graphic.',
    },
    printMethod: {
      value: 'Screen Printing',
      source: 'ai',
      noteId: 'Cocok untuk separasi warna tajam & produksi koleksi.',
      noteEn: 'Suited for crisp spot ink separation & batch runs.',
    },
    visualStyle: {
      value: 'Industrial Engraving & Hatching',
      source: 'ai',
      noteId: 'Arsir garis monokrom berkarakter teknikal.',
      noteEn: 'Technical line-hatching & engraving aesthetic.',
    },
    palette: {
      value: 'Garment: Washed Charcoal (#181818) · Ink: Off-White (#E8E4DC)',
      source: 'ai',
      noteId: 'Kontras tinggi untuk keterbacaan grafis & tipografi.',
      noteEn: 'High-contrast pairing for artwork & typography clarity.',
    },
    typography: {
      value: 'Editorial Serif + Technical Mono',
      source: 'ai',
      noteId: 'Kombinasi judul editorial dan label kode teknis.',
      noteEn: 'Pairing editorial display type with technical mono codes.',
    },
    density: {
      value: 'Balanced Hero + Negative Space',
      source: 'ai',
      noteId: 'Menjaga ruang kosong kain agar tetap breathable.',
      noteEn: 'Preserves garment negative space for clean balance.',
    },
    approvalMode: 'require-approval',
    approved: false,
    workflowState: 'DRAFT',
  };
}

export function parseBriefFromPrompt(
  prompt: string,
  existing?: DesignBriefSpec,
  referenceMeta?: { name?: string; dataUrl?: string }
): DesignBriefSpec {
  const base = existing ? { ...existing } : createInitialSpec(prompt);
  const cleaned = prompt.trim();
  const lower = cleaned.toLowerCase();

  const refName = referenceMeta?.name ?? base.referenceImageName ?? '';
  const refUrl = referenceMeta?.dataUrl ?? base.referenceImageUrl ?? '';

  if (!cleaned && !refName) {
    return {
      ...base,
      rawPrompt: '',
      approved: false,
    workflowState: 'DRAFT',
    };
  }

  let garment: GarmentType = base.garment.value;
  let garmentSource: FieldSource = base.garment.source;
  if (lower.includes('hoodie')) {
    garment = 'Hoodie';
    garmentSource = 'user';
  } else if (lower.includes('sweatshirt') || lower.includes('crewneck')) {
    garment = 'Sweatshirt';
    garmentSource = 'user';
  } else if (lower.includes('jersey') || lower.includes('futsal')) {
    garment = 'Jersey';
    garmentSource = 'user';
  } else if (lower.includes('long sleeve') || lower.includes('lengan panjang')) {
    garment = 'Long Sleeve';
    garmentSource = 'user';
  } else if (lower.includes('tank')) {
    garment = 'Tank Top';
    garmentSource = 'user';
  } else if (lower.includes('kaos') || lower.includes('tee') || lower.includes('t-shirt') || lower.includes('shirt')) {
    garment = 'T-Shirt';
    garmentSource = 'user';
  }

  let fit: FitType = base.fit.value;
  let fitSource: FieldSource = base.fit.source;
  if (lower.includes('oversized') || lower.includes('drop shoulder') || lower.includes('gombrong')) {
    fit = 'Oversized';
    fitSource = 'user';
  } else if (lower.includes('boxy')) {
    fit = 'Boxy';
    fitSource = 'user';
  } else if (lower.includes('slim')) {
    fit = 'Slim';
    fitSource = 'user';
  } else if (lower.includes('regular') || lower.includes('standar')) {
    fit = 'Regular';
    fitSource = 'user';
  }

  let placement: PlacementOption = base.placement.value;
  let placementSource: FieldSource = base.placement.source;
  let frontZone: FrontZoneOption = base.frontZone.value;
  let backZone: BackZoneOption = base.backZone.value;
  let frontSize: PrintSizeOption = base.frontSize.value;
  let backSize: PrintSizeOption = base.backSize.value;

  const mentionsFront = lower.includes('depan') || lower.includes('front') || lower.includes('dada');
  const mentionsBack = lower.includes('belakang') || lower.includes('back') || lower.includes('punggung');

  if (mentionsFront && mentionsBack) {
    placement = 'Front + Back';
    placementSource = 'user';
    frontZone = lower.includes('full') ? 'Full Chest' : 'Left Chest';
    frontSize = lower.includes('full') ? 'Medium (18-22 cm)' : 'Small (8-10 cm)';
    backZone = 'Full Back';
    backSize = 'Large (28-32 cm)';
  } else if (lower.includes('left chest') || lower.includes('dada kiri')) {
    placement = 'Left Chest';
    placementSource = 'user';
    frontZone = 'Left Chest';
    frontSize = 'Small (8-10 cm)';
    backZone = 'None';
  } else if (lower.includes('center chest') || lower.includes('dada tengah') || mentionsFront) {
    placement = 'Center Chest';
    placementSource = 'user';
    frontZone = 'Center Chest';
    frontSize = 'Medium (18-22 cm)';
    backZone = 'None';
  } else if (mentionsBack) {
    placement = 'Full Back';
    placementSource = 'user';
    backZone = 'Full Back';
    backSize = lower.includes('oversize') || lower.includes('besar') ? 'Oversized Master (35-42 cm)' : 'Large (28-32 cm)';
    frontZone = 'None';
  }

  let printMethod: PrintMethod = base.printMethod.value;
  let printSource: FieldSource = base.printMethod.source;
  if (lower.includes('bordir') || lower.includes('embroidery')) {
    printMethod = 'Embroidery';
    printSource = 'user';
  } else if (lower.includes('dtf')) {
    printMethod = 'DTF';
    printSource = 'user';
  } else if (lower.includes('dtg')) {
    printMethod = 'DTG';
    printSource = 'user';
  } else if (lower.includes('sablon') || lower.includes('screen') || lower.includes('plastisol') || lower.includes('rubber')) {
    printMethod = 'Screen Printing';
    printSource = 'user';
  }

  let visualStyle = base.visualStyle.value;
  let styleSource: FieldSource = base.visualStyle.source;
  if (lower.includes('engraving') || lower.includes('ukir') || lower.includes('arsir') || lower.includes('hatching')) {
    visualStyle = 'Industrial Engraving & Hatching';
    styleSource = 'user';
  } else if (lower.includes('tarot') || lower.includes('mistis') || lower.includes('okult')) {
    visualStyle = 'Archival Tarot & Mystical Linework';
    styleSource = 'user';
  } else if (lower.includes('skate') || lower.includes('retro') || lower.includes('90s')) {
    visualStyle = '90s Skate & Retro Streetwear';
    styleSource = 'user';
  } else if (lower.includes('minimal') || lower.includes('bersih') || lower.includes('clean')) {
    visualStyle = 'Minimal High-Contrast Editorial';
    styleSource = 'user';
  } else if (lower.includes('anime') || lower.includes('manga') || lower.includes('komik')) {
    visualStyle = 'Graphic Comic & Inked Illustration';
    styleSource = 'user';
  } else if (refName) {
    visualStyle = `Reference Inspired (${refName})`;
    styleSource = 'user';
  }

  let palette = base.palette.value;
  let paletteSource: FieldSource = base.palette.source;
  if (lower.includes('putih') || lower.includes('white') || lower.includes('bone') || lower.includes('cream')) {
    palette = 'Garment: Vintage Bone (#E8E4DC) · Ink: Charcoal (#101010)';
    paletteSource = 'user';
  } else if (lower.includes('lime') || lower.includes('neon') || lower.includes('hijau stabilo')) {
    palette = 'Garment: Jet Black (#101010) · Accent: Electric Lime (#D4F34A)';
    paletteSource = 'user';
  } else if (lower.includes('merah') || lower.includes('crimson') || lower.includes('maroon')) {
    palette = 'Garment: Deep Charcoal (#141414) · Accent: Crimson (#DC2626)';
    paletteSource = 'user';
  } else if (lower.includes('hitam') || lower.includes('black') || lower.includes('gelap') || lower.includes('dark')) {
    palette = 'Garment: Washed Charcoal (#181818) · Ink: Off-White (#E8E4DC)';
    paletteSource = 'user';
  }

  const typography: SpecField<string> =
    lower.includes('mono') || lower.includes('kode') || lower.includes('teknis')
      ? {
          value: 'Technical Mono + Condensed Label',
          source: 'user',
          noteId: 'Terdeteksi dari permintaan gaya huruf teknis/mono.',
          noteEn: 'Detected from technical/mono typography request.',
        }
      : lower.includes('serif') || lower.includes('editorial') || lower.includes('klasik')
        ? {
            value: 'Editorial Serif + Clean Sans',
            source: 'user',
            noteId: 'Terdeteksi dari permintaan gaya huruf editorial/serif.',
            noteEn: 'Detected from editorial/serif typography request.',
          }
        : {
            value: base.typography.value,
            source: 'undecided',
            noteId: 'Belum disebutkan spesifik—bisa dipilih di Langkah 06.',
            noteEn: 'Not explicitly specified—choose in Step 06.',
          };

  const density: SpecField<string> =
    lower.includes('ramai') || lower.includes('penuh') || lower.includes('padat')
      ? {
          value: 'Rich Multi-Element Composition',
          source: 'user',
          noteId: 'Komposisi padat sesuai arahan desain.',
          noteEn: 'Dense multi-element layout per direction.',
        }
      : lower.includes('simpel') || lower.includes('minimalis') || lower.includes('polos')
        ? {
            value: 'Minimalist Single Focal Point',
            source: 'user',
            noteId: 'Fokus tunggal dengan ruang kosong luas.',
            noteEn: 'Minimalist focal mark with generous space.',
          }
        : {
            value: base.density.value,
            source: 'ai',
            noteId: 'Keseimbangan elemen grafis & ruang kain disarankan AI.',
            noteEn: 'Balanced artwork-to-fabric ratio recommended by AI.',
          };

  const words = cleaned
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 4);

  const derivedTitle =
    words.length > 0
      ? words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')
      : refName
        ? `Ref: ${refName.replace(/\.[^.]+$/, '')}`
        : 'Untitled Capsule Concept';

  return {
    ...base,
    rawPrompt: cleaned || `Referensi gambar: ${refName}`,
    referenceImageName: refName,
    referenceImageUrl: refUrl,
    title: derivedTitle,
    garment: {
      value: garment,
      source: garmentSource,
      noteId: garmentSource === 'user' ? 'Terdeteksi langsung dari brief kamu.' : 'Saran awal AI.',
      noteEn: garmentSource === 'user' ? 'Detected directly from your brief.' : 'Initial AI recommendation.',
    },
    fit: {
      value: fit,
      source: fitSource,
      noteId: fitSource === 'user' ? 'Terdeteksi dari brief kamu.' : 'Saran potongan AI.',
      noteEn: fitSource === 'user' ? 'Detected from your brief.' : 'AI fit suggestion.',
    },
    placement: {
      value: placement,
      source: placementSource,
      noteId: placementSource === 'user' ? 'Area cetak sesuai brief kamu.' : 'Saran area cetak AI.',
      noteEn: placementSource === 'user' ? 'Print area from your brief.' : 'AI print placement suggestion.',
    },
    frontZone: {
      value: frontZone,
      source: placementSource === 'user' && mentionsFront ? 'user' : 'ai',
      noteId: `Zona depan: ${frontZone}.`,
      noteEn: `Front zone: ${frontZone}.`,
    },
    frontSize: {
      value: frontSize,
      source: 'ai',
      noteId: `Ukuran depan: ${frontSize}.`,
      noteEn: `Front size: ${frontSize}.`,
    },
    backZone: {
      value: backZone,
      source: placementSource === 'user' && mentionsBack ? 'user' : 'ai',
      noteId: `Zona belakang: ${backZone}.`,
      noteEn: `Back zone: ${backZone}.`,
    },
    backSize: {
      value: backSize,
      source: 'ai',
      noteId: `Ukuran belakang: ${backSize}.`,
      noteEn: `Back size: ${backSize}.`,
    },
    printMethod: {
      value: printMethod,
      source: printSource,
      noteId: printSource === 'user' ? 'Metode cetak sesuai brief.' : 'Saran metode cetak AI.',
      noteEn: printSource === 'user' ? 'Print method from brief.' : 'AI print method suggestion.',
    },
    visualStyle: {
      value: visualStyle,
      source: styleSource,
      noteId: refName
        ? `Mengacu pada contoh gambar "${refName}" & brief.`
        : styleSource === 'user'
          ? 'Gaya visual terdeteksi dari brief.'
          : 'Saran gaya visual AI.',
      noteEn: refName
        ? `Anchored to reference image "${refName}" & brief.`
        : styleSource === 'user'
          ? 'Visual style detected from brief.'
          : 'AI visual style suggestion.',
    },
    palette: {
      value: palette,
      source: paletteSource,
      noteId: paletteSource === 'user' ? 'Warna terdeteksi dari brief.' : 'Saran palet kontras AI.',
      noteEn: paletteSource === 'user' ? 'Colorway from brief.' : 'AI contrast palette suggestion.',
    },
    typography,
    density,
    approved: false,
    workflowState: 'DRAFT',
  };
}

export function applyTargetedPatch(
  current: DesignBriefSpec,
  patchInstruction: string
): { updated: DesignBriefSpec; summaryId: string; summaryEn: string } {
  const raw = patchInstruction.trim();
  const lower = raw.toLowerCase();
  if (!raw) {
    return {
      updated: current,
      summaryId: 'Tidak ada perubahan diterapkan.',
      summaryEn: 'No patch applied.',
    };
  }

  const next: DesignBriefSpec = { ...current };
  const changesId: string[] = [];
  const changesEn: string[] = [];

  if (lower.includes('left chest') || lower.includes('dada kiri')) {
    next.frontZone = {
      value: 'Left Chest',
      source: 'user',
      noteId: 'Diubah via revisi terarah ke Left Chest.',
      noteEn: 'Updated via targeted patch to Left Chest.',
    };
    next.frontSize = {
      value: 'Small (8-10 cm)',
      source: 'user',
      noteId: 'Ukuran disesuaikan ke Small (8-10 cm).',
      noteEn: 'Size adjusted to Small (8-10 cm).',
    };
    changesId.push('Zona depan -> Left Chest (Small 8-10 cm)');
    changesEn.push('Front zone -> Left Chest (Small 8-10 cm)');
  } else if (lower.includes('center chest') || lower.includes('dada tengah')) {
    next.frontZone = {
      value: 'Center Chest',
      source: 'user',
      noteId: 'Diubah via revisi terarah ke Center Chest.',
      noteEn: 'Updated via targeted patch to Center Chest.',
    };
    changesId.push('Zona depan -> Center Chest');
    changesEn.push('Front zone -> Center Chest');
  }

  if (lower.includes('full back') || lower.includes('punggung penuh')) {
    next.backZone = {
      value: 'Full Back',
      source: 'user',
      noteId: 'Zona belakang diarahkan ke Full Back.',
      noteEn: 'Back zone set to Full Back.',
    };
    changesId.push('Zona belakang -> Full Back');
    changesEn.push('Back zone -> Full Back');
  }

  if (lower.includes('bordir') || lower.includes('embroidery')) {
    next.printMethod = {
      value: 'Embroidery',
      source: 'user',
      noteId: 'Metode cetak diubah ke Embroidery.',
      noteEn: 'Print method switched to Embroidery.',
    };
    changesId.push('Metode cetak -> Embroidery');
    changesEn.push('Print method -> Embroidery');
  } else if (lower.includes('dtf')) {
    next.printMethod = {
      value: 'DTF',
      source: 'user',
      noteId: 'Metode cetak diubah ke DTF.',
      noteEn: 'Print method switched to DTF.',
    };
    changesId.push('Metode cetak -> DTF');
    changesEn.push('Print method -> DTF');
  } else if (lower.includes('sablon') || lower.includes('screen')) {
    next.printMethod = {
      value: 'Screen Printing',
      source: 'user',
      noteId: 'Metode cetak diubah ke Screen Printing.',
      noteEn: 'Print method switched to Screen Printing.',
    };
    changesId.push('Metode cetak -> Screen Printing');
    changesEn.push('Print method -> Screen Printing');
  }

  if (lower.includes('boxy')) {
    next.fit = {
      value: 'Boxy',
      source: 'user',
      noteId: 'Potongan diubah ke Boxy.',
      noteEn: 'Fit updated to Boxy.',
    };
    changesId.push('Potongan -> Boxy');
    changesEn.push('Fit -> Boxy');
  } else if (lower.includes('oversized')) {
    next.fit = {
      value: 'Oversized',
      source: 'user',
      noteId: 'Potongan diubah ke Oversized.',
      noteEn: 'Fit updated to Oversized.',
    };
    changesId.push('Potongan -> Oversized');
    changesEn.push('Fit -> Oversized');
  }

  if (changesId.length === 0) {
    next.density = {
      value: `${current.density.value} · Patch: "${raw}"`,
      source: 'user',
      noteId: 'Catatan revisi terarah diterapkan tanpa mereset bagian lain.',
      noteEn: 'Targeted revision note applied without resetting other fields.',
    };
    changesId.push(`Catatan revisi "${raw}" ditambahkan`);
    changesEn.push(`Revision note "${raw}" applied`);
  }

  const summaryId = changesId.join(' · ');
  const summaryEn = changesEn.join(' · ');
  next.lastPatchSummaryId = summaryId;
  next.lastPatchSummaryEn = summaryEn;
  next.approved = false;

  return { updated: next, summaryId, summaryEn };
}

export function applyTargetedRevision(
  current: DesignBriefSpec,
  patchInstruction: string
): DesignBriefSpec {
  const res = applyTargetedPatch(current, patchInstruction);
  return {
    ...res.updated,
    lastPatchLogId: res.summaryId,
    lastPatchLogEn: res.summaryEn,
    workflowState: res.updated.approved ? 'APPROVED' : 'DRAFT_PATCHED',
  };
}


