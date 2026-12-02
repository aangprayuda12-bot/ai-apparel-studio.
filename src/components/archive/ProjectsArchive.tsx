'use client';

import React, { useState } from 'react';
import {
  FolderKanban,
  Save,
  FolderOpen,
  Trash2,
  Download,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import { DesignBriefSpec } from '@/lib/copilotEngine';
import { CanvasLayer } from '@/components/editor/LayeredCanvasEditor';
import { SavedStudioProject } from '@/lib/studioStorage';
import { Language, ProductionStatus } from '@/types/studio';

interface ProjectsArchiveProps {
  projects: SavedStudioProject[];
  currentSpec: DesignBriefSpec;
  currentLayers: CanvasLayer[];
  lang: Language;
  onSaveCurrentProject: (title: string, collection: string, status: ProductionStatus) => void;
  onLoadProject: (project: SavedStudioProject) => void;
  onDeleteProject: (id: string) => void;
  onImportProjects: (imported: SavedStudioProject[]) => void;
}

export function ProjectsArchive({
  projects,
  currentSpec,
  currentLayers,
  lang,
  onSaveCurrentProject,
  onLoadProject,
  onDeleteProject,
  onImportProjects,
}: ProjectsArchiveProps) {
  const [title, setTitle] = useState<string>(
    currentSpec.title && currentSpec.title !== 'Untitled Capsule Concept'
      ? currentSpec.title
      : `${currentSpec.garment.value} ${currentSpec.fit.value} Master`
  );
  const [collection, setCollection] = useState<string>('Drop 01 — Studio Archive');
  const [status, setStatus] = useState<ProductionStatus>('Technically Prepared');
  const [savedNotice, setSavedNotice] = useState<string>('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || 'Untitled Master Project';
    onSaveCurrentProject(finalTitle, collection.trim() || 'General Archive', status);
    setSavedNotice(
      lang === 'id'
        ? `Projek "${finalTitle}" tersimpan ke penyimpanan lokal.`
        : `Project "${finalTitle}" saved to local storage.`
    );
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ai-apparel-studio-projects.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]'));
        if (Array.isArray(parsed)) {
          onImportProjects(parsed);
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
            {lang === 'id'
              ? 'FASE 5 · DATABASE LOKAL & ARSIP PROJEK'
              : 'PHASE 5 · LOCAL STORAGE & PROJECT ARCHIVE'}
          </span>
          <h1 className="font-serif text-2xl text-[#F5F5F5]">
            {lang === 'id' ? 'Koleksi & Projek Tersimpan' : 'Saved Collections & Projects'}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#505050] font-mono text-xs text-[#E8E4DC]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#505050] font-mono text-xs text-[#E8E4DC] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>
      </div>

      {/* Save Current Workspace Form */}
      <form
        onSubmit={handleSave}
        className="border border-[#303030] bg-[#171717] rounded-[6px] p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#D4F34A]">
            {lang === 'id'
              ? 'SIMPAN KONFIGURASI & LAYER SAAT INI'
              : 'SAVE CURRENT BRIEF & LAYER WORKSPACE'}
          </span>
          <span className="font-mono text-[10px] text-[#707070]">
            {currentLayers.length} layers · {currentSpec.printMethod.value}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Judul Projek' : 'Project Title'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
            />
          </div>

          <div className="md:col-span-4 space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Koleksi / Drop' : 'Collection / Drop'}
            </label>
            <input
              type="text"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
            />
          </div>

          <div className="md:col-span-3 space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Status Produksi' : 'Production Status'}
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductionStatus)}
              className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
            >
              <option value="Draft">Draft</option>
              <option value="Needs Review">Needs Review</option>
              <option value="Technically Prepared">Technically Prepared</option>
              <option value="Production Validated">Production Validated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Simpan ke Arsip Lokal' : 'Save to Local Archive'}</span>
          </button>

          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4F34A]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {savedNotice}
            </span>
          )}
        </div>
      </form>

      {/* Saved Projects List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((proj) => (
          <article
            key={proj.id}
            className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#707070]">
                <span>{proj.code}</span>
                <span>{proj.status}</span>
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
                {proj.collection}
              </div>
              <h2 className="font-serif text-xl text-[#F5F5F5]">{proj.title}</h2>
              <p className="font-mono text-[11px] text-[#A0A0A0]">
                {proj.garment} ({proj.fit}) · {proj.printMethod}
              </p>
              <p className="font-mono text-[10px] text-[#707070]">{proj.specs}</p>
            </div>

            <div className="pt-3 border-t border-[#303030] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onLoadProject(proj)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#202020] border border-[#404040] hover:border-[#E8E4DC] font-mono text-[11px] text-[#E8E4DC]"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Buka Projek' : 'Open Project'}</span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteProject(proj.id)}
                className="p-1.5 rounded-[4px] border border-[#2C2C2C] text-[#707070] hover:text-rose-400 hover:border-rose-500/40"
                title="Delete project"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}

        {projects.length === 0 && (
          <div className="col-span-full border border-dashed border-[#303030] rounded-[6px] p-10 text-center space-y-2">
            <FolderKanban className="w-6 h-6 text-[#707070] mx-auto" />
            <p className="text-xs text-[#A0A0A0]">
              {lang === 'id' ? 'Belum ada projek tersimpan.' : 'No saved projects yet.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
