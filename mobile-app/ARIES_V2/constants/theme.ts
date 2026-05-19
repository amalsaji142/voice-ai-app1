// constants/theme.ts
import { Platform } from 'react-native';

// ── Aurora Dark — ARIES design system ──────────────────────────

export const AuroraColors = {
  // Backgrounds
  bg: {
    base:    '#08070f',        // near-black with a violet undertone
    deep:    '#0d0b1a',        // slightly lighter layer
    card:    'rgba(18,14,35,0.85)',
    overlay: 'rgba(8,7,15,0.92)',
  },

  // State accents — purple(idle) · green(listening) · red(thinking)
  state: {
    idle: {
      primary:  '#a78bfa',     // soft violet
      glow:     'rgba(139,92,246,0.25)',
      glowStrong:'rgba(139,92,246,0.55)',
      border:   'rgba(139,92,246,0.35)',
      text:     '#c4b5fd',
      dim:      'rgba(167,139,250,0.15)',
    },
    listening: {
      primary:  '#6ee7b7',     // mint green
      glow:     'rgba(16,185,129,0.25)',
      glowStrong:'rgba(16,185,129,0.55)',
      border:   'rgba(52,211,153,0.4)',
      text:     '#a7f3d0',
      dim:      'rgba(52,211,153,0.12)',
    },
    thinking: {
      primary:  '#f87171',     // soft red
      glow:     'rgba(220,38,38,0.2)',
      glowStrong:'rgba(220,38,38,0.5)',
      border:   'rgba(248,113,113,0.35)',
      text:     '#fca5a5',
      dim:      'rgba(248,113,113,0.12)',
    },
  },

  // Aurora ambient blobs (background radial glows)
  aurora: {
    purple: 'rgba(109,40,217,0.12)',
    blue:   'rgba(37,99,235,0.08)',
    teal:   'rgba(13,148,136,0.07)',
  },

  // Text hierarchy
  text: {
    primary:   '#ede9fe',      // near-white, violet tint
    secondary: '#7c6fa0',      // muted purple-grey
    dim:       '#3d3456',      // very dim
    label:     '#5b5080',
  },

  // Glass surfaces
  glass: {
    surface:    'rgba(18,14,35,0.7)',
    border:     'rgba(139,92,246,0.1)',
    borderHover:'rgba(139,92,246,0.25)',
    highlight:  'rgba(255,255,255,0.04)',
  },
};

// Gradient presets
export const Gradients = {
  background: ['#08070f', '#0d0b1a', '#080714'] as const,
  orb: {
    idle:      ['rgba(109,40,217,0.0)', 'rgba(109,40,217,0.12)'] as const,
    listening: ['rgba(13,148,136,0.0)', 'rgba(13,148,136,0.12)'] as const,
    thinking:  ['rgba(185,28,28,0.0)',  'rgba(185,28,28,0.10)']  as const,
  },
};

export const Spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};

export const Radius = {
  sm: 8, md: 14, lg: 22, xl: 32, full: 999,
};

// Shadow / glow helper
export const glow = (color: string, radius = 20) => ({
  shadowColor:   color,
  shadowOffset:  { width: 0, height: 0 },
  shadowOpacity: 0.9,
  shadowRadius:  radius,
  elevation:     12,
});

// Keep legacy Colors export so _layout.tsx doesn't break
export const Colors = {
  light: { text:'#11181C', background:'#fff', tint:'#a78bfa', icon:'#687076', tabIconDefault:'#687076', tabIconSelected:'#a78bfa' },
  dark:  { text:'#ede9fe', background:'#08070f', tint:'#a78bfa', icon:'#7c6fa0', tabIconDefault:'#7c6fa0', tabIconSelected:'#a78bfa' },
};

export const Fonts = Platform.select({
  ios:     { sans:'system-ui', serif:'ui-serif', rounded:'ui-rounded', mono:'ui-monospace' },
  default: { sans:'normal', serif:'serif', rounded:'normal', mono:'monospace' },
  web:     { sans:"system-ui, sans-serif", serif:"Georgia, serif", rounded:"sans-serif", mono:"monospace" },
});