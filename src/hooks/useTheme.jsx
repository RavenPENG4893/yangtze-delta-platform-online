import { createContext, useContext, useState, useEffect } from 'react';

// 8套主题配置
export const themes = [
  { id: 'ocean-blue', name: '海洋蓝', gradient: 'linear-gradient(135deg, #0077B6, #023E8A)', type: '专业' },
  { id: 'tech-blue', name: '科技蓝', gradient: 'linear-gradient(135deg, #2563EB, #1E40AF)', type: '专业' },
  { id: 'cool-blues', name: '清凉蓝调', gradient: 'linear-gradient(135deg, #2193b0, #6dd5ed)', type: '清新' },
  { id: 'emerald-water', name: '翡翠碧水', gradient: 'linear-gradient(135deg, #348F50, #56B4D3)', type: '自然' },
  { id: 'deep-space', name: '深空蓝黑', gradient: 'linear-gradient(135deg, #000428, #004e92)', type: '沉稳' },
  { id: 'moonlit', name: '月夜星尘', gradient: 'linear-gradient(135deg, #0F2027, #2C5364)', type: '沉稳' },
  { id: 'aurora', name: '极光绿', gradient: 'linear-gradient(135deg, #11998e, #38ef7d)', type: '清新' },
  { id: 'slate-indigo', name: '靛蓝灰', gradient: 'linear-gradient(135deg, #4F46E5, #312E81)', type: '专业' },
];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('platform-theme') || 'ocean-blue';
  });

  useEffect(() => {
    document.body.setAttribute('data-theme', currentTheme);
    localStorage.setItem('platform-theme', currentTheme);
  }, [currentTheme]);

  const value = {
    currentTheme,
    setCurrentTheme,
    themes,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
