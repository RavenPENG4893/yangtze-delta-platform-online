import { regionData } from '@/data/regions';

export default function RegionFilter({ filters, onFilterChange }) {
  const availableProvinces = regionData.provinces[filters.region] || [];
  const availableCities = regionData.cities[filters.province] || [];
  const availableDistricts = regionData.districts[filters.city] || [];

  const handleChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    // 联动重置：改了上级要清空下级
    if (key === 'region') {
      newFilters.province = '';
      newFilters.city = '';
      newFilters.district = '';
    } else if (key === 'province') {
      newFilters.city = '';
      newFilters.district = '';
    } else if (key === 'city') {
      newFilters.district = '';
    }
    onFilterChange(newFilters);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm font-medium text-black">登记属地：</span>
      <select
        value={filters.region}
        onChange={(e) => handleChange('region', e.target.value)}
        className="filter-select"
      >
        {regionData.regions.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      <select
        value={filters.province}
        onChange={(e) => handleChange('province', e.target.value)}
        className="filter-select"
      >
        <option value="">省份</option>
        {availableProvinces.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>
      <select
        value={filters.city}
        onChange={(e) => handleChange('city', e.target.value)}
        className="filter-select"
      >
        <option value="">地市</option>
        {availableCities.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <select
        value={filters.district}
        onChange={(e) => handleChange('district', e.target.value)}
        className="filter-select"
      >
        <option value="">区县</option>
        {availableDistricts.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
    </div>
  );
}
