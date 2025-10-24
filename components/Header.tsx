
import React from 'react';
import { WrenchScrewdriverIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="bg-surface-card shadow-md">
      <div className="container mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <WrenchScrewdriverIcon className="h-8 w-8 text-brand-secondary" />
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Equipment Management Dashboard
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
