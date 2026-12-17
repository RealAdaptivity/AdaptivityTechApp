// Adaptivity Performance — tech app theme.
// Matches the website's tech portal after the Dec 2026 rebrand: near-black
// screens, #12141c cards, and the blue of the AP lightning logo in place of
// the old orange. Amber is kept for warnings only, never as a brand accent.

export const colors = {
  // Backgrounds
  bg: {
    primary: '#0b0c10',
    secondary: '#090a0f',
    card: '#12141c',
    cardHover: '#181a24',
    input: '#0b0c10',
    tabBar: '#0e1016',
    overlay: 'rgba(0,0,0,0.7)',
  },

  // Brand — AP lightning blue
  brand: {
    primary: '#2f7bff',
    soft: '#6fa8ff',
    strong: '#1d4ed8',
    tint: 'rgba(59,130,246,0.15)',
    tintSoft: 'rgba(59,130,246,0.08)',
    gradient: ['#3b82f6', '#1d4ed8'] as const,
  },

  // Text
  text: {
    primary: '#f1f5f9',
    secondary: '#94a3b8',
    muted: '#64748b',
    inverse: '#0b0c10',
    onBrand: '#ffffff',
  },

  // Status
  status: {
    success: '#10b981',
    successBg: 'rgba(16,185,129,0.15)',
    warning: '#f59e0b',
    warningBg: 'rgba(245,158,11,0.15)',
    error: '#ef4444',
    errorBg: 'rgba(239,68,68,0.15)',
    info: '#3b82f6',
    infoBg: 'rgba(59,130,246,0.15)',
  },

  // Borders
  border: {
    primary: 'rgba(255,255,255,0.08)',
    secondary: 'rgba(255,255,255,0.04)',
    strong: 'rgba(255,255,255,0.15)',
    brand: 'rgba(59,130,246,0.4)',
    success: 'rgba(16,185,129,0.3)',
  },

  // Stripe / Payments
  stripe: {
    purple: '#635bff',
    purpleBg: 'rgba(99,91,255,0.15)',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 20,
  full: 9999,
};
