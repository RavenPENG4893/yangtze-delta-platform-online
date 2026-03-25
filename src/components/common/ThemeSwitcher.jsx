import { useTheme } from '@/hooks/useTheme';

export default function ThemeSwitcher() {
  const { currentTheme, setCurrentTheme, themes } = useTheme();

  return (
    <div className="theme-switcher">
      <div className="theme-switcher-trigger">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      </div>
      <div className="text-sm font-bold text-gray-700 mb-3">主题配色</div>
      <div className="space-y-2">
        {themes.map((theme) => (
          <button
            key={theme.id}
            onClick={() => setCurrentTheme(theme.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
              currentTheme === theme.id
                ? 'ring-2 ring-offset-1 ring-gray-400 bg-gray-50'
                : 'hover:bg-gray-50'
            }`}
          >
            <span
              className="w-8 h-5 rounded flex-shrink-0"
              style={{ background: theme.gradient }}
            />
            <div className="flex-1 text-left">
              <span className="text-sm text-gray-700 block">{theme.name}</span>
              <span className="text-xs text-gray-400">{theme.type}</span>
            </div>
            {currentTheme === theme.id && (
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
