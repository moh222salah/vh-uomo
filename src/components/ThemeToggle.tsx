'use client';

export default function ThemeToggle({ label, text = false }: { label: string; text?: boolean }) {
  const toggle = () => {
    const root = document.documentElement;
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = theme;
    document.cookie = `vh_theme=${theme}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <button type="button" className={`${text ? 'menu-theme lang-switch' : 'header-icon'} theme-toggle`} onClick={toggle} aria-label={label} title={label}>
      <svg className="theme-sun" aria-hidden viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
      </svg>
      <svg className="theme-moon" aria-hidden viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      {text && <span>{label}</span>}
    </button>
  );
}
