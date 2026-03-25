import { useState } from 'react';

/**
 * 通用侧边栏组件
 * @param {Array} menuItems - 菜单数据，格式: [{id, name, icon?, children: [{id, name}]}]
 * @param {Function} getIcon - 根据菜单id返回图标组件
 * @param {string} activeMenu - 当前激活的菜单项id（子级）
 * @param {Function} onMenuSelect - 点击菜单项回调 (parentId, childId)
 * @param {boolean} collapsible - 是否支持折叠
 */
export default function Sidebar({ menuItems, getIcon, activeMenu, onMenuSelect, collapsible = false }) {
  const [expandedMenus, setExpandedMenus] = useState([menuItems[0]?.id]);
  const [collapsed, setCollapsed] = useState(false);

  const toggleMenu = (menuId) => {
    setExpandedMenus((prev) =>
      prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId]
    );
  };

  const handleSelect = (parentId, childId) => {
    // 展开父级菜单
    if (!expandedMenus.includes(parentId)) {
      setExpandedMenus((prev) => [...prev, parentId]);
    }
    onMenuSelect(parentId, childId);
  };

  return (
    <aside
      className={`${collapsed ? 'w-12' : 'w-48'} flex flex-col transition-all duration-300 flex-shrink-0 border-r`}
      style={{
        background: 'var(--theme-sidebar-bg)',
        color: 'var(--theme-sidebar-text)',
        fontFamily: 'Noto Serif SC, SimSun, serif',
      }}
    >
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-1">
        {menuItems.map((menu) => {
          const IconComponent = getIcon?.(menu.id) || getIcon?.(menu.icon);
          const isSingleChild = menu.children?.length === 1 && menu.children[0].name === menu.name;
          const isMenuActive = isSingleChild && activeMenu === menu.children[0].id;
          const isExpanded = expandedMenus.includes(menu.id);

          return (
            <div key={menu.id} className="sidebar-main-category">
              <button
                onClick={() => {
                  if (isSingleChild) {
                    handleSelect(menu.id, menu.children[0].id);
                  } else if (menu.children?.length === 0) {
                    onMenuSelect(menu.id, null);
                  } else {
                    toggleMenu(menu.id);
                    // 展开时如果还没选中子级，自动选中第一个
                    if (!isExpanded && menu.children?.length > 0) {
                      handleSelect(menu.id, menu.children[0].id);
                    }
                  }
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-left hover:bg-black/5 transition-colors rounded ${
                  isMenuActive ? 'text-white font-bold' : ''
                }`}
                style={{
                  width: '100%',
                  background: isMenuActive ? 'var(--theme-sidebar-active)' : 'transparent',
                }}
              >
                {!collapsed && IconComponent && <IconComponent />}
                {!collapsed && <span className="flex-1 text-sm font-medium">{menu.name}</span>}
                {!collapsed && !isSingleChild && menu.children?.length > 0 && (
                  <svg
                    className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                )}
              </button>

              {!collapsed && !isSingleChild && isExpanded && menu.children?.length > 0 && (
                <div className="animate-slideDown ml-2">
                  {menu.children.map((child) => (
                    <button
                      key={child.id}
                      onClick={() => handleSelect(menu.id, child.id)}
                      className={`w-full flex items-center gap-2 pl-6 pr-2 py-1 text-left text-sm transition-colors rounded ${
                        activeMenu === child.id ? 'text-white font-bold' : 'hover:bg-black/5'
                      }`}
                      style={{
                        width: '100%',
                        background: activeMenu === child.id ? 'var(--theme-sidebar-active)' : 'transparent',
                      }}
                    >
                      {child.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
