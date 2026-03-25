/**
 * 交通源类型标签 - 在筛选栏中显示当前选中的交通源
 */
export default function SourceTypeBadge({ activeSubModule }) {
  const labels = {
    'motor-vehicle': '机动车',
    'non-road': '非道路移动机械',
    'ship': '船舶',
    'aircraft': '飞机',
    'railway': '铁路机车',
    'oil': '油品',
    'energy-facility': '补能设施',
    'gas-station': '加油站',
    'comprehensive': '综合板块',
  };
  const name = labels[activeSubModule] || labels['motor-vehicle'];

  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border"
      style={{
        background: 'var(--theme-primary-light)',
        color: 'var(--theme-primary)',
        borderColor: 'var(--theme-primary)',
      }}
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
      </svg>
      {name}
    </span>
  );
}
