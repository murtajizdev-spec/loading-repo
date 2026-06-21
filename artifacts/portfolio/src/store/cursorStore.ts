import { create } from 'zustand';

interface CursorState {
  hovered: boolean;
  text: string;
  setHovered: (hovered: boolean, text?: string) => void;
}

export const useCursorStore = create<CursorState>((set) => ({
  hovered: false,
  text: '',
  setHovered: (hovered, text = '') => set({ hovered, text }),
}));
