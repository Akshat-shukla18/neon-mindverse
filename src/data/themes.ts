export type BgMode = 'synthgrid' | 'tunnel' | 'aurora' | 'orbit' | 'prism';

export interface BgModeDef {
  id: BgMode;
  label: string;
}

export const BG_MODES: BgModeDef[] = [
  { id: 'synthgrid', label: 'Neon Grid' },
  { id: 'tunnel', label: 'Warp Tunnel' },
  { id: 'aurora', label: 'Aurora Wave' },
  { id: 'orbit', label: 'Crystal Orbit' },
  { id: 'prism', label: 'Prism Matrix' },
];

export interface Palette {
  name: string;
  bg: string;
  primary: string;
  secondary: string;
  accent: string;
  highlight: string;
  gridPrimary: string;
  gridSecondary: string;
}

export const PALETTES: Palette[] = [
  {
    name: 'Synthwave',
    bg: '#120826',
    primary: '#FF2E93',
    secondary: '#9D00FF',
    accent: '#00F5FF',
    highlight: '#CCFF00',
    gridPrimary: '#FF2E93',
    gridSecondary: '#6B21A8',
  },
  {
    name: 'Solar Pulse',
    bg: '#1B0726',
    primary: '#FF6B00',
    secondary: '#FF007F',
    accent: '#FFE600',
    highlight: '#00F5FF',
    gridPrimary: '#FF007F',
    gridSecondary: '#9D00FF',
  },
  {
    name: 'Arctic Cyber',
    bg: '#071530',
    primary: '#00F5FF',
    secondary: '#3A0CA3',
    accent: '#00F59B',
    highlight: '#C77DFF',
    gridPrimary: '#00F5FF',
    gridSecondary: '#4361EE',
  },
  {
    name: 'Acid Voltage',
    bg: '#081B14',
    primary: '#CCFF00',
    secondary: '#00BBF9',
    accent: '#FF2E93',
    highlight: '#39FF14',
    gridPrimary: '#39FF14',
    gridSecondary: '#00BBF9',
  },
  {
    name: 'Ultraviolet Gold',
    bg: '#170926',
    primary: '#FFD166',
    secondary: '#9D00FF',
    accent: '#FF5D8F',
    highlight: '#00F5FF',
    gridPrimary: '#B5179E',
    gridSecondary: '#5E60CE',
  },
];
