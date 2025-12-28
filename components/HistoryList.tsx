
import React from 'react';
import { HistoryEntry } from '../types';
import { Shield, ChevronRight, Calendar, Clock } from 'lucide-react';

interface HistoryListProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onSelect }) => {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'DANGEROUS': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'SUSPICIOUS': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'SAFE': return 'text-green-500 bg-green-500/10 border-green-500/20';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
    }
  };

  if (history.length === 0) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No History Yet</h3>
        <p className="text-slate-500 dark:text-slate-400">Past analysis reports will appear here automatically.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in space-y-4">
       <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
        <Clock className="w-6 h-6 mr-3 text-cyan-600 dark:text-cyber-accent" />
        Analysis History
      </h2>
      
      <div className="grid gap-4">
        {history.map((entry) => (
          <button
            key={entry.id}
            onClick={() => onSelect(entry)}
            className="w-full text-left bg-white dark:bg-cyber-light p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500 dark:hover:border-cyber-accent transition-all group shadow-sm hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg border ${getRiskColor(entry.data.report.riskLevel)}`}>
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getRiskColor(entry.data.report.riskLevel)}`}>
                      {entry.data.report.riskLevel}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-mono line-clamp-1">
                    {entry.textSnippet}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-cyan-500 dark:group-hover:text-cyber-accent transition-colors" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
