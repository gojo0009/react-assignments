import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { RESULTS_PER_PAGE } from '../api/omdbApi';

const buildPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p++) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('ellipsis-right');

  pages.push(totalPages);
  return pages;
};

export const Pagination = ({
  currentPage,
  totalPages,
  totalResults,
  onPageChange,
  disabled = false
}) => {
  const [jumpInput, setJumpInput] = useState('');

  if (totalPages <= 1) return null;

  const pageNumbers = buildPageNumbers(currentPage, totalPages);
  const startIdx = (currentPage - 1) * RESULTS_PER_PAGE + 1;
  const endIdx = Math.min(totalResults, currentPage * RESULTS_PER_PAGE);

  const handleJump = (e) => {
    e.preventDefault();
    const target = Number(jumpInput);
    if (Number.isInteger(target) && target >= 1 && target <= totalPages) {
      onPageChange(target);
      setJumpInput('');
    }
  };

  return (
    <nav className="pagination-bar" aria-label="Movie search pagination">
      <div className="pagination-meta">
        Showing <strong>{startIdx}–{endIdx}</strong> of{' '}
        <strong>{totalResults.toLocaleString()}</strong> results &bull; Page{' '}
        <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(1)}
          disabled={disabled || currentPage <= 1}
          title="First page"
          aria-label="First page"
        >
          <ChevronsLeft size={15} />
        </button>

        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || currentPage <= 1}
          title="Previous page"
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
          <span className="page-btn-text">Prev</span>
        </button>

        <div className="page-numbers-group">
          {pageNumbers.map((item) =>
            typeof item === 'string' ? (
              <span key={item} className="page-ellipsis" aria-hidden="true">
                &hellip;
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`page-btn num ${item === currentPage ? 'active' : ''}`}
                onClick={() => onPageChange(item)}
                disabled={disabled || item === currentPage}
                aria-current={item === currentPage ? 'page' : undefined}
              >
                {item}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || currentPage >= totalPages}
          title="Next page"
          aria-label="Next page"
        >
          <span className="page-btn-text">Next</span>
          <ChevronRight size={15} />
        </button>

        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(totalPages)}
          disabled={disabled || currentPage >= totalPages}
          title="Last page"
          aria-label="Last page"
        >
          <ChevronsRight size={15} />
        </button>

        {totalPages > 5 && (
          <form onSubmit={handleJump} className="page-jump-form">
            <input
              type="number"
              min="1"
              max={totalPages}
              placeholder="Go..."
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              aria-label="Jump to page number"
            />
            <button type="submit" className="page-btn" disabled={!jumpInput}>
              Go
            </button>
          </form>
        )}
      </div>
    </nav>
  );
};
