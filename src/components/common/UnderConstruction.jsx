export default function UnderConstruction({ moduleName }) {
  return (
    <div className="flex-1 p-8 flex items-center justify-center h-full">
      <div className="text-center">
        <div
          className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
          style={{ background: 'var(--theme-primary-light)' }}
        >
          <svg
            className="w-10 h-10"
            style={{ color: 'var(--theme-primary)' }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-700 mb-2">
          {moduleName ? `「${moduleName}」模块正在建设中` : '该模块正在建设中'}
        </h3>
        <p className="text-gray-500 text-sm">请从顶部导航选择其他功能</p>
      </div>
    </div>
  );
}
