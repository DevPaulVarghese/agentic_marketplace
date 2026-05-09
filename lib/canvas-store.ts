"use client";

import { create } from "zustand";
import type { CanvasItem, DesignTokens } from "./canvas-types";
import { DEFAULT_TOKENS } from "./design-tokens";

interface CanvasState {
  items: CanvasItem[];
  selectedId: string | null;
  tokens: DesignTokens;
  isDragging: boolean;

  addItem: (item: Omit<CanvasItem, "id" | "createdAt">) => string;
  updateItem: (id: string, patch: Partial<CanvasItem>) => void;
  removeItem: (id: string) => void;
  clearCanvas: () => void;
  selectItem: (id: string | null) => void;
  setTokens: (tokens: DesignTokens) => void;
  setDragging: (v: boolean) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
}

let nextId = 1;

export const useCanvasStore = create<CanvasState>((set, get) => ({
  items: [],
  selectedId: null,
  tokens: DEFAULT_TOKENS,
  isDragging: false,

  addItem: (item) => {
    const id = `item-${Date.now()}-${nextId++}`;
    const maxZ = get().items.reduce((m, i) => Math.max(m, i.zIndex), 0);
    set((s) => ({
      items: [...s.items, { ...item, id, zIndex: maxZ + 1, createdAt: Date.now() }],
      selectedId: id,
    }));
    return id;
  },

  updateItem: (id, patch) =>
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    })),

  removeItem: (id) =>
    set((s) => ({
      items: s.items.filter((i) => i.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  clearCanvas: () => set({ items: [], selectedId: null }),

  selectItem: (id) => set({ selectedId: id }),

  setTokens: (tokens) => set({ tokens }),

  setDragging: (v) => set({ isDragging: v }),

  bringToFront: (id) => {
    const maxZ = get().items.reduce((m, i) => Math.max(m, i.zIndex), 0);
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, zIndex: maxZ + 1 } : i)),
    }));
  },

  sendToBack: (id) => {
    const minZ = get().items.reduce((m, i) => Math.min(m, i.zIndex), 0);
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, zIndex: minZ - 1 } : i)),
    }));
  },
}));
