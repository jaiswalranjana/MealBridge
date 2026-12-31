import { Search, RotateCcw } from "lucide-react";

const FOOD_CATEGORIES = [
  "All",
  "Cooked Food",
  "Raw Food",
  "Packaged Food",
  "Bakery Items",
  "Fruits & Vegetables"
];

function SearchFilterBar({
  filters,
  statusOptions,
  onChange,
  onReset
}) {
  const updateField = (key, value) => {
    onChange({
      ...filters,
      [key]: value
    });
  };

  return (
    <div className="filter-bar">
      <div className="filter-search">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search food name..."
          value={filters.search}
          onChange={(e) => updateField("search", e.target.value)}
        />
      </div>

      <input
        type="text"
        className="filter-input"
        placeholder="Filter by location..."
        value={filters.location}
        onChange={(e) => updateField("location", e.target.value)}
      />

      <select
        className="filter-select"
        aria-label="Food category"
        value={filters.foodType}
        onChange={(e) => updateField("foodType", e.target.value)}
      >
        {FOOD_CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat === "All" ? "All Categories" : cat}
          </option>
        ))}
      </select>

      <select
        className="filter-select"
        aria-label="Status filter"
        value={filters.status}
        onChange={(e) => updateField("status", e.target.value)}
      >
        {statusOptions.map((st) => (
          <option key={st} value={st}>
            {st === "All" ? "All Statuses" : st}
          </option>
        ))}
      </select>

      <select
        className="filter-select"
        aria-label="Sort order"
        value={filters.sort}
        onChange={(e) => updateField("sort", e.target.value)}
      >
        <option value="expiry">Nearest Expiry</option>
        <option value="newest">Newest First</option>
        <option value="quantity">Highest Quantity</option>
      </select>

      <button type="button" className="filter-reset-btn" onClick={onReset}>
        <RotateCcw size={14} /> Reset
      </button>
    </div>
  );
}

export default SearchFilterBar;
