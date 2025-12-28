import React, { useState } from 'react';
import { Send, ShieldAlert, MessageSquare } from 'lucide-react';

interface InputSectionProps {
  onAnalyze: (text: string) => void;
  isAnalyzing: boolean;
  loadingMessage?: string;
}

export const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isAnalyzing, loadingMessage }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isAnalyzing) {
      onAnalyze(text);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white dark:bg-cyber-light rounded-3xl shadow-xl dark:shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 transition-colors duration-300">
        {/* Mock Phone Header */}
        <div className="bg-slate-100 dark:bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
          <div className="flex items-center space-x-2">
             <div className="w-3 h-3 rounded-full bg-red-400 dark:bg-red-500"></div>
             <div className="w-3 h-3 rounded-full bg-yellow-400 dark:bg-yellow-500"></div>
             <div className="w-3 h-3 rounded-full bg-green-400 dark:bg-green-500"></div>
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-xs font-mono tracking-widest">INC. MESSAGE SCANNER</div>
        </div>

        <div className="p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="bg-cyan-50 dark:bg-slate-800 p-4 rounded-full mb-4 ring-2 ring-cyan-500/20 dark:ring-cyber-accent dark:ring-opacity-50">
              <MessageSquare className="w-8 h-8 text-cyan-600 dark:text-cyber-accent" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Message Analysis</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Paste the suspicious SMS content below. Our AI will analyze psychological triggers and verify claims.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ex: URGENT! Your package delivery failed. Click http://bit.ly/fake to reschedule immediately..."
                className="w-full h-40 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-cyber-text p-4 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-cyan-500 dark:focus:border-cyber-accent focus:ring-1 focus:ring-cyan-500 dark:focus:ring-cyber-accent outline-none resize-none font-mono text-sm transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                disabled={isAnalyzing}
              />
              <div className="absolute bottom-4 right-4 text-xs text-slate-400 dark:text-slate-500">
                {text.length} chars
              </div>
            </div>

            <button
              type="submit"
              disabled={!text.trim() || isAnalyzing}
              className={`w-full py-4 rounded-xl flex items-center justify-center space-x-2 font-bold transition-all duration-300 ${
                !text.trim() || isAnalyzing
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg hover:shadow-cyan-500/20'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="uppercase tracking-wide animate-pulse">{loadingMessage || "ANALYZING THREAT..."}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-5 h-5" />
                  <span>SCAN FOR SMISHING</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};