import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Moon, Sun, X } from 'lucide-react';

interface TokenPalette {
  id: string;
  name: string;
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
}

const PRESETS: TokenPalette[] = [
  {
    id: 'sage-linen',
    name: 'Sage & Linen',
    bg: '#fdf6ed',
    surface: '#fffdf9',
    border: '#d5c6b4',
    text: '#273026',
    muted: '#5c665a',
    accent: '#5f705b',
  },
  {
    id: 'ink-clay',
    name: 'Ink & Clay',
    bg: '#1a1d46',
    surface: '#24264d',
    border: '#55557a',
    text: '#f4f0eb',
    muted: '#c7c3d9',
    accent: '#d5b0b0',
  },
  {
    id: 'warm-stone',
    name: 'Warm Stone',
    bg: '#e6e4e0',
    surface: '#ffffff',
    border: '#d4d2cf',
    text: '#1f1f1f',
    muted: '#5a5855',
    accent: '#f59e0b',
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    bg: '#f1f5f9',
    surface: '#ffffff',
    border: '#cbd5e1',
    text: '#0f172a',
    muted: '#475569',
    accent: '#0284c7',
  },
  {
    id: 'obsidian-crimson',
    name: 'Obsidian Crimson',
    bg: '#0b0c0e',
    surface: '#141517',
    border: '#2c2f36',
    text: '#f6f4ef',
    muted: '#9699a2',
    accent: '#ff4d4d',
  },
  {
    id: 'colorhunt-matcha',
    name: 'Matcha Cream',
    bg: '#f9f7f2',
    surface: '#ffffff',
    border: '#dbe2d2',
    text: '#2d3326',
    muted: '#6c7561',
    accent: '#6f8f5e',
  },
  {
    id: 'colorhunt-sky',
    name: 'Pastel Sky',
    bg: '#f4f9fc',
    surface: '#ffffff',
    border: '#d6e6f2',
    text: '#1b2a38',
    muted: '#5e7387',
    accent: '#3b82a6',
  },
  {
    id: 'colorhunt-terracotta',
    name: 'Terracotta Sand',
    bg: '#fbf5ef',
    surface: '#ffffff',
    border: '#ebd8c8',
    text: '#38251e',
    muted: '#7d5f54',
    accent: '#c96442',
  },
];

function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLuminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hex1: string, hex2: string): number {
  const a = hexToRgb(hex1);
  const b = hexToRgb(hex2);
  if (!a || !b) return 1;
  const l1 = relLuminance(a);
  const l2 = relLuminance(b);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

function parseImportedTokens(raw: string, current: TokenPalette): TokenPalette {
  const pick = (patterns: RegExp[], fallback: string) => {
    for (const re of patterns) {
      const m = raw.match(re);
      if (m?.[1]) return `#${m[1].toLowerCase()}`;
    }
    return fallback;
  };
  return {
    ...current,
    id: 'custom-import',
    name: 'Imported',
    bg: pick([/--(?:bg|shell-bg|canvas|stone)\s*:\s*#([0-9a-f]{6})/i, /Canvas[^#]*#([0-9a-f]{6})/i], current.bg),
    surface: pick([/--(?:surface|shell-surface|paper)\s*:\s*#([0-9a-f]{6})/i, /Surface[^#]*#([0-9a-f]{6})/i], current.surface),
    border: pick([/--(?:border|shell-border)\s*:\s*#([0-9a-f]{6})/i, /Border[^#]*#([0-9a-f]{6})/i], current.border),
    text: pick([/--(?:text|shell-text|ink)\s*:\s*#([0-9a-f]{6})/i, /(?:Text|Ink)[^#]*#([0-9a-f]{6})/i], current.text),
    muted: pick([/--(?:muted|shell-muted)\s*:\s*#([0-9a-f]{6})/i, /Muted[^#]*#([0-9a-f]{6})/i], current.muted),
    accent: pick([/--(?:accent|shell-accent|amber)\s*:\s*#([0-9a-f]{6})/i, /Accent[^#]*#([0-9a-f]{6})/i], current.accent),
  };
}

export default function App() {
  const [darkShell, setDarkShell] = useState(false);
  const [tokens, setTokens] = useState<TokenPalette>(PRESETS[0]);
  const [copied, setCopied] = useState<'css' | 'md' | null>(null);
  const [smokeOpen, setSmokeOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const textContrast = useMemo(() => contrastRatio(tokens.text, tokens.bg), [tokens.text, tokens.bg]);
  const contrastGrade = textContrast >= 7 ? 'AAA' : textContrast >= 4.5 ? 'AA' : 'Low';

  useEffect(() => {
    if (!smokeOpen && !lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSmokeOpen(false);
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [smokeOpen, lightboxOpen]);

  const designMd = useMemo(
    () => `---
name: ${tokens.id}
theme: ${tokens.name}
---

# DESIGN.md — ${tokens.name}

## Colours & Palette Roles
- **Canvas (\`--bg\`):** \`${tokens.bg}\`
- **Surface (\`--surface\`):** \`${tokens.surface}\`
- **Border (\`--border\`):** \`${tokens.border}\`
- **Text (\`--text\`):** \`${tokens.text}\`
- **Muted (\`--muted\`):** \`${tokens.muted}\`
- **Accent (\`--accent\`):** \`${tokens.accent}\`
`,
    [tokens],
  );

  const cssVars = useMemo(
    () => `:root {
  --bg: ${tokens.bg};
  --surface: ${tokens.surface};
  --border: ${tokens.border};
  --text: ${tokens.text};
  --muted: ${tokens.muted};
  --accent: ${tokens.accent};
}`,
    [tokens],
  );

  const copyText = async (kind: 'css' | 'md', text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1500);
  };

  const downloadDesignMd = () => {
    const blob = new Blob([designMd], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DESIGN.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateToken = (key: keyof Omit<TokenPalette, 'id' | 'name'>, val: string) => {
    setTokens((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div
      data-theme={darkShell ? 'dark' : 'light'}
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--shell-bg)', color: 'var(--shell-text)' }}
    >
      <header
        className="px-6 py-3 flex items-center justify-between border-b"
        style={{
          background: 'var(--shell-surface)',
          borderColor: 'var(--shell-border)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 32 32"
            fill="none"
            className="w-6 h-6 shrink-0"
            aria-hidden="true"
          >
            <rect x="4" y="6" width="12" height="20" rx="3" fill="var(--shell-accent)" />
            <rect
              x="10"
              y="6"
              width="12"
              height="20"
              rx="3"
              transform="rotate(14 10 24)"
              fill="var(--shell-accent-soft)"
            />
            <rect
              x="14"
              y="7"
              width="12"
              height="20"
              rx="3"
              transform="rotate(28 14 25)"
              fill="var(--shell-surface)"
              stroke="var(--shell-accent)"
              strokeWidth="1.4"
            />
            <circle cx="10" cy="22" r="1.5" fill="var(--shell-accent-fg)" />
          </svg>
          <h1 className="text-base font-semibold tracking-tight">TokenBook</h1>
        </div>
        <button
          type="button"
          onClick={() => setDarkShell((d) => !d)}
          aria-label={darkShell ? 'Switch to light shell' : 'Switch to dark shell'}
          className="w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer"
          style={{
            borderColor: 'var(--shell-border)',
            background: 'var(--shell-bg)',
            color: 'var(--shell-text)',
          }}
        >
          {darkShell ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <section className="card p-4 space-y-3">
            <h2 className="text-xs font-semibold" style={{ color: 'var(--shell-muted)' }}>
              Presets
            </h2>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => {
                const active = p.id === tokens.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setTokens(p)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer flex items-center gap-1.5"
                    style={{
                      borderColor: active ? 'var(--shell-accent)' : 'var(--shell-border)',
                      background: active ? 'var(--shell-bg)' : 'transparent',
                      color: 'var(--shell-text)',
                    }}
                  >
                    <span
                      className="w-3 h-3 rounded-full border"
                      style={{ background: p.accent, borderColor: p.border }}
                    />
                    {p.name}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card p-4 space-y-3">
            <h2 className="text-xs font-semibold" style={{ color: 'var(--shell-muted)' }}>
              Color Tokens
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ['bg', 'Canvas'],
                  ['surface', 'Surface'],
                  ['border', 'Border'],
                  ['text', 'Text'],
                  ['muted', 'Muted'],
                  ['accent', 'Accent'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="space-y-1 block">
                  <span className="text-xs" style={{ color: 'var(--shell-muted)' }}>
                    {label}
                  </span>
                  <div
                    className="flex items-center gap-2 px-2 py-1 rounded-lg border"
                    style={{ borderColor: 'var(--shell-border)', background: 'var(--shell-bg)' }}
                  >
                    <input
                      type="color"
                      value={tokens[key]}
                      onChange={(e) => updateToken(key, e.target.value)}
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={tokens[key]}
                      onChange={(e) => updateToken(key, e.target.value)}
                      className="w-full text-xs font-mono bg-transparent outline-none"
                    />
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section className="card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold" style={{ color: 'var(--shell-muted)' }}>
                Import / Export
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setImportOpen((v) => !v)}
                  className="px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer"
                  style={{ borderColor: 'var(--shell-border)' }}
                >
                  {importOpen ? 'Close' : 'Import'}
                </button>
                <button
                  type="button"
                  onClick={() => copyText('css', cssVars)}
                  className="px-2.5 py-1 rounded-md border text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  style={{ borderColor: 'var(--shell-border)' }}
                >
                  {copied === 'css' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  CSS
                </button>
                <button
                  type="button"
                  onClick={() => copyText('md', designMd)}
                  className="px-2.5 py-1 rounded-md border text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  style={{ borderColor: 'var(--shell-border)' }}
                >
                  {copied === 'md' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  MD
                </button>
                <button
                  type="button"
                  onClick={downloadDesignMd}
                  className="px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    background: 'var(--shell-accent)',
                    color: 'var(--shell-accent-fg)',
                  }}
                >
                  <Download className="w-3 h-3" />
                  DESIGN.md
                </button>
              </div>
            </div>
            {importOpen && (
              <div className="space-y-2">
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={4}
                  placeholder="Paste DESIGN.md or :root { --bg: ...; } CSS here..."
                  className="w-full p-2.5 rounded-lg border text-xs font-mono outline-none"
                  style={{
                    background: 'var(--shell-bg)',
                    borderColor: 'var(--shell-border)',
                    color: 'var(--shell-text)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!importText.trim()) return;
                    setTokens((cur) => parseImportedTokens(importText, cur));
                    setImportOpen(false);
                  }}
                  className="w-full py-1.5 rounded-md text-xs font-medium cursor-pointer"
                  style={{
                    background: 'var(--shell-accent)',
                    color: 'var(--shell-accent-fg)',
                  }}
                >
                  Apply Imported Tokens
                </button>
              </div>
            )}
            <pre
              className="text-xs font-mono p-3 rounded-lg border overflow-x-auto"
              style={{
                background: 'var(--shell-bg)',
                borderColor: 'var(--shell-border)',
                color: 'var(--shell-text)',
              }}
            >
              {cssVars}
            </pre>
          </section>
        </aside>

        {/* Live Preview */}
        <section
          className="lg:col-span-8 rounded-xl border p-6 space-y-6 transition-colors"
          style={{
            background: tokens.bg,
            borderColor: tokens.border,
            color: tokens.text,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold">{tokens.name} Preview</h2>
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-mono border"
                  style={{
                    borderColor: tokens.border,
                    background: tokens.surface,
                    color: tokens.text,
                  }}
                >
                  {textContrast.toFixed(1)}:1 · {contrastGrade}
                </span>
              </div>
              <p className="text-sm" style={{ color: tokens.muted }}>
                Live component hierarchy using your active palette tokens.
              </p>
            </div>
            <button
              type="button"
              className="px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer"
              style={{ background: tokens.accent }}
            >
              Save Changes
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Active Users', value: '1,284' },
              { label: 'Avg. Response', value: '42 ms' },
              { label: 'Uptime', value: '99.98%' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-xl border"
                style={{ background: tokens.surface, borderColor: tokens.border }}
              >
                <div className="text-xs" style={{ color: tokens.muted }}>
                  {stat.label}
                </div>
                <div className="text-2xl font-semibold mt-1">{stat.value}</div>
              </div>
            ))}
          </div>

          <div
            className="p-5 rounded-xl border space-y-4"
            style={{ background: tokens.surface, borderColor: tokens.border }}
          >
            <h3 className="text-sm font-semibold">Contact Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 block">
                <span className="text-xs" style={{ color: tokens.muted }}>
                  Full Name
                </span>
                <input
                  type="text"
                  defaultValue="Jane Doe"
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                  style={{
                    background: tokens.bg,
                    borderColor: tokens.border,
                    color: tokens.text,
                  }}
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs" style={{ color: tokens.muted }}>
                  Phone
                </span>
                <input
                  type="tel"
                  inputMode="tel"
                  defaultValue="+1 (555) 014-8920"
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                  style={{
                    background: tokens.bg,
                    borderColor: tokens.border,
                    color: tokens.text,
                  }}
                />
              </label>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-4 text-xs flex flex-wrap items-center justify-between gap-3 border-t" style={{ borderColor: 'var(--shell-border)', color: 'var(--shell-muted)' }}>
        <span>TokenBook · 100% Offline</span>
        <div className="flex items-center gap-4">
          <div className="relative">
            {smokeOpen && (
              <div
                role="dialog"
                aria-label="Buy me a smoke UPI QR"
                className="absolute bottom-8 left-0 sm:left-auto sm:right-0 w-56 p-3 rounded-xl border shadow-xl z-40 space-y-2"
                style={{
                  background: 'var(--shell-surface)',
                  borderColor: 'var(--shell-border)',
                  color: 'var(--shell-text)',
                }}
              >
                <div className="flex items-center justify-between">
                  <strong className="text-xs font-semibold">Scan &amp; Pay</strong>
                  <button
                    type="button"
                    onClick={() => setSmokeOpen(false)}
                    aria-label="Close QR popup"
                    className="p-1 rounded hover:opacity-80 cursor-pointer"
                    style={{ color: 'var(--shell-muted)' }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSmokeOpen(false);
                    setLightboxOpen(true);
                  }}
                  aria-label="Open full-screen QR"
                  className="w-full p-2 rounded-lg bg-black cursor-zoom-in block"
                >
                  <img
                    src="/assets/smoke-qr.png"
                    alt="Abhishek Roy UPI QR Code"
                    className="w-full h-auto rounded"
                  />
                </button>
                <p className="text-[11px] text-center" style={{ color: 'var(--shell-muted)' }}>
                  Click QR for full screen · Any UPI app
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSmokeOpen((v) => !v)}
              aria-expanded={smokeOpen}
              className="hover:underline cursor-pointer"
              style={{ color: 'var(--shell-text)' }}
            >
              🚬 Buy me a smoke
            </button>
          </div>
          <a
            href="https://buymeachai.in/roy_a13"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
            style={{ color: 'var(--shell-text)' }}
          >
            ☕ Buy me a chai
          </a>
          <a
            href="https://www.buymeacoffee.com/roy_a13"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
            style={{ color: 'var(--shell-text)' }}
          >
            🍺 Buy me a coffee
          </a>
        </div>
      </footer>

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen QR Preview"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl border p-4 max-w-sm w-full space-y-3"
            style={{
              background: 'var(--shell-surface)',
              borderColor: 'var(--shell-border)',
              color: 'var(--shell-text)',
            }}
          >
            <div className="flex items-center justify-between text-xs font-medium">
              <span>🚬 Buy me a smoke · Scan with any UPI app</span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="px-2.5 py-1 rounded-md border text-xs cursor-pointer"
                style={{ borderColor: 'var(--shell-border)' }}
              >
                Close
              </button>
            </div>
            <img
              src="/assets/smoke-qr.png"
              alt="Abhishek Roy UPI QR Code"
              className="w-full h-auto rounded-lg bg-black p-2"
            />
          </div>
        </div>
      )}
    </div>
  );
}
