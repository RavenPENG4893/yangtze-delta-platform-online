import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AppHeader from '@/components/common/AppHeader';
import ThemeSwitcher from '@/components/common/ThemeSwitcher';
import AIAssistant from '@/components/common/AIAssistant';
import { platformModules } from '@/data/modules';
import { useTheme } from '@/hooks/useTheme';

export default function MainLayout() {
  const location = useLocation();
  const { currentTheme } = useTheme();

  // 根据当前路由确定激活的一级模块，进而获取其子模块
  const activeModule = platformModules.find((m) => location.pathname.startsWith(m.path)) || platformModules[0];
  const [activeSubModule, setActiveSubModule] = useState(activeModule?.children?.[0]?.id || '');

  useEffect(() => {
    document.title = `${activeModule?.name || '长三角智慧监管平台'} - 长三角智慧监管平台`;
  }, [activeModule]);

  return (
    <div className="flex flex-col h-screen bg-gray-100" data-theme={currentTheme}>
      <AppHeader
        activeSubModule={activeSubModule}
        onSubModuleChange={setActiveSubModule}
      />

      {/* 主体内容 - 由路由子组件填充 */}
      <div className="flex-1 overflow-hidden">
        <Outlet context={{ activeSubModule, setActiveSubModule }} />
      </div>

      <ThemeSwitcher />
      <AIAssistant />
    </div>
  );
}
