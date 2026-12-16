import React from 'react';
import {
  Search,
  RotateCcw,
  LayoutGrid,
  List,
  Download
} from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  ALL_CATEGORIES
} from '../utils/categories';
import { formatMonthLabel } from '../utils/analytics';

export const FilterBar = ({
  searchQuery,
  typeFilter,
  categoryFilter,
  monthFilter,
  sortBy,
  viewMode,
  availableMonths,
  onSearchChange,
  onTypeChange,
  onCategoryChange,
  onMonthChange,
  onSortChange,
  onViewModeChange,
  onClearFilters,
  onExportFiltered,
  filteredCount
}) => {
  const categoriesForDropdown =
    typeFilter === 'expense'
      ? EXPENSE_CATEGORIES
      : typeFilter === 'income'
        ? INCOME_CATEGORIES
        : ALL_CATEGORIES;

  const hasActiveFilters =
    Boolean(searchQuery) ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    monthFilter !== 'all';

  return (
    <div className="filter-bar-stack">
      <div className="filter-bar">
        {/* Search Input */}
        <div className="filter-search-box">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search by title, category, notes, or payment method..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search transactions"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-x"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>

        {/* Dropdown Controls */}
        <div className="filter-controls">
          <div className="select-wrapper">
            <select
              aria-label="Filter by type"
              value={typeFilter}
              onChange={(e) => onTypeChange(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="expense">Expenses Only</option>
              <option value="income">Income Only</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categoriesForDropdown.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Filter by month"
              value={monthFilter}
              onChange={(e) => onMonthChange(e.target.value)}
            >
              <option value="all">All Months</option>
              {availableMonths.map((mk) => (
                <option key={mk} value={mk}>
                  {formatMonthLabel(mk)}
                </option>
              ))}
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Sort transactions"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
              <option value="title-asc">Title (A–Z)</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="view-toggle-btns" role="group" aria-label="Layout view">
            <button
              type="button"
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => onViewModeChange('list')}
              title="List view"
              aria-label="List view"
            >
              <List size={16} />
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => onViewModeChange('card')}
              title="Card grid view"
              aria-label="Card grid view"
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Category Quick Filter Pills + Filtered Export Action */}
      <div className="quick-category-strip">
        <div className="quick-pills-scroll">
          <button
            type="button"
            className={`filter-pill-chip ${categoryFilter === 'all' ? 'active' : ''}`}
            onClick={() => onCategoryChange('all')}
          >
            All Categories
          </button>
          {EXPENSE_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`filter-pill-chip ${categoryFilter === cat.name ? 'active' : ''}`}
              style={
                categoryFilter === cat.name
                  ? {
                      borderColor: cat.color,
                      background: `rgba(${cat.rgb}, 0.2)`,
                      color: '#ffffff'
                    }
                  : undefined
              }
              onClick={() =>
                onCategoryChange(categoryFilter === cat.name ? 'all' : cat.name)
              }
            >
              <span
                className="filter-pill-dot"
                style={{ backgroundColor: cat.color }}
              />
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        <div className="filter-strip-right">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="btn btn-secondary btn-sm"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExportFiltered}
            className="btn btn-secondary btn-sm"
            disabled={filteredCount === 0}
            title="Export currently filtered transactions to CSV"
          >
            <Download size={13} />
            <span>Export CSV ({filteredCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
