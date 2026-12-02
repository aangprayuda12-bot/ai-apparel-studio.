'use client';

import React, { useEffect, useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Type,
  Image as ImageIcon,
  BadgeCheck,
  FlipHorizontal2,
  RotateCcw,
  Download,
} from 'lucide-react';
import { DesignBriefSpec } from '@/lib/copilotEngine';
import { Language } from '@/types/studio';

export type LayerKind = 'graphic' | 'typography' | 'emblem' | 'image';
export type GarmentSide = 'front' | 'back';

export interface CanvasLayer {
  id: string;
  name: string;
  kind: LayerKind;
  side: GarmentSide;
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  color: string;
  textContent?: string;
  fontStyle?: 'serif' | 'mono' | 'sans' | 'gothic';
  imageUrl?: string;
}

interface LayeredCanvasEditorProps {
  spec: DesignBriefSpec;
  layers: CanvasLayer[];
  onChangeLayers: React.Dispatch<React.SetStateAction<CanvasLayer[]>>;
  lang: Language;
  onGoToMockup?: () => void;
}

const imageCache = new Map<string, HTMLImageElement>();

function loadCachedImage(url: string, onReady: () => void): HTMLImageElement | null {
  const existing = imageCache.get(url);
  if (existing) {
    if (existing.complete) return existing;
    return null;
  }
  const img = new Image();
  img.onload = () => {
    onReady();
  };
  img.src = url;
  imageCache.set(url, img);
  return null;
}

function buildInitialLayersFromSpec(spec: DesignBriefSpec): CanvasLayer[] {
  const nextLayers: CanvasLayer[] = [];

  const hasFront =
    spec.frontZone.value !== 'None' ||
    spec.placement.value === 'Center Chest' ||
    spec.placement.value === 'Left Chest' ||
    spec.placement.value === 'Front + Back';

  const hasBack =
    spec.backZone.value !== 'None' ||
    spec.placement.value === 'Full Back' ||
    spec.placement.value === 'Front + Back';

  const inkColor = spec.palette.value.includes('#D4F34A')
    ? '#D4F34A'
    : spec.palette.value.includes('Charcoal (#101010)')
      ? '#101010'
      : spec.palette.value.includes('Crimson')
        ? '#DC2626'
        : '#E8E4DC';

  const fontStyle: NonNullable<CanvasLayer['fontStyle']> =
    spec.typography.value.toLowerCase().includes('mono')
      ? 'mono'
      : spec.typography.value.toLowerCase().includes('gothic')
        ? 'gothic'
        : spec.typography.value.toLowerCase().includes('grotesque') ||
            spec.typography.value.toLowerCase().includes('sans')
          ? 'sans'
          : 'serif';

  if (hasBack) {
    if (spec.referenceImageUrl) {
      nextLayers.push({
        id: 'layer-back-ref-image',
        name: spec.referenceImageName || 'Imported Reference',
        kind: 'image',
        side: 'back',
        visible: true,
        locked: false,
        x: 50,
        y: 48,
        scale: 100,
        rotation: 0,
        color: inkColor,
        imageUrl: spec.referenceImageUrl,
      });
    } else {
      nextLayers.push({
        id: 'layer-back-graphic',
        name: `Back Artwork · ${spec.visualStyle.value.split(' ')[0]}`,
        kind: 'graphic',
        side: 'back',
        visible: true,
        locked: false,
        x: 50,
        y: 46,
        scale: 105,
        rotation: 0,
        color: inkColor,
      });
    }

    nextLayers.push({
      id: 'layer-back-type',
      name: 'Back Editorial Label',
      kind: 'typography',
      side: 'back',
      visible: true,
      locked: false,
      x: 50,
      y: 74,
      scale: 95,
      rotation: 0,
      color: inkColor,
      textContent: spec.title.toUpperCase(),
      fontStyle,
    });
  }

  if (hasFront) {
    const isLeftChest = spec.frontZone.value === 'Left Chest';
    nextLayers.push({
      id: 'layer-front-emblem',
      name: isLeftChest ? 'Left Chest Crest' : 'Front Master Graphic',
      kind: isLeftChest ? 'emblem' : 'graphic',
      side: 'front',
      visible: true,
      locked: false,
      x: isLeftChest ? 64 : 50,
      y: isLeftChest ? 36 : 46,
      scale: isLeftChest ? 70 : 100,
      rotation: 0,
      color: inkColor,
      textContent: isLeftChest ? 'ARC // 01' : 'STUDIO MASTER',
      fontStyle,
    });
  }

  if (nextLayers.length === 0) {
    nextLayers.push({
      id: 'layer-default-back',
      name: 'Primary Back Graphic',
      kind: 'graphic',
      side: 'back',
      visible: true,
      locked: false,
      x: 50,
      y: 48,
      scale: 100,
      rotation: 0,
      color: '#E8E4DC',
    });
  }

  return nextLayers;
}

function getFontClass(style?: CanvasLayer['fontStyle']) {
  if (style === 'mono') return 'font-mono tracking-widest uppercase';
  if (style === 'gothic') return 'font-serif italic tracking-wider uppercase';
  if (style === 'sans') return 'font-sans font-bold tracking-tight uppercase';
  return 'font-serif tracking-wide';
}

export function exportArtworkSidePng(
  side: GarmentSide,
  spec: DesignBriefSpec,
  layers: CanvasLayer[]
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 2000;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const sideLayers = layers.filter((l) => l.side === side && l.visible);

  ctx.fillStyle = '#101010';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(232, 228, 220, 0.25)';
  ctx.setLineDash([12, 12]);
  ctx.lineWidth = 3;
  ctx.strokeRect(180, 220, 1240, 1520);
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(232, 228, 220, 0.65)';
  ctx.font = '600 22px monospace';
  const zoneInfo =
    side === 'front'
      ? `${spec.frontZone.value} · ${spec.frontSize.value}`
      : `${spec.backZone.value} · ${spec.backSize.value}`;
  ctx.fillText(
    `${side.toUpperCase()} ARTWORK MASTER · ${spec.printMethod.value.toUpperCase()} · ${zoneInfo}`,
    180,
    170
  );

  for (const layer of sideLayers) {
    ctx.save();
    const px = (layer.x / 100) * canvas.width;
    const py = (layer.y / 100) * canvas.height;
    ctx.translate(px, py);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    const s = layer.scale / 100;
    ctx.scale(s, s);
    ctx.strokeStyle = layer.color;
    ctx.fillStyle = layer.color;

    if (layer.kind === 'image' && layer.imageUrl) {
      const cached = imageCache.get(layer.imageUrl);
      if (cached && cached.complete) {
        const maxW = 540;
        const maxH = 620;
        const ratio = Math.min(maxW / (cached.naturalWidth || 1), maxH / (cached.naturalHeight || 1));
        const drawW = (cached.naturalWidth || maxW) * ratio;
        const drawH = (cached.naturalHeight || maxH) * ratio;
        ctx.drawImage(cached, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.lineWidth = 4;
        ctx.strokeRect(-220, -250, 440, 500);
        ctx.font = '500 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(layer.name, 0, 0);
      }
    } else if (layer.kind === 'typography') {
      ctx.font =
        layer.fontStyle === 'mono'
          ? '600 44px monospace'
          : layer.fontStyle === 'sans'
            ? '700 48px sans-serif'
            : 'italic 500 50px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.textContent || layer.name, 0, 0);
    } else if (layer.kind === 'emblem') {
      ctx.lineWidth = 4;
      ctx.strokeRect(-110, -110, 220, 220);
      ctx.font = '700 32px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.textContent || 'ARC', 0, -12);
      ctx.font = '400 20px monospace';
      ctx.fillText('EMBLEM SPEC', 0, 32);
    } else {
      ctx.lineWidth = 4;
      ctx.strokeRect(-220, -250, 440, 500);
      ctx.beginPath();
      ctx.arc(0, -20, 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = 'italic 600 38px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.visualStyle.value.slice(0, 3).toUpperCase(), 0, -20);
      ctx.font = '500 22px monospace';
      ctx.fillText(spec.visualStyle.value, 0, 175);
    }

    ctx.restore();
  }

  const slug = (spec.title || 'design')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `${slug || 'apparel'}-${side}-print.png`;
  link.click();
}

export function LayeredCanvasEditor({
  spec,
  layers,
  onChangeLayers,
  lang,
}: LayeredCanvasEditorProps) {
  const [activeSide, setActiveSide] = useState<GarmentSide>(() =>
    spec.placement.value === 'Center Chest' || spec.placement.value === 'Left Chest'
      ? 'front'
      : 'back'
  );
  const [selectedId, setSelectedId] = useState<string>(() => layers[0]?.id ?? '');
  const [, setImageTick] = useState<number>(0);

  useEffect(() => {
    for (const l of layers) {
      if (l.kind === 'image' && l.imageUrl) {
        loadCachedImage(l.imageUrl, () => setImageTick((t) => t + 1));
      }
    }
  }, [layers]);

  

  const sideLayers = layers.filter((l) => l.side === activeSide);
  const selectedLayer =
    layers.find((l) => l.id === selectedId) ?? sideLayers[0] ?? layers[0] ?? null;

  const garmentBaseColor = spec.palette.value.includes('Bone (#E8E4DC)')
    ? '#E8E4DC'
    : spec.palette.value.includes('Ash Slate')
      ? '#2A2A2A'
      : spec.palette.value.includes('Espresso')
        ? '#1C1917'
        : spec.palette.value.includes('Jet Black')
          ? '#101010'
          : '#181818';

  const garmentTextColor = garmentBaseColor === '#E8E4DC' ? '#101010' : '#F5F5F5';

  const updateLayer = (id: string, updater: (prev: CanvasLayer) => CanvasLayer) => {
    onChangeLayers((prev) => prev.map((item) => (item.id === id ? updater(item) : item)));
  };

  const handleImportImageLayer = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      loadCachedImage(url, () => setImageTick((t) => t + 1));
      const newLayer: CanvasLayer = {
        id: `layer-img-${Date.now()}`,
        name: file.name,
        kind: 'image',
        side: activeSide,
        visible: true,
        locked: false,
        x: 50,
        y: 48,
        scale: 100,
        rotation: 0,
        color: '#E8E4DC',
        imageUrl: url,
      };
      onChangeLayers((prev) => [...prev, newLayer]);
      setSelectedId(newLayer.id);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddLayer = (kind: Exclude<LayerKind, 'image'>) => {
    const index = layers.length + 1;
    const defaultInk =
      garmentBaseColor === '#E8E4DC'
        ? '#101010'
        : spec.palette.value.includes('#D4F34A')
          ? '#D4F34A'
          : '#E8E4DC';

    const newLayer: CanvasLayer = {
      id: `layer-${Date.now()}`,
      name:
        kind === 'typography'
          ? `Text Layer #${index}`
          : kind === 'emblem'
            ? `Emblem #${index}`
            : `Graphic Layer #${index}`,
      kind,
      side: activeSide,
      visible: true,
      locked: false,
      x: 50,
      y: 45 + ((index * 5) % 20),
      scale: kind === 'emblem' ? 75 : 100,
      rotation: 0,
      color: defaultInk,
      textContent: kind === 'typography' ? 'VELTORA // ARCHIVE' : 'MARK 0' + index,
      fontStyle: 'mono',
    };

    onChangeLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
  };

  const handleDeleteLayer = (id: string) => {
    onChangeLayers((prev) => {
      const remaining = prev.filter((item) => item.id !== id);
      if (selectedId === id && remaining[0]) {
        setSelectedId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleMoveLayer = (id: string, direction: 'up' | 'down') => {
    onChangeLayers((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const activeZoneLabel =
    activeSide === 'front'
      ? `${spec.frontZone.value} · ${spec.frontSize.value}`
      : `${spec.backZone.value} · ${spec.backSize.value}`;

  return (
    <div className="space-y-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#303030] bg-[#171717] rounded-[6px] px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
          {lang === 'id' ? 'TAHAP 3 · KANVAS TATA LETAK' : 'STEP 3 · LAYOUT CANVAS'}
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] cursor-pointer transition-colors">
            <span>{lang === 'id' ? '+ Upload Gambar Luar' : '+ Upload Artwork'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const dataUrl = typeof reader.result === 'string' ? reader.result : '';
                  if (!dataUrl) return;
                  const newId = 'layer-upload-' + Date.now();
                  onChangeLayers((prev) => [
                    ...prev,
                    {
                      id: newId,
                      name: file.name,
                      kind: 'image',
                      side: activeSide,
                      visible: true,
                      locked: false,
                      x: 50,
                      y: 48,
                      scale: 100,
                      rotation: 0,
                      color: '#E8E4DC',
                      imageUrl: dataUrl,
                    },
                  ]);
                  setSelectedId(newId);
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>
          {onGoToMockup && (
            <button
              type="button"
              onClick={onGoToMockup}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors"
            >
              <span>{lang === 'id' ? 'Lanjut ke Mockup & Export ->' : 'Go to Mockup & Export ->'}</span>
            </button>
          )}
        </div>
      </div>
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
            {lang === 'id'
              ? 'FASE 3 · KANVAS LAYER NON-DESTRUKTIF'
              : 'PHASE 3 · NON-DESTRUCTIVE LAYERED CANVAS'}
          </span>
          <h1 className="font-serif text-2xl text-[#F5F5F5]">
            {spec.garment.value} ({spec.fit.value}) — {lang === 'id' ? 'Kanvas Studio' : 'Studio Canvas'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[4px] border border-[#303030] bg-[#101010] p-0.5">
            <button
              type="button"
              onClick={() => setActiveSide('front')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] font-mono text-xs transition-colors ${
                activeSide === 'front'
                  ? 'bg-[#E8E4DC] text-[#101010] font-semibold'
                  : 'text-[#A0A0A0] hover:text-[#F5F5F5]'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>FRONT</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSide('back')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] font-mono text-xs transition-colors ${
                activeSide === 'back'
                  ? 'bg-[#E8E4DC] text-[#101010] font-semibold'
                  : 'text-[#A0A0A0] hover:text-[#F5F5F5]'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>BACK</span>
            </button>
          </div>

          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#D4F34A] font-mono text-xs text-[#D4F34A] cursor-pointer">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Import Gambar' : 'Import Image'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImportImageLayer}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => exportArtworkSidePng('front', spec, layers)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#303030] bg-[#202020] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG Front</span>
          </button>

          <button
            type="button"
            onClick={() => exportArtworkSidePng('back', spec, layers)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#303030] bg-[#202020] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG Back</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const resetList = buildInitialLayersFromSpec(spec);
              onChangeLayers(resetList);
              if (resetList[0]) setSelectedId(resetList[0].id);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#505050] font-mono text-xs text-[#A0A0A0]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Sinkron Brief' : 'Sync Brief'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#303030] pb-2.5">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                <Layers className="w-3.5 h-3.5 text-[#E8E4DC]" />
                <span>
                  {lang === 'id' ? `LAYER (${activeSide.toUpperCase()})` : `LAYERS (${activeSide.toUpperCase()})`}
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#707070]">{sideLayers.length}</span>
            </div>

            <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-0.5">
              {sideLayers.length === 0 ? (
                <div className="p-4 rounded-[4px] border border-dashed border-[#303030] text-center font-mono text-[11px] text-[#707070]">
                  {lang === 'id'
                    ? `Belum ada layer di sisi ${activeSide.toUpperCase()}. Tambah layer di bawah.`
                    : `No layers on ${activeSide.toUpperCase()}. Add one below.`}
                </div>
              ) : (
                sideLayers.map((layer) => {
                  const isSelected = selectedLayer?.id === layer.id;
                  return (
                    <div
                      key={layer.id}
                      onClick={() =>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#303030] bg-[#171717] rounded-[6px] px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
          {lang === 'id' ? 'TAHAP 3 · KANVAS TATA LETAK' : 'STEP 3 · LAYOUT CANVAS'}
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] cursor-pointer transition-colors">
            <span>{lang === 'id' ? '+ Upload Gambar Luar' : '+ Upload Artwork'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const dataUrl = typeof reader.result === 'string' ? reader.result : '';
                  if (!dataUrl) return;
                  const newId = 'layer-upload-' + Date.now();
                  onChangeLayers((prev) => [
                    ...prev,
                    {
                      id: newId,
                      name: file.name,
                      kind: 'image',
                      side: activeSide,
                      visible: true,
                      locked: false,
                      x: 50,
                      y: 48,
                      scale: 100,
                      rotation: 0,
                      color: '#E8E4DC',
                      imageUrl: dataUrl,
                    },
                  ]);
                  setSelectedId(newId);
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>
          {onGoToMockup && (
            <button
              type="button"
              onClick={onGoToMockup}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors"
            >
              <span>{lang === 'id' ? 'Lanjut ke Mockup & Export ->' : 'Go to Mockup & Export ->'}</span>
            </button>
          )}
        </div>
      </div> setSelectedId(layer.id)}
                      className={`p-2.5 rounded-[4px] border cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#202020] border-[#E8E4DC]'
                          : 'bg-[#101010] border-[#282828] hover:border-[#404040]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {layer.kind === 'typography' ? (
                            <Type className="w-3.5 h-3.5 text-[#D4F34A] shrink-0" />
                          ) : layer.kind === 'emblem' ? (
                            <BadgeCheck className="w-3.5 h-3.5 text-[#E8E4DC] shrink-0" />
                          ) : (
                            <ImageIcon className="w-3.5 h-3.5 text-[#A0A0A0] shrink-0" />
                          )}
                          <span className="text-xs font-medium text-[#F5F5F5] truncate">
                            {layer.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateLayer(layer.id, (prev) => ({ ...prev, visible: !prev.visible }));
                            }}
                            className="p-1 text-[#A0A0A0] hover:text-[#F5F5F5]"
                            title="Visibility"
                          >
                            {layer.visible ? (
                              <Eye className="w-3 h-3" />
                            ) : (
                              <EyeOff className="w-3 h-3 text-[#555]" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateLayer(layer.id, (prev) => ({ ...prev, locked: !prev.locked }));
                            }}
                            className="p-1 text-[#A0A0A0] hover:text-[#F5F5F5]"
                            title="Lock"
                          >
                            {layer.locked ? (
                              <Lock className="w-3 h-3 text-[#D4F34A]" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-[#242424] flex items-center justify-between font-mono text-[9px] text-[#707070]">
                        <span>
                          X:{layer.x}% · Y:{layer.y}% · {layer.scale}%
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveLayer(layer.id, 'up');
                            }}
                            className="p-0.5 hover:text-[#F5F5F5]"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveLayer(layer.id, 'down');
                            }}
                            className="p-0.5 hover:text-[#F5F5F5]"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteLayer(layer.id);
                            }}
                            className="p-0.5 text-rose-400/80 hover:text-rose-300"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#303030] grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleAddLayer('graphic')}
              className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-[10px] text-[#E8E4DC]"
            >
              <Plus className="w-3 h-3" />
              <span>Graphic</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddLayer('typography')}
              className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-[10px] text-[#E8E4DC]"
            >
              <Plus className="w-3 h-3" />
              <span>Text</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddLayer('emblem')}
              className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-[10px] text-[#E8E4DC]"
            >
              <Plus className="w-3 h-3" />
              <span>Emblem</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 border border-[#303030] bg-[#141414] rounded-[6px] p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#A0A0A0]">
            <span>
              SIDE: <strong className="text-[#F5F5F5] uppercase">{activeSide}</strong>
            </span>
            <span className="text-[#D4F34A]">{activeZoneLabel}</span>
            <span>METHOD: {spec.printMethod.value}</span>
          </div>

          <div className="my-auto py-4 flex items-center justify-center">
            <div
              style={{ backgroundColor: garmentBaseColor, color: garmentTextColor }}
              className="relative w-full max-w-[380px] aspect-[4/5] rounded-[12px] border border-[#404040] shadow-2xl overflow-hidden flex flex-col justify-between p-6"
            >
              <div className="flex items-center justify-between font-mono text-[9px] opacity-60">
                <span>{spec.garment.value.toUpperCase()}</span>
                <span>{spec.fit.value.toUpperCase()}</span>
              </div>

              <div className="relative flex-1 my-3 border border-dashed border-current/25 rounded-[6px]">
                {sideLayers.map((layer) => {
                  if (!layer.visible) return null;
                  const isSelected = selectedLayer?.id === layer.id;

                  return (
                    <div
                      key={layer.id}
                      onClick={() =>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#303030] bg-[#171717] rounded-[6px] px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
          {lang === 'id' ? 'TAHAP 3 · KANVAS TATA LETAK' : 'STEP 3 · LAYOUT CANVAS'}
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] cursor-pointer transition-colors">
            <span>{lang === 'id' ? '+ Upload Gambar Luar' : '+ Upload Artwork'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const dataUrl = typeof reader.result === 'string' ? reader.result : '';
                  if (!dataUrl) return;
                  const newId = 'layer-upload-' + Date.now();
                  onChangeLayers((prev) => [
                    ...prev,
                    {
                      id: newId,
                      name: file.name,
                      kind: 'image',
                      side: activeSide,
                      visible: true,
                      locked: false,
                      x: 50,
                      y: 48,
                      scale: 100,
                      rotation: 0,
                      color: '#E8E4DC',
                      imageUrl: dataUrl,
                    },
                  ]);
                  setSelectedId(newId);
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>
          {onGoToMockup && (
            <button
              type="button"
              onClick={onGoToMockup}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors"
            >
              <span>{lang === 'id' ? 'Lanjut ke Mockup & Export ->' : 'Go to Mockup & Export ->'}</span>
            </button>
          )}
        </div>
      </div> setSelectedId(layer.id)}
                      style={{
                        left: `${layer.x}%`,
                        top: `${layer.y}%`,
                        transform: `translate(-50%, -50%) scale(${layer.scale / 100}) rotate(${layer.rotation}deg)`,
                        color: layer.color,
                      }}
                      className={`absolute cursor-pointer select-none transition-shadow ${
                        isSelected ? 'ring-1 ring-[#D4F34A] ring-offset-2 ring-offset-transparent p-1.5 rounded-[3px]' : 'p-1'
                      }`}
                    >
                      {layer.kind === 'image' && layer.imageUrl && (
                        <img
                          src={layer.imageUrl}
                          alt={layer.name}
                          className="w-32 h-36 object-contain rounded-[4px]"
                        />
                      )}

                      {layer.kind === 'typography' && (
                        <div className={`text-sm sm:text-base whitespace-nowrap ${getFontClass(layer.fontStyle)}`}>
                          {layer.textContent || layer.name}
                        </div>
                      )}

                      {layer.kind === 'emblem' && (
                        <div className="w-16 h-16 border border-current rounded-[4px] flex flex-col items-center justify-center font-mono text-[9px] tracking-widest">
                          <span>{layer.textContent || 'ARC'}</span>
                          <span className="opacity-70 text-[8px]">SPEC</span>
                        </div>
                      )}

                      {layer.kind === 'graphic' && (
                        <div className="w-32 h-36 border border-current/70 rounded-[4px] p-2 flex flex-col justify-between bg-current/5">
                          <div className="flex items-center justify-between font-mono text-[8px] opacity-80">
                            <span>ENGRAVE</span>
                            <span>01</span>
                          </div>
                          <div className="my-auto mx-auto w-16 h-16 rounded-full border border-current/80 flex items-center justify-center font-serif text-xs italic">
                            {spec.visualStyle.value.slice(0, 3).toUpperCase()}
                          </div>
                          <div className="font-mono text-[8px] text-center opacity-75 truncate">
                            {spec.visualStyle.value}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between font-mono text-[9px] opacity-60">
                <span>SAFE PRINT BOUNDARY</span>
                <span>300 DPI MASTER</span>
              </div>
            </div>
          </div>

          <div className="font-mono text-[10px] text-[#707070] text-center">
            {lang === 'id'
              ? 'Klik layer di kanvas atau daftar kiri untuk mengubah posisi, ukuran, rotasi, atau teks secara terpisah.'
              : 'Click a layer on the canvas or left list to adjust position, scale, rotation, or text independently.'}
          </div>
        </div>

        <div className="lg:col-span-3 border border-[#303030] bg-[#171717] rounded-[6px] p-4 space-y-4">
          <div className="border-b border-[#303030] pb-2.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#707070]">
              {lang === 'id' ? 'INSPEKTOR LAYER' : 'LAYER INSPECTOR'}
            </span>
            <h2 className="font-serif text-lg text-[#F5F5F5] truncate">
              {selectedLayer ? selectedLayer.name : lang === 'id' ? 'Tidak ada layer dipilih' : 'No layer selected'}
            </h2>
          </div>

          {selectedLayer ? (
            <div className="space-y-4 text-xs">
              {selectedLayer.locked && (
                <div className="p-2 rounded-[4px] border border-[#D4F34A]/40 bg-[#D4F34A]/10 font-mono text-[10px] text-[#D4F34A]">
                  {lang === 'id'
                    ? 'Layer terkunci (Locked). Buka kunci untuk mengubah.'
                    : 'Layer is locked. Unlock to edit properties.'}
                </div>
              )}

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0]">
                  <span>POSISI X</span>
                  <span>{selectedLayer.x}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={85}
                  disabled={selectedLayer.locked}
                  value={selectedLayer.x}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, (prev) => ({
                      ...prev,
                      x: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0]">
                  <span>POSISI Y</span>
                  <span>{selectedLayer.y}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={85}
                  disabled={selectedLayer.locked}
                  value={selectedLayer.y}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, (prev) => ({
                      ...prev,
                      y: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0]">
                  <span>UKURAN (SCALE)</span>
                  <span>{selectedLayer.scale}%</span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={160}
                  disabled={selectedLayer.locked}
                  value={selectedLayer.scale}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, (prev) => ({
                      ...prev,
                      scale: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0]">
                  <span>ROTASI</span>
                  <span>{selectedLayer.rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  disabled={selectedLayer.locked}
                  value={selectedLayer.rotation}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, (prev) => ({
                      ...prev,
                      rotation: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              {(selectedLayer.kind === 'typography' || selectedLayer.kind === 'emblem') && (
                <div className="space-y-2 pt-2 border-t border-[#282828]">
                  <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
                    {lang === 'id' ? 'Teks Layer' : 'Layer Text'}
                  </label>
                  <input
                    type="text"
                    disabled={selectedLayer.locked}
                    value={selectedLayer.textContent ?? ''}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, (prev) => ({
                        ...prev,
                        textContent: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
                  />

                  <label className="block font-mono text-[10px] uppercase text-[#A0A0A0] pt-1">
                    {lang === 'id' ? 'Gaya Huruf' : 'Font Style'}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['serif', 'mono', 'sans', 'gothic'] as const).map((fs) => (
                      <button
                        key={fs}
                        type="button"
                        disabled={selectedLayer.locked}
                        onClick={() =>
                          updateLayer(selectedLayer.id, (prev) => ({
                            ...prev,
                            fontStyle: fs,
                          }))
                        }
                        className={`px-2 py-1.5 rounded-[3px] border font-mono text-[10px] uppercase ${
                          selectedLayer.fontStyle === fs
                            ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                            : 'bg-[#101010] border-[#282828] text-[#A0A0A0]'
                        }`}
                      >
                        {fs}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedLayer.kind !== 'image' && (
                <div className="space-y-1.5 pt-2 border-t border-[#282828]">
                  <span className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
                    {lang === 'id' ? 'Warna Layer' : 'Layer Color'}
                  </span>
                  <div className="flex items-center gap-2">
                    {['#E8E4DC', '#D4F34A', '#101010', '#DC2626', '#9CA3AF'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        disabled={selectedLayer.locked}
                        onClick={() =>
                          updateLayer(selectedLayer.id, (prev) => ({ ...prev, color: hex }))
                        }
                        style={{ backgroundColor: hex }}
                        className={`w-6 h-6 rounded-[3px] border ${
                          selectedLayer.color === hex ? 'border-white scale-110' : 'border-[#404040]'
                        }`}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
