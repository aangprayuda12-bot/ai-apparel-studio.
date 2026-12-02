'use client';

import React, { useEffect, useState } from 'react';
import {
  Menu,
  Plus,
  ArrowUpRight,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Globe,
} from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import { DesignWizard } from '@/components/copilot/DesignWizard';
import { CopilotPanel } from '@/components/copilot/CopilotPanel';
import { AutoDesignFlow, SplitDesignBundle } from '@/components/workflow/AutoDesignFlow';
import { CanvasLayer, LayeredCanvasEditor } from '@/components/editor/LayeredCanvasEditor';
import { MockupStudio } from '@/components/mockup/MockupStudio';
import { ProductionCenter } from '@/components/production/ProductionCenter';
import { ProjectsArchive } from '@/components/archive/ProjectsArchive';
import { AssetLibrary } from '@/components/assets/AssetLibrary';
import { BrandManager } from '@/components/modules/BrandManager';
import { AiProvidersPanel } from '@/components/modules/AiProvidersPanel';
import { StudioSettingsPanel } from '@/components/modules/StudioSettingsPanel';
import { PrintGuidelinesPanel } from '@/components/modules/PrintGuidelinesPanel';
import { INITIAL_PROJECTS, NAVIGATION_ITEMS } from '@/data/mockStudioData';
import { Language, ProductionStatus } from '@/types/studio';
import { DesignBriefSpec, createInitialSpec, parseBriefFromPrompt } from '@/lib/copilotEngine';
import {
  SavedStudioProject,
  StudioAssetItem,
  loadSavedProjects,
  loadStudioAssets,
  saveAssetsToStorage,
  saveProjectsToStorage,
} from '@/lib/studioStorage';
import {
  AiProviderConfig,
  BrandProfile,
  DEFAULT_AI_CONFIG,
  DEFAULT_BRAND_PROFILES,
  DEFAULT_STUDIO_SETTINGS,
  StudioSettingsConfig,
  loadAiConfig,
  loadBrandProfiles,
  loadStudioSettings,
  saveAiConfig,
  saveBrandProfiles,
  saveStudioSettings,
} from '@/lib/studioModulesStorage';

const DEFAULT_CANVAS_LAYERS: CanvasLayer[] = [
  {
    id: 'init-back-graphic',
    name: 'Back Artwork · Engraving',
    kind: 'graphic',
    side: 'back',
    visible: true,
    locked: false,
    x: 50,
    y: 46,
    scale: 105,
    rotation: 0,
    color: '#E8E4DC',
  },
  {
    id: 'init-back-type',
    name: 'Back Editorial Label',
    kind: 'typography',
    side: 'back',
    visible: true,
    locked: false,
    x: 50,
    y: 74,
    scale: 95,
    rotation: 0,
    color: '#E8E4DC',
    textContent: 'ARCHIVE // 01',
    fontStyle: 'mono',
  },
  {
    id: 'init-front-emblem',
    name: 'Left Chest Crest',
    kind: 'emblem',
    side: 'front',
    visible: true,
    locked: false,
    x: 64,
    y: 36,
    scale: 70,
    rotation: 0,
    color: '#E8E4DC',
    textContent: 'ARC',
    fontStyle: 'mono',
  },
];

function StatusBadge({ status }: { status: ProductionStatus }) {
  const styles: Record<ProductionStatus, { border: string; text: string; icon: React.ReactNode }> = {
    'Technically Prepared': {
      border: 'border-[#E8E4DC]/40',
      text: 'text-[#E8E4DC]',
      icon: <CheckCircle2 className="w-3 h-3" />,
    },
    'Needs Review': {
      border: 'border-[#D4F34A]/40',
      text: 'text-[#D4F34A]',
      icon: <AlertCircle className="w-3 h-3" />,
    },
    Draft: {
      border: 'border-[#303030]',
      text: 'text-[#A0A0A0]',
      icon: <Clock className="w-3 h-3" />,
    },
    'Production Validated': {
      border: 'border-emerald-500/40',
      text: 'text-emerald-400',
      icon: <CheckCircle2 className="w-3 h-3" />,
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] border bg-[#141414] font-mono text-[10px] ${current.border} ${current.text}`}
    >
      {current.icon}
      {status}
    </span>
  );
}

export default function StudioHomePage() {
  const [activeRoute, setActiveRoute] = useState<string>('dashboard');
  const routeToStep = (route: string): 1 | 2 | 3 | 4 => {
    if (route === 'create' || route === 'copilot' || route === 'dashboard') return 1;
    if (route === 'assets') return 2;
    if (route === 'editor') return 3;
    if (route === 'mockup' || route === 'production') return 4;
    return 1;
  };
  const currentStep = routeToStep(activeRoute);
  const [activeBundle, setActiveBundle] = useState<SplitDesignBundle | null>(null);
  const [flowMode, setFlowMode] = useState<'ideas' | 'split'>('ideas');

  const handleApplyBundleToCanvas = (bundle: SplitDesignBundle) => {
    setActiveBundle(bundle);
    const stamp = Date.now();
    const generatedLayers: CanvasLayer[] = [
      {
        id: 'auto-graphic-' + stamp,
        name: bundle.mainGraphicLabel,
        kind: 'graphic',
        side: 'back',
        visible: true,
        locked: false,
        x: 50,
        y: 44,
        scale: 105,
        rotation: 0,
        color: bundle.accentColor,
      },
      {
        id: 'auto-typo-' + stamp,
        name: 'Tipografi · ' + bundle.typographyText,
        kind: 'typography',
        side: 'back',
        visible: true,
        locked: false,
        x: 50,
        y: 72,
        scale: 95,
        rotation: 0,
        color: bundle.accentColor,
        textContent: bundle.typographyText,
        fontStyle: bundle.typographyStyle,
      },
      {
        id: 'auto-support-' + stamp,
        name: bundle.supportingElementLabel,
        kind: 'emblem',
        side: 'front',
        visible: true,
        locked: false,
        x: 64,
        y: 36,
        scale: 75,
        rotation: 0,
        color: bundle.accentColor,
        textContent: 'SPEC // 01',
        fontStyle: 'mono',
      },
    ];
    setCanvasLayers(generatedLayers);
    setActiveRoute('editor');
  };
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [lang, setLang] = useState<Language>('id');
  const [quickPrompt, setQuickPrompt] = useState<string>('');
  const [designSpec, setDesignSpec] = useState<DesignBriefSpec>(() => createInitialSpec(''));
  const [canvasLayers, setCanvasLayers] = useState<CanvasLayer[]>(DEFAULT_CANVAS_LAYERS);

  const [savedProjects, setSavedProjects] = useState<SavedStudioProject[]>(() =>
    loadSavedProjects(INITIAL_PROJECTS)
  );
  const [studioAssets, setStudioAssets] = useState<StudioAssetItem[]>(() => loadStudioAssets());
  const [brands, setBrands] = useState<BrandProfile[]>(() => loadBrandProfiles());
  const [activeBrandId, setActiveBrandId] = useState<string>(() => loadBrandProfiles()[0]?.id ?? '');
  const [aiConfig, setAiConfig] = useState<AiProviderConfig>(() => loadAiConfig());
  const [studioSettings, setStudioSettings] = useState<StudioSettingsConfig>(() =>
    loadStudioSettings()
  );

  useEffect(() => {
    if (studioSettings.autoSaveArchive) {
      saveProjectsToStorage(savedProjects);
    }
  }, [savedProjects, studioSettings.autoSaveArchive]);

  useEffect(() => {
    if (studioSettings.autoSaveArchive) {
      saveAssetsToStorage(studioAssets);
    }
  }, [studioAssets, studioSettings.autoSaveArchive]);

  useEffect(() => {
    saveBrandProfiles(brands);
  }, [brands]);

  useEffect(() => {
    saveAiConfig(aiConfig);
  }, [aiConfig]);

  useEffect(() => {
    saveStudioSettings(studioSettings);
  }, [studioSettings]);

  const activeNav = NAVIGATION_ITEMS.find((n) => n.id === activeRoute);

  const handleLaunchWizardFromDashboard = () => {
    if (quickPrompt.trim()) {
      setDesignSpec(parseBriefFromPrompt(quickPrompt));
    }
    setActiveRoute('create');
  };

  const handleSaveCurrentProject = (
    title: string,
    collection: string,
    status: ProductionStatus
  ) => {
    const nextCode = `ARC-00${savedProjects.length + 1}`;
    const newEntry: SavedStudioProject = {
      id: `prj-${Date.now()}`,
      code: nextCode,
      title,
      collection,
      garment: designSpec.garment.value,
      fit: designSpec.fit.value,
      placement: designSpec.placement.value,
      printMethod: designSpec.printMethod.value,
      status,
      updatedAt: 'Baru saja',
      colorway: designSpec.palette.value,
      specs: `${designSpec.frontZone.value} (${designSpec.frontSize.value}) · ${designSpec.backZone.value} (${designSpec.backSize.value}) · ${designSpec.printMethod.value}`,
      specSnapshot: designSpec,
      layersSnapshot: canvasLayers,
    };

    setSavedProjects((prev) => [newEntry, ...prev]);
  };

  const handleLoadProject = (proj: SavedStudioProject) => {
    if (proj.specSnapshot && proj.specSnapshot.garment) {
      setDesignSpec(proj.specSnapshot);
    }
    if (Array.isArray(proj.layersSnapshot) && proj.layersSnapshot.length > 0) {
      setCanvasLayers(proj.layersSnapshot);
    }
    setActiveRoute('editor');
  };

  const handleDeleteProject = (id: string) => {
    setSavedProjects((prev) => prev.filter((item) => item.id !== id));
  };

  const handleImportProjects = (imported: SavedStudioProject[]) => {
    setSavedProjects((prev) => [...imported, ...prev]);
  };

  const handleAddAsset = (item: Omit<StudioAssetItem, 'id'>) => {
    setStudioAssets((prev) => [{ ...item, id: `ast-${Date.now()}` }, ...prev]);
  };

  const handleDeleteAsset = (id: string) => {
    setStudioAssets((prev) => prev.filter((a) => a.id !== id));
  };

  const handleInsertAssetToCanvas = (item: StudioAssetItem) => {
    const kind: CanvasLayer['kind'] =
      item.category === 'Typography'
        ? 'typography'
        : item.category === 'Emblem'
          ? 'emblem'
          : 'graphic';

    const newLayer: CanvasLayer = {
      id: `layer-ast-${Date.now()}`,
      name: item.name,
      kind,
      side: 'back',
      visible: true,
      locked: false,
      x: 50,
      y: 50,
      scale: kind === 'emblem' ? 75 : 100,
      rotation: 0,
      color: item.defaultColor || '#E8E4DC',
      textContent: item.textPreset || item.name,
      fontStyle: item.fontStyle || 'mono',
    };

    setCanvasLayers((prev) => [...prev, newLayer]);
    setActiveRoute('editor');
  };

  const handleAddBrand = (brand: Omit<BrandProfile, 'id'>) => {
    const created: BrandProfile = { ...brand, id: `brd-${Date.now()}` };
    setBrands((prev) => [created, ...prev]);
    setActiveBrandId(created.id);
  };

  const handleApplyBrandToSpec = (brand: BrandProfile) => {
    setDesignSpec((prev) => ({
      ...prev,
      garment: {
        value: brand.defaultGarment,
        source: 'user',
        noteId: `Preset brand ${brand.name}.`,
        noteEn: `Brand preset ${brand.name}.`,
      },
      fit: {
        value: brand.defaultFit,
        source: 'user',
        noteId: `Preset fit brand ${brand.name}.`,
        noteEn: `Brand fit preset ${brand.name}.`,
      },
      printMethod: {
        value: brand.defaultPrintMethod,
        source: 'user',
        noteId: `Preset metode cetak brand ${brand.name}.`,
        noteEn: `Brand print method preset ${brand.name}.`,
      },
      palette: {
        value: brand.defaultPalette,
        source: 'user',
        noteId: `Preset palet brand ${brand.name}.`,
        noteEn: `Brand palette preset ${brand.name}.`,
      },
      typography: {
        value: brand.defaultTypography,
        source: 'user',
        noteId: `Preset tipografi brand ${brand.name}.`,
        noteEn: `Brand typography preset ${brand.name}.`,
      },
    }));
  };

  const handleResetAllLocalData = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.clear();
    }
    setBrands(DEFAULT_BRAND_PROFILES);
    setAiConfig(DEFAULT_AI_CONFIG);
    setStudioSettings(DEFAULT_STUDIO_SETTINGS);
    setSavedProjects(
      INITIAL_PROJECTS.map((p, idx) => ({
        ...p,
        id: p.id || `seed-${idx + 1}`,
        specSnapshot: {} as DesignBriefSpec,
        layersSnapshot: [],
      }))
    );
  };

  const displayArchive = savedProjects.slice(0, 3);

  return (
    <div className="min-h-screen flex bg-[#101010] text-[#F5F5F5]">
      <Sidebar
        activeRoute={activeRoute}
        onSelectRoute={setActiveRoute}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        lang={lang}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 lg:px-8 border-b border-[#303030] bg-[#101010] flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-[4px] border border-[#303030] text-[#A0A0A0] hover:text-[#F5F5F5]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 font-mono text-xs text-[#A0A0A0]">
              <span className="hidden sm:inline text-[#707070]">ATELIER /</span>
              <span className="text-[#F5F5F5] uppercase tracking-wider">
                {lang === 'id' ? activeNav?.labelId : activeNav?.labelEn}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-[#303030] bg-[#171717] hover:border-[#505050] font-mono text-[11px] text-[#E8E4DC] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#A0A0A0]" />
              <span>{lang === 'id' ? 'ID' : 'EN'}</span>
            </button>

            <button
              onClick={() => setActiveRoute('create')}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Desain Baru' : 'New Design'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { step: 1, labelId: '1. Ide & Jalur', labelEn: '1. Ideas & Flow', route: 'create' },
                { step: 2, labelId: '2. Komponen Terpisah', labelEn: '2. Split Parts', route: 'assets' },
                { step: 3, labelId: '3. Kanvas Edit', labelEn: '3. Edit Canvas', route: 'editor' },
                { step: 4, labelId: '4. Mockup & Export', labelEn: '4. Mockup & Export', route: 'mockup' },
              ].map((item) => {
                const isActive = currentStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                                        onClick={() => {
                      if (item.step === 1) setFlowMode('ideas');
                      if (item.step === 2) setFlowMode('split');
                      setActiveRoute(item.route);
                    }}
                    className={`px-3 py-2 rounded-[4px] border text-left font-mono text-xs transition-colors flex items-center justify-between ${
                      isActive
                        ? 'border-[#E8E4DC] bg-[#E8E4DC] text-[#101010] font-semibold'
                        : 'border-[#303030] bg-[#101010] text-[#A0A0A0] hover:text-[#F5F5F5] hover:border-[#505050]'
                    }`}
                  >
                    <span>{lang === 'id' ? item.labelId : item.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {activeRoute === 'dashboard' && (
            <>
              <section className="border border-[#303030] bg-[#171717] rounded-[6px] p-6 lg:p-10">
                <div className="max-w-3xl space-y-4">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[3px] border border-[#303030] bg-[#101010] font-mono text-[10px] tracking-[0.18em] uppercase text-[#A0A0A0]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4F34A]" />
                    {lang === 'id'
                      ? 'STUDIO LENGKAP · SEMUA MODUL AKTIF'
                      : 'FULL SUITE · ALL MODULES ACTIVE'}
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#F5F5F5] leading-[1.1]">
                    {lang === 'id'
                      ? 'Rancang Koleksi Apparel dari Ide Bahasa Sehari-hari ke Siap Cetak.'
                      : 'Craft Apparel Collections from Natural Ideas to Print-Ready Masters.'}
                  </h1>

                  <p className="text-sm text-[#A0A0A0] leading-relaxed max-w-2xl">
                    {lang === 'id'
                      ? 'Deskripsikan konsep kaos, hoodie, atau jersey dalam bahasa santai. AI Creative Copilot menerjemahkannya ke struktur layer non-destruktif yang siap untuk DTF, DTG, Screen Printing, maupun Bordir.'
                      : 'Describe your t-shirt, hoodie, or jersey concept naturally. AI Creative Copilot translates intent into non-destructive layered documents ready for DTF, DTG, Screen Printing, or Embroidery.'}
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={quickPrompt}
                      onChange={(e) => setQuickPrompt(e.target.value)}
                      placeholder={
                        lang === 'id'
                          ? 'Contoh: Kaos oversized hitam washed, grafis engraving industrial di punggung...'
                          : 'e.g., Washed charcoal oversized tee, industrial engraving graphic on full back...'
                      }
                      className="flex-1 px-4 py-2.5 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5] placeholder:text-[#707070]"
                    />
                    <button
                      onClick={handleLaunchWizardFromDashboard}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{lang === 'id' ? 'Mulai Wizard 9-Langkah' : 'Launch 9-Step Wizard'}</span>
                    </button>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-end justify-between border-b border-[#303030] pb-3">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
                      {lang === 'id' ? 'ARSIP PRODUKSI TERKINI' : 'RECENT STUDIO ARCHIVE'}
                    </span>
                    <h2 className="font-serif text-2xl text-[#F5F5F5]">
                      {lang === 'id' ? 'Master Dokumen Desain' : 'Master Design Documents'}
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveRoute('projects')}
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#A0A0A0] hover:text-[#E8E4DC] transition-colors"
                  >
                    <span>{lang === 'id' ? 'Lihat Semua' : 'View Archive'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {displayArchive.map((project) => (
                    <article
                      key={project.id}
                      className="group border border-[#303030] bg-[#171717] hover:border-[#505050] rounded-[6px] overflow-hidden flex flex-col transition-colors"
                    >
                      <div className="aspect-[4/3] bg-[#202020] border-b border-[#303030] p-5 flex flex-col justify-between relative">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-[#A0A0A0]">{project.code}</span>
                          <StatusBadge status={project.status} />
                        </div>

                        <div className="my-auto py-4 border border-dashed border-[#383838] rounded-[4px] flex flex-col items-center justify-center text-center px-3">
                          <Layers className="w-5 h-5 text-[#707070] mb-1.5" />
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                            {project.garment} · {project.fit}
                          </span>
                          <span className="font-mono text-[10px] text-[#707070] mt-0.5">
                            {project.placement}
                          </span>
                        </div>

                        <div className="flex items-center justify-between font-mono text-[10px] text-[#707070]">
                          <span>{project.printMethod}</span>
                          <span>{project.updatedAt}</span>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <p className="font-mono text-[10px] text-[#707070] uppercase tracking-wider">
                            {project.collection}
                          </p>
                          <h3 className="font-serif text-xl text-[#F5F5F5] mt-0.5 group-hover:text-[#E8E4DC] transition-colors">
                            {project.title}
                          </h3>
                          <p className="font-mono text-[11px] text-[#A0A0A0] mt-2">{project.specs}</p>
                        </div>

                        <div className="pt-3 border-t border-[#303030] flex items-center justify-between">
                          <span className="text-xs text-[#707070] truncate max-w-[160px]">
                            {project.colorway}
                          </span>
                          <button
                            onClick={() => handleLoadProject(project)}
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-[#E8E4DC] hover:underline"
                          >
                            <span>{lang === 'id' ? 'Buka Kanvas' : 'Open Canvas'}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}

                    {activeRoute === 'create' && (
            <AutoDesignFlow
              spec={designSpec}
              onChangeSpec={setDesignSpec}
              onSendBundleToCanvas={handleApplyBundleToCanvas}
              onGoManualCanvas={() => setActiveRoute('editor')}
              lang={lang}
              initialMode={flowMode}
              bundle={activeBundle}
            />
          )}

          {activeRoute === 'editor' && (
            <LayeredCanvasEditor
              spec={designSpec}
              layers={canvasLayers}
              onChangeLayers={setCanvasLayers}
              lang={lang}
              onGoToMockup={() => setActiveRoute('mockup')}
            />
          )}

          {activeRoute === 'mockup' && (
            <MockupStudio
              spec={designSpec}
              layers={canvasLayers}
              lang={lang}
              onGoToEditor={() => setActiveRoute('editor')}
              onGoToProduction={() => setActiveRoute('production')}
            />
          )}

          {activeRoute === 'production' && (
            <ProductionCenter spec={designSpec} layers={canvasLayers} lang={lang} />
          )}

          {activeRoute === 'projects' && (
            <ProjectsArchive
              projects={savedProjects}
              currentSpec={designSpec}
              currentLayers={canvasLayers}
              lang={lang}
              onSaveCurrentProject={handleSaveCurrentProject}
              onLoadProject={handleLoadProject}
              onDeleteProject={handleDeleteProject}
              onImportProjects={handleImportProjects}
            />
          )}

          {activeRoute === 'assets' && (
            <AssetLibrary
              assets={studioAssets}
              lang={lang}
              onAddAsset={handleAddAsset}
              onDeleteAsset={handleDeleteAsset}
              onInsertAssetToCanvas={handleInsertAssetToCanvas}
            />
          )}

          {activeRoute === 'brands' && (
            <BrandManager
              brands={brands}
              activeBrandId={activeBrandId}
              lang={lang}
              onSelectActiveBrand={setActiveBrandId}
              onAddBrand={handleAddBrand}
              onApplyBrandToSpec={handleApplyBrandToSpec}
            />
          )}

          {activeRoute === 'ai-providers' && (
            <AiProvidersPanel config={aiConfig} lang={lang} onSaveConfig={setAiConfig} />
          )}

          {activeRoute === 'settings' && (
            <StudioSettingsPanel
              settings={studioSettings}
              lang={lang}
              onSaveSettings={setStudioSettings}
              onResetAllLocalData={handleResetAllLocalData}
            />
          )}

          {activeRoute === 'guide' && <PrintGuidelinesPanel lang={lang} />}

          {activeRoute === 'copilot' && (
            <CopilotPanel spec={designSpec} onChangeSpec={setDesignSpec} lang={lang} />
          )}
        </main>
      </div>
    </div>
  );
}
