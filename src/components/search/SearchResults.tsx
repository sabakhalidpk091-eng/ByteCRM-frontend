import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Briefcase, TrendingUp, DollarSign, FileText } from 'lucide-react';
import { useSearchStore } from '../../stores/searchStore';

export const SearchResults: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const navigate = useNavigate();
  const { results, isSearching, query } = useSearchStore();

  const getIcon = (type: string) => {
    switch (type) {
      case 'contact':
        return <User className="w-4 h-4" />;
      case 'lead':
        return <TrendingUp className="w-4 h-4" />;
      case 'account':
        return <Briefcase className="w-4 h-4" />;
      case 'opportunity':
        return <DollarSign className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'contact':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'lead':
        return 'bg-green-50 text-green-600 border-green-100';
      case 'account':
        return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'opportunity':
        return 'bg-orange-50 text-orange-600 border-orange-100';
      default:
        return 'bg-stone-50 text-stone-600 border-stone-100';
    }
  };

  const handleResultClick = (url: string, type: string, title: string) => {
    console.log('🔍 Search result clicked:', { url, type, title });
    console.log('🔍 Navigating to:', url);
    
    try {
      navigate(url);
      onClose();
    } catch (error) {
      console.error('❌ Navigation failed:', error);
      alert(`Navigation to ${url} failed. Please try again.`);
    }
  };

  if (!query) return null;

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-stone-200 rounded-card shadow-xl z-50 max-h-96 overflow-y-auto">
      {isSearching ? (
        <div className="p-8 text-center">
          <div className="animate-spin w-6 h-6 border-2 border-orange-600 border-t-transparent rounded-full mx-auto mb-2"></div>
          <p className="text-xs text-stone-500">Searching...</p>
        </div>
      ) : results.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-semibold text-stone-700">No results found</p>
          <p className="text-xs text-stone-500 mt-1">Try searching for contacts, leads, accounts, or opportunities</p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {results.map((result) => (
            <button
              key={`${result.type}-${result.id}`}
              onClick={() => handleResultClick(result.url, result.type, result.title)}
              className="w-full p-3 flex items-center gap-3 hover:bg-stone-50 transition-colors text-left cursor-pointer"
            >
              <div className={`p-2 rounded-lg border ${getColor(result.type)}`}>
                {getIcon(result.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-stone-900 truncate">{result.title}</p>
                <p className="text-xs text-stone-500 truncate">{result.subtitle}</p>
              </div>
              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${getColor(result.type)}`}>
                {result.type}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
