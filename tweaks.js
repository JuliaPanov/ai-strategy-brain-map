// Tweaks panel — vanilla JS implementation
// Handles host protocol + applies design mood / layout / node style changes.

(function(){

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "mood": "cosmic",
  "layout": "bilateral",
  "nodeStyle": "cards"
}/*EDITMODE-END*/;

const MOOD_OPTIONS = [
  { id: 'cosmic',    label: 'Cosmic',    desc: 'Glowing pastels on deep slate' },
  { id: 'editorial', label: 'Editorial', desc: 'Cream paper, ink type, no glow' },
  { id: 'blueprint', label: 'Blueprint', desc: 'Mono-cyan technical schematic' },
];
const LAYOUT_OPTIONS = [
  { id: 'bilateral', label: 'Mind-map',  desc: 'Left/right from a central node' },
  { id: 'radial',    label: 'Radial',    desc: 'Themes orbit the centre' },
];
const NODE_STYLE_OPTIONS = [
  { id: 'cards', label: 'Cards', desc: 'Filled rounded rectangles' },
  { id: 'pills', label: 'Pills', desc: 'Thin outlined, no fill' },
  { id: 'orbs',  label: 'Orbs',  desc: 'Glyph dots with floating labels' },
];

// ── State ────────────────────────────────────────────────────────
const STATE = Object.assign({}, TWEAK_DEFAULTS, loadFromStorage());
let panelOpen = false;
let panelEl = null;

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('brainmap.tweaks');
    return raw ? JSON.parse(raw) : {};
  } catch(e) { return {}; }
}
function saveToStorage() {
  try { localStorage.setItem('brainmap.tweaks', JSON.stringify(STATE)); } catch(e){}
}

// ── Apply tweaks to DOM ──────────────────────────────────────────
function applyTweaks() {
  document.documentElement.dataset.mood = STATE.mood;
  document.documentElement.dataset.layout = STATE.layout;
  document.documentElement.dataset.nodeStyle = STATE.nodeStyle;
  saveToStorage();
  // Notify the map app to re-layout and re-render
  if (window.__brainmap_onTweakChange) {
    window.__brainmap_onTweakChange(STATE);
  }
}

function setTweak(key, value) {
  STATE[key] = value;
  applyTweaks();
  if (panelEl) renderPanel();
  // Persist for host
  try {
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [key]: value } }, '*');
  } catch(e){}
}

// ── Panel rendering ──────────────────────────────────────────────
function renderPanel() {
  if (!panelEl) return;
  panelEl.innerHTML = `
    <div class="tweaks-header">
      <div class="tweaks-title">
        <span class="tweaks-dot"></span>
        Tweaks
      </div>
      <button class="tweaks-close" id="tweaks-close" aria-label="Close">×</button>
    </div>
    <div class="tweaks-body">
      ${section('Mood', 'mood', MOOD_OPTIONS, STATE.mood)}
      ${section('Layout', 'layout', LAYOUT_OPTIONS, STATE.layout)}
      ${section('Node style', 'nodeStyle', NODE_STYLE_OPTIONS, STATE.nodeStyle)}
    </div>
    <div class="tweaks-footer">
      <button class="tweaks-reset" id="tweaks-reset">Reset to defaults</button>
    </div>
  `;
  panelEl.querySelector('#tweaks-close').addEventListener('click', closePanel);
  panelEl.querySelector('#tweaks-reset').addEventListener('click', () => {
    Object.entries(TWEAK_DEFAULTS).forEach(([k,v]) => STATE[k] = v);
    applyTweaks();
    renderPanel();
    Object.entries(TWEAK_DEFAULTS).forEach(([k,v]) => {
      try { window.parent.postMessage({type:'__edit_mode_set_keys', edits:{[k]:v}}, '*'); } catch(e){}
    });
  });
  panelEl.querySelectorAll('[data-tweak-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tweakKey;
      const v = btn.dataset.tweakValue;
      setTweak(k, v);
    });
  });
}

function section(title, key, options, current) {
  return `
    <div class="tweaks-section">
      <div class="tweaks-section-label">${title}</div>
      <div class="tweaks-options">
        ${options.map(opt => `
          <button class="tweak-opt ${opt.id === current ? 'active' : ''}"
                  data-tweak-key="${key}" data-tweak-value="${opt.id}">
            <div class="tweak-opt-preview" data-preview="${key}-${opt.id}">${optionPreview(key, opt.id)}</div>
            <div class="tweak-opt-text">
              <div class="tweak-opt-label">${opt.label}</div>
              <div class="tweak-opt-desc">${opt.desc}</div>
            </div>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function optionPreview(key, value) {
  if (key === 'mood') {
    if (value === 'cosmic') {
      return `<svg viewBox="0 0 40 28" preserveAspectRatio="none">
        <rect width="40" height="28" fill="oklch(0.18 0.012 250)"/>
        <circle cx="14" cy="14" r="5" fill="oklch(0.22 0.014 250)" stroke="oklch(0.80 0.13 200)" stroke-width="1.2" filter="url(#tw-glow-c)"/>
        <circle cx="28" cy="10" r="3.5" fill="oklch(0.22 0.014 250)" stroke="oklch(0.82 0.13 145)" stroke-width="1"/>
        <circle cx="28" cy="20" r="3.5" fill="oklch(0.22 0.014 250)" stroke="oklch(0.80 0.13 320)" stroke-width="1"/>
        <defs><filter id="tw-glow-c"><feGaussianBlur stdDeviation="0.8"/></filter></defs>
      </svg>`;
    }
    if (value === 'editorial') {
      return `<svg viewBox="0 0 40 28" preserveAspectRatio="none">
        <rect width="40" height="28" fill="oklch(0.96 0.008 80)"/>
        <rect x="9" y="10" width="10" height="8" rx="2" fill="none" stroke="oklch(0.22 0.02 250)" stroke-width="0.9"/>
        <rect x="24" y="7" width="9" height="6" rx="1.5" fill="none" stroke="oklch(0.40 0.08 30)" stroke-width="0.8"/>
        <rect x="24" y="16" width="9" height="6" rx="1.5" fill="none" stroke="oklch(0.40 0.08 250)" stroke-width="0.8"/>
        <path d="M19 14 L24 10 M19 14 L24 19" stroke="oklch(0.40 0.02 250)" stroke-width="0.6" fill="none"/>
      </svg>`;
    }
    if (value === 'blueprint') {
      return `<svg viewBox="0 0 40 28" preserveAspectRatio="none">
        <rect width="40" height="28" fill="oklch(0.14 0.025 230)"/>
        <pattern id="bp-grid" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M 4 0 L 0 0 0 4" stroke="oklch(0.30 0.04 230)" stroke-width="0.3" fill="none"/>
        </pattern>
        <rect width="40" height="28" fill="url(#bp-grid)"/>
        <rect x="9" y="10" width="10" height="8" rx="0.5" fill="none" stroke="oklch(0.82 0.14 220)" stroke-width="0.9"/>
        <rect x="24" y="7" width="9" height="6" rx="0.5" fill="none" stroke="oklch(0.82 0.14 220)" stroke-width="0.7" stroke-dasharray="1.5,1"/>
        <rect x="24" y="16" width="9" height="6" rx="0.5" fill="none" stroke="oklch(0.82 0.14 220)" stroke-width="0.7" stroke-dasharray="1.5,1"/>
      </svg>`;
    }
  }
  if (key === 'layout') {
    if (value === 'bilateral') {
      return `<svg viewBox="0 0 40 28">
        <rect width="40" height="28" rx="2" fill="oklch(0.16 0.012 250)"/>
        <rect x="16" y="11" width="8" height="6" rx="1" fill="none" stroke="oklch(0.88 0.10 80)" stroke-width="0.8"/>
        <rect x="3" y="4" width="8" height="3" rx="0.5" fill="none" stroke="oklch(0.80 0.13 200)" stroke-width="0.6"/>
        <rect x="3" y="13" width="8" height="3" rx="0.5" fill="none" stroke="oklch(0.80 0.13 200)" stroke-width="0.6"/>
        <rect x="3" y="22" width="8" height="3" rx="0.5" fill="none" stroke="oklch(0.80 0.13 320)" stroke-width="0.6"/>
        <rect x="29" y="4" width="8" height="3" rx="0.5" fill="none" stroke="oklch(0.84 0.13 80)" stroke-width="0.6"/>
        <rect x="29" y="13" width="8" height="3" rx="0.5" fill="none" stroke="oklch(0.84 0.13 80)" stroke-width="0.6"/>
        <rect x="29" y="22" width="8" height="3" rx="0.5" fill="none" stroke="oklch(0.82 0.13 145)" stroke-width="0.6"/>
        <path d="M16 14 Q12 5.5 11 5.5 M16 14 Q12 14.5 11 14.5 M16 14 Q12 23.5 11 23.5 M24 14 Q28 5.5 29 5.5 M24 14 Q28 14.5 29 14.5 M24 14 Q28 23.5 29 23.5" stroke="oklch(0.55 0.04 250)" stroke-width="0.4" fill="none"/>
      </svg>`;
    }
    if (value === 'radial') {
      return `<svg viewBox="0 0 40 28">
        <rect width="40" height="28" rx="2" fill="oklch(0.16 0.012 250)"/>
        <circle cx="20" cy="14" r="3" fill="none" stroke="oklch(0.88 0.10 80)" stroke-width="0.8"/>
        <circle cx="10" cy="6" r="2" fill="none" stroke="oklch(0.80 0.13 200)" stroke-width="0.6"/>
        <circle cx="30" cy="6" r="2" fill="none" stroke="oklch(0.84 0.13 80)" stroke-width="0.6"/>
        <circle cx="10" cy="22" r="2" fill="none" stroke="oklch(0.80 0.13 320)" stroke-width="0.6"/>
        <circle cx="30" cy="22" r="2" fill="none" stroke="oklch(0.82 0.13 145)" stroke-width="0.6"/>
        <line x1="20" y1="14" x2="11.5" y2="7" stroke="oklch(0.55 0.04 250)" stroke-width="0.4"/>
        <line x1="20" y1="14" x2="28.5" y2="7" stroke="oklch(0.55 0.04 250)" stroke-width="0.4"/>
        <line x1="20" y1="14" x2="11.5" y2="21" stroke="oklch(0.55 0.04 250)" stroke-width="0.4"/>
        <line x1="20" y1="14" x2="28.5" y2="21" stroke="oklch(0.55 0.04 250)" stroke-width="0.4"/>
      </svg>`;
    }
  }
  if (key === 'nodeStyle') {
    if (value === 'cards') {
      return `<svg viewBox="0 0 40 28">
        <rect width="40" height="28" rx="2" fill="oklch(0.16 0.012 250)"/>
        <rect x="6" y="6" width="28" height="6" rx="1.5" fill="oklch(0.22 0.014 250)" stroke="oklch(0.80 0.13 200)" stroke-width="0.8"/>
        <rect x="6" y="16" width="28" height="6" rx="1.5" fill="oklch(0.22 0.014 250)" stroke="oklch(0.82 0.13 145)" stroke-width="0.8"/>
        <circle cx="9.5" cy="9" r="0.9" fill="oklch(0.80 0.13 200)"/>
        <circle cx="9.5" cy="19" r="0.9" fill="oklch(0.82 0.13 145)"/>
      </svg>`;
    }
    if (value === 'pills') {
      return `<svg viewBox="0 0 40 28">
        <rect width="40" height="28" rx="2" fill="oklch(0.16 0.012 250)"/>
        <rect x="6" y="7" width="28" height="4.5" rx="2.25" fill="none" stroke="oklch(0.80 0.13 200)" stroke-width="0.7"/>
        <rect x="6" y="16.5" width="28" height="4.5" rx="2.25" fill="none" stroke="oklch(0.82 0.13 145)" stroke-width="0.7"/>
      </svg>`;
    }
    if (value === 'orbs') {
      return `<svg viewBox="0 0 40 28">
        <rect width="40" height="28" rx="2" fill="oklch(0.16 0.012 250)"/>
        <circle cx="9" cy="9" r="2.4" fill="oklch(0.80 0.13 200)"/>
        <circle cx="9" cy="9" r="3.6" fill="none" stroke="oklch(0.80 0.13 200 / 0.3)" stroke-width="0.6"/>
        <line x1="13" y1="9" x2="34" y2="9" stroke="oklch(0.55 0.04 250)" stroke-width="0.5" stroke-dasharray="0.6,0.8"/>
        <circle cx="9" cy="19" r="2.4" fill="oklch(0.82 0.13 145)"/>
        <circle cx="9" cy="19" r="3.6" fill="none" stroke="oklch(0.82 0.13 145 / 0.3)" stroke-width="0.6"/>
        <line x1="13" y1="19" x2="34" y2="19" stroke="oklch(0.55 0.04 250)" stroke-width="0.5" stroke-dasharray="0.6,0.8"/>
      </svg>`;
    }
  }
  return '';
}

// ── Open / close ─────────────────────────────────────────────────
function openPanel() {
  if (panelEl) return;
  panelEl = document.createElement('div');
  panelEl.className = 'tweaks-panel';
  panelEl.id = 'tweaks-panel';
  document.body.appendChild(panelEl);
  renderPanel();
  requestAnimationFrame(() => panelEl.classList.add('open'));
  panelOpen = true;
}

function closePanel() {
  if (!panelEl) return;
  panelEl.classList.remove('open');
  setTimeout(() => { if (panelEl) { panelEl.remove(); panelEl = null; } }, 180);
  panelOpen = false;
  try { window.parent.postMessage({type:'__edit_mode_dismissed'}, '*'); } catch(e){}
}

// ── Host protocol ────────────────────────────────────────────────
window.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === '__activate_edit_mode') openPanel();
  else if (d.type === '__deactivate_edit_mode') closePanel();
});

// Apply on load + announce
applyTweaks();
try { window.parent.postMessage({type:'__edit_mode_available'}, '*'); } catch(e){}

// Expose for app to read current state
window.__brainmap_getTweaks = () => Object.assign({}, STATE);

})();
