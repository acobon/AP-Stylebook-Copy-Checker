
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-slate-800/50 shadow-sm">
      <div className="container mx-auto px-4 md:px-8 py-4">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
          AP Stylebook Copy Checker
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Your AI-powered editor for AP Stylebook 57th Edition compliance.
        </p>
      </div>
    </header>
  );
};

export default Header;
