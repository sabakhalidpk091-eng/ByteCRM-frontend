import React from 'react';
import { Button } from './Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  itemName?: string; // e.g., "leads", "contacts", "opportunities"
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  isLoading = false,
  itemName = 'items',
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first, last, and pages around current
      pages.push(1);

      if (currentPage > 3) {
        pages.push('...');
      }

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="bg-white border border-stone-200 rounded-card p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Info */}
        <div className="text-sm text-stone-600">
          Showing{' '}
          <span className="font-semibold text-stone-900">
            {startItem}-{endItem}
          </span>{' '}
          of <span className="font-semibold text-stone-900">{totalItems}</span> {itemName}
        </div>

        {/* Page Numbers */}
        <div className="flex items-center gap-2">
          {/* Previous Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={handlePrevious}
            disabled={currentPage === 1 || isLoading}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>

          {/* Page Numbers */}
          <div className="hidden sm:flex items-center gap-1">
            {getPageNumbers().map((page, index) => {
              if (page === '...') {
                return (
                  <span
                    key={`ellipsis-${index}`}
                    className="px-3 py-1 text-stone-400 text-sm"
                  >
                    ...
                  </span>
                );
              }

              const pageNum = page as number;
              const isActive = pageNum === currentPage;

              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  disabled={isLoading}
                  className={`
                    px-3 py-1 text-sm font-medium rounded-btn transition-colors
                    ${
                      isActive
                        ? 'bg-orange-600 text-white'
                        : 'bg-stone-50 text-stone-700 hover:bg-stone-100'
                    }
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          {/* Mobile: Current Page Indicator */}
          <div className="sm:hidden text-sm text-stone-600 font-medium">
            Page {currentPage} of {totalPages}
          </div>

          {/* Next Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleNext}
            disabled={currentPage >= totalPages || isLoading}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};
