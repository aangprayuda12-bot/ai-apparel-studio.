'use client';

import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  Layers,
  Shirt,
  Printer,
  FolderKanban,
  BookmarkCheck,
  MessageSquareCode,
  Image as ImageIcon,
  Cpu,
  SlidersHorizontal,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { NAVIGATION_ITEMS } from '@/data/mockStudioData';
import { Language } from '@/types/studio';

interface SidebarProps {
  activeRoute: string;
  onSelectRoute: (id: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  lang: Language;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard className="w-4 h-4" />,
  create: <Sparkles className="w-4 h-4" />,
  editor: <Layers className="w-4 h-4" />,
  mockup: <Shirt className="w-4 h-4" />,
  production: <Printer className="w-4 h-4" />,
  projects: <FolderKanban className="w-4 h-4" />,
  brands: <BookmarkCheck className="w-4 h-4" />,
  copilot: <MessageSquareCode className="w-4 h-4" />,
  assets: <ImageIcon className="w-4 h-4" />,
  'ai-providers': <Cpu className="w-4 h-4" />,
  settings: <SlidersHorizontal className="w-4 h-4" />,
  guide: <BookOpen className="w-4 h-4" />,
};

export function Sidebar({
  activeRoute,
  onSelectRoute,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  lang,
}: SidebarProps) {
  const primaryItems = NAVIGATION_ITEMS.filter((item) => item.section === 'primary');
  const systemItems = NAVIGATION_ITEMS.filter((item) => item.section === 'system');

  const navContent = (
    <div className="flex flex-col h-full bg-[#171717] border-r border-[#303030] select-none">
      {/* Brand / Workspace Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#303030]">
        {!collapsed && (
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#A0A0A0]">
              ATELIER WORKSPACE
            </span>
            <span className="font-serif text-lg font-semibold tracking-wide text-[#F5F5F5]">
              STUDIO ARCHIVE
            </span>
          </div>
        )}
        {collapsed && (
          <span className="mx-auto font-serif text-lg font-bold text-[#E8E4DC]">A</span>
        )}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-[4px] border border-[#303030] text-[#A0A0A0] hover:text-[#F5F5F5] hover:border-[#505050] transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={onCloseMobile}
          className="lg:hidden flex items-center justify-center w-8 h-8 text-[#A0A0A0] hover:text-[#F5F5F5]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Lists */}
      <div className="flex-1 overflow-y-auto py-4 px-2.5 space-y-6">
        <div>
          {!collapsed && (
            <div className="px-2.5 mb-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#707070]">
              {lang === 'id' ? 'RUANG DESAIN' : 'DESIGN SUITE'}
            </div>
          )}
          <nav className="space-y-1">
            {primaryItems.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectRoute(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[4px] text-xs transition-colors ${
                    isActive
                      ? 'bg-[#202020] text-[#F5F5F5] border border-[#404040]'
                      : 'text-[#A0A0A0] hover:text-[#F5F5F5] hover:bg-[#1E1E1E] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={isActive ? 'text-[#E8E4DC]' : 'text-[#707070]'}>
                      {ICON_MAP[item.id]}
                    </span>
                    {!collapsed && (
                      <span className="truncate font-medium">
                        {lang === 'id' ? item.labelId : item.labelEn}
                      </span>
                    )}
                  </div>
                  {!collapsed && item.badge && (
                    <span
                      className={`font-mono text-[9px] px-1.5 py-0.5 rounded-[3px] border ${
                        item.badge === 'AI'
                          ? 'border-[#D4F34A]/40 text-[#D4F34A] bg-[#D4F34A]/10'
                          : 'border-[#303030] text-[#A0A0A0] bg-[#101010]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* System Routes */}
        <div className="pt-4 border-t border-[#303030]">
          {!collapsed && (
            <div className="px-2.5 mb-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#707070]">
              {lang === 'id' ? 'SISTEM & TEKNIS' : 'SYSTEM & SPECS'}
            </div>
          )}
          <nav className="space-y-1">
            {systemItems.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectRoute(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-[4px] text-xs transition-colors ${
                    isActive
                      ? 'bg-[#202020] text-[#F5F5F5] border border-[#404040]'
                      : 'text-[#A0A0A0] hover:text-[#F5F5F5] hover:bg-[#1E1E1E] border border-transparent'
                  }`}
                >
                  <span className={isActive ? 'text-[#E8E4DC]' : 'text-[#707070]'}>
                    {ICON_MAP[item.id]}
                  </span>
                  {!collapsed && (
                    <span className="truncate font-medium">
                      {lang === 'id' ? item.labelId : item.labelEn}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Studio Profile */}
      <div className="p-3 border-t border-[#303030] bg-[#141414]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[4px] bg-[#202020] border border-[#303030] flex items-center justify-center font-mono text-xs text-[#E8E4DC]">
            IA
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#F5F5F5] truncate">Irvan Aulia</p>
              <p className="font-mono text-[10px] text-[#707070] truncate">PHASE 1 · LOCAL STUDIO</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/75" onClick={onCloseMobile} />
          <div className="relative w-64 max-w-[80vw] h-full z-10">{navContent}</div>
        </div>
      )}
    </>
  );
}
