import { FitType, GarmentType, PrintMethod } from '@/types/studio';

export interface BrandProfile {
  id: string;
  name: string;
  handle: string;
  tagline: string;
  defaultGarment: GarmentType;
  defaultFit: FitType;
  defaultPrintMethod: PrintMethod;
  defaultPalette: string;
  defaultTypography: string;
}

export interface AiProviderConfig {
  activeProvider: 'gemini' | 'openai' | 'anthropic' | 'local-offline';
  modelName: string;
  temperature: number;
  strictPatchMode: boolean;
  apiKeyMasked: string;
}

export interface StudioSettingsConfig {
  unitSystem: 'cm' | 'inch';
  defaultDpi: 300 | 600;
  defaultFabricGsm: string;
  autoSaveArchive: boolean;
  showSafeGuides: boolean;
}

const BRANDS_KEY = 'ai_apparel_studio_brands_v1';
const AI_KEY = 'ai_apparel_studio_ai_v1';
const SETTINGS_KEY = 'ai_apparel_studio_settings_v1';

export const DEFAULT_BRAND_PROFILES: BrandProfile[] = [
  {
    id: 'brd-veltorastudio',
    name: 'VELTORA STUDIO',
    handle: '@veltorastudio',
    tagline: 'High-contrast industrial streetwear & archival graphic apparel.',
    defaultGarment: 'T-Shirt',
    defaultFit: 'Oversized',
    defaultPrintMethod: 'Screen Printing',
    defaultPalette: 'Garment: Washed Charcoal (#171717) · Ink: Off-White (#E8E4DC)',
    defaultTypography: 'Editorial Serif + Technical Mono',
  },
  {
    id: 'brd-atelier-core',
    name: 'ATELIER MONOLITH',
    handle: '@ateliermonolith',
    tagline: 'Minimalist heavyweight silhouettes & precision embroidery.',
    defaultGarment: 'Hoodie',
    defaultFit: 'Boxy',
    defaultPrintMethod: 'Embroidery',
    defaultPalette: 'Garment: Ash Slate (#2A2A2A) · Ink: Warm Bone (#E8E4DC)',
    defaultTypography: 'Technical Mono Condensed',
  },
];

export const DEFAULT_AI_CONFIG: AiProviderConfig = {
  activeProvider: 'local-offline',
  modelName: 'gemini-2.5-pro / local-rule-parser',
  temperature: 0.35,
  strictPatchMode: true,
  apiKeyMasked: '•••••••••••••••• (Local Isolated Mode)',
};

export const DEFAULT_STUDIO_SETTINGS: StudioSettingsConfig = {
  unitSystem: 'cm',
  defaultDpi: 300,
  defaultFabricGsm: '280 GSM Heavy Combed Cotton',
  autoSaveArchive: true,
  showSafeGuides: true,
};

export function loadBrandProfiles(): BrandProfile[] {
  if (typeof window === 'undefined') return DEFAULT_BRAND_PROFILES;
  try {
    const raw = window.localStorage.getItem(BRANDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  window.localStorage.setItem(BRANDS_KEY, JSON.stringify(DEFAULT_BRAND_PROFILES));
  return DEFAULT_BRAND_PROFILES;
}

export function saveBrandProfiles(list: BrandProfile[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BRANDS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function loadAiConfig(): AiProviderConfig {
  if (typeof window === 'undefined') return DEFAULT_AI_CONFIG;
  try {
    const raw = window.localStorage.getItem(AI_KEY);
    if (raw) return { ...DEFAULT_AI_CONFIG, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_AI_CONFIG;
}

export function saveAiConfig(cfg: AiProviderConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function loadStudioSettings(): StudioSettingsConfig {
  if (typeof window === 'undefined') return DEFAULT_STUDIO_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_STUDIO_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_STUDIO_SETTINGS;
}

export function saveStudioSettings(cfg: StudioSettingsConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}
