import { useNavigate, useLocation } from 'react-router-dom';
import { platformModules } from '@/data/modules';
import { ModuleIcons } from '@/components/common/Icons';
import { useAuth } from '@/hooks/useAuth';

export default function AppHeader({ activeSubModule, onSubModuleChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // 根据当前路由确定激活的一级模块
  const activeModule = platformModules.find(
    (m) => location.pathname.startsWith(m.path)
  ) || platformModules[0];

  const handleModuleChange = (module) => {
    navigate(module.path);
    // 切换一级模块时，自动切换到该模块的第一个二级模块
    if (module.children.length > 0 && onSubModuleChange) {
      onSubModuleChange(module.children[0].id);
    }
  };

  return (
    <>
      {/* 第一行：标题 + 一级导航 + admin */}
      <header className="flex-shrink-0 text-white" style={{ background: 'var(--theme-header-bg)' }}>
        <div className="px-4 h-12 flex items-center justify-between">
          <h1
            className="text-2xl font-bold tracking-wide whitespace-nowrap"
            style={{ fontFamily: 'Alibaba PuHuiTi, sans-serif', fontStyle: 'italic', fontWeight: 700 }}
          >
            长三角重型柴油车智慧监管与绿色转型决策平台
          </h1>

          <nav className="hidden md:flex items-center gap-2 flex-1 justify-center h-full">
            {platformModules.map((module) => {
              const IconComponent = ModuleIcons[module.id];
              const isActive = activeModule?.id === module.id;
              return (
                <button
                  key={module.id}
                  onClick={() => handleModuleChange(module)}
                  className={`flex items-center gap-2 px-4 font-semibold transition-all ${
                    isActive ? 'bg-white/25' : 'hover:bg-white/15'
                  }`}
                  style={{ borderRadius: 0, height: '100%', fontSize: '20px' }}
                >
                  {IconComponent && <IconComponent />}
                  <span>{module.name}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <span className="text-base opacity-80">{user?.username || 'admin'}</span>
            <span className="text-xs opacity-50">{user?.role}</span>
            <button onClick={handleLogout} className="text-base opacity-80 hover:opacity-100 transition-opacity">退出</button>
          </div>
        </div>
      </header>

      {/* 第二行：二级导航 */}
      <div
        className="flex-shrink-0 overflow-x-auto text-white h-8"
        style={{
          background: 'var(--theme-nav1-bg)',
          fontFamily: 'Noto Serif SC, SimSun, serif',
        }}
      >
        <div className="flex items-center h-full">
          {/* 左侧占位 - 与标题宽度对齐 */}
          <div
            className="whitespace-nowrap text-2xl font-bold tracking-wide opacity-0 px-4 pointer-events-none"
            style={{ fontFamily: 'Alibaba PuHuiTi, sans-serif' }}
          >
            长三角重型柴油车智慧监管与绿色转型决策平台
          </div>

          {/* 二级导航居中 */}
          <div className="flex-1 flex justify-center h-full" style={{ marginLeft: '-637px' }}>
            <div className="flex items-center h-full">
              {activeModule?.children.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => onSubModuleChange?.(sub.id)}
                  className={`px-5 text-base font-medium transition-colors flex-shrink-0 h-full ${
                    activeSubModule === sub.id
                      ? 'bg-white text-gray-700'
                      : 'hover:bg-white/15'
                  }`}
                  style={{ borderRadius: 0 }}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>

          {/* 右侧占位 */}
          <div className="flex items-center gap-4 opacity-0 px-4 pointer-events-none">
            <span className="text-base">{user?.username || 'admin'}</span>
            <span className="text-xs">{user?.role}</span>
            <button className="text-base">退出</button>
          </div>
        </div>
      </div>
    </>
  );
}
