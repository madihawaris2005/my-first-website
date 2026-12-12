import React from 'react';

interface HeaderProps {
  savedCount: number;
  onUploadClick: () => void;
  onSelectSavedFilter: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  savedCount,
  onUploadClick,
  onSelectSavedFilter,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F8F7]/95 backdrop-blur-md border-b border-[#E2E6E3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#scanner"
          className="font-display text-2xl font-semibold tracking-tight text-[#141816] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A] rounded"
        >
          Crisper
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525D57]"
        >
          <a
            href="#scanner"
            className="hover:text-[#141816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Scan Fridge
          </a>
          <a
            href="#pantry"
            className="hover:text-[#141816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Pantry
          </a>
          <a
            href="#recipes"
            className="hover:text-[#141816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Recipes
          </a>
          <button
            type="button"
            onClick={onSelectSavedFilter}
            className="hover:text-[#141816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Saved ({savedCount})
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onUploadClick}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-[#1B6B4A] hover:bg-[#145339] active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B6B4A]"
          >
            Scan Photo
          </button>
        </div>
      </div>
    </header>
  );
};
