import { ApparelProject, ProductionStatus } from '@/types/studio';
import { DesignBriefSpec } from '@/lib/copilotEngine';
import { CanvasLayer } from '@/components/editor/LayeredCanvasEditor';

export interface SavedStudioProject {
  id: string;
  code: string;
  title: string;
  collection: string;
  garment: ApparelProject['garment'];
  fit: ApparelProject['fit'];
  placement: string;
  printMethod: ApparelProject['printMethod'];
  status: ProductionStatus;
  updatedAt: string;
  colorway: string;
  specs: string;
  specSnapshot: DesignBriefSpec;
  layersSnapshot: CanvasLayer[];
}

export interface StudioAssetItem {
  id: string;
  name: string;
  category: 'Graphic' | 'Typography' | 'Emblem';
  styleTag: string;
  defaultColor: string;
  textPreset?: string;
  fontStyle?: CanvasLayer['fontStyle'];
}

const PROJECTS_STORAGE_KEY = 'ai_apparel_studio_projects_v1';
const ASSETS_STORAGE_KEY = 'ai_apparel_studio_assets_v1';

export const DEFAULT_STUDIO_ASSETS: StudioAssetItem[] = [
  {
    id: 'ast-eng-01',
    name: 'Industrial Hatching Monolith',
    category: 'Graphic',
    styleTag: 'Industrial Engraving',
    defaultColor: '#E8E4DC',
  },
  {
    id: 'ast-emb-01',
    name: 'Atelier Crest Mark // 01',
    category: 'Emblem',
    styleTag: 'Minimal High-Contrast',
    defaultColor: '#D4F34A',
    textPreset: 'ARC // 01',
    fontStyle: 'mono',
  },
  {
    id: 'ast-typ-01',
    name: 'Editorial Serif Colophon',
    category: 'Typography',
    styleTag: 'Editorial Serif',
    defaultColor: '#E8E4DC',
    textPreset: 'RAW STRUCTURE — EDITION 01',
    fontStyle: 'serif',
  },
  {
    id: 'ast-typ-02',
    name: 'Technical Spec Stamp',
    category: 'Typography',
    styleTag: 'Technical Mono',
    defaultColor: '#D4F34A',
    textPreset: '280 GSM · 300 DPI · MASTER',
    fontStyle: 'mono',
  },
];

export function loadSavedProjects(fallback: ApparelProject[]): SavedStudioProject[] {
  if (typeof window === 'undefined') {
    return fallback.map((p, i) => ({
      ...p,
      specSnapshot: {} as DesignBriefSpec,
      layersSnapshot: [],
      id: p.id || `seed-${i}`,
    }));
  }

  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local storage and fall back
  }

  const seeded: SavedStudioProject[] = fallback.map((p, idx) => ({
    ...p,
    id: p.id || `seed-${idx + 1}`,
    specSnapshot: {} as DesignBriefSpec,
    layersSnapshot: [],
  }));

  saveProjectsToStorage(seeded);
  return seeded;
}

export function saveProjectsToStorage(projects: SavedStudioProject[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // ignore storage quota errors
  }
}

export function loadStudioAssets(): StudioAssetItem[] {
  if (typeof window === 'undefined') return DEFAULT_STUDIO_ASSETS;
  try {
    const raw = window.localStorage.getItem(ASSETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  saveAssetsToStorage(DEFAULT_STUDIO_ASSETS);
  return DEFAULT_STUDIO_ASSETS;
}

export function saveAssetsToStorage(assets: StudioAssetItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(assets));
  } catch {
    // ignore
  }
}
