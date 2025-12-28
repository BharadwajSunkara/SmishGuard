
import React, { useState, useEffect } from 'react';
import { InputSection } from './components/InputSection';
import { AnalysisReport } from './components/AnalysisReport';
import { AuthModal } from './components/AuthModal';
import { HistoryList } from './components/HistoryList';
import { analyzeSmishing } from './services/geminiService';
import { authService } from './services/authService';
import { AnalysisState, AnalysisResponse, User, HistoryEntry } from './types';
import { Lock, Smartphone, Download, ShieldCheck, Sun, Moon, User as UserIcon, LogOut, LayoutDashboard, Home } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisState>(AnalysisState.IDLE);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [analyzedText, setAnalyzedText] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>("Initializing...");
  
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [view, setView] = useState<'HOME' | 'DASHBOARD'>('HOME');
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    // Check for existing session
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  useEffect(() => {
    // Update theme
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Load history when entering dashboard
  useEffect(() => {
    if (user && view === 'DASHBOARD') {
      const data = authService.getHistory(user.username);
      setHistory(data);
    }
  }, [user, view]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      setInstallPrompt(null);
    });
  };

  const handleAnalyze = async (text: string) => {
    setStatus(AnalysisState.ANALYZING);
    setError(null);
    setAnalyzedText(text);
    setLoadingMessage("Extracting keywords...");

    const stages = [
      "Identifying psychological triggers...",
      "Verifying claims with Google Search...",
      "Analyzing link reputation...",
      "Generating security report..."
    ];
    let stageIndex = 0;

    const intervalId = setInterval(() => {
      if (stageIndex < stages.length) {
        setLoadingMessage(stages[stageIndex]);
        stageIndex++;
      }
    }, 1500);

    try {
      const data = await analyzeSmishing(text);
      setResult(data);
      setStatus(AnalysisState.COMPLETE);
      
      // Auto-save if logged in
      if (user) {
        authService.saveReport(user.username, text, data);
      }
    } catch (err: any) {
      setStatus(AnalysisState.ERROR);
      setError("Failed to analyze. Please try again later or check your API key connection.");
      console.error(err);
    } finally {
      clearInterval(intervalId);
    }
  };

  const handleReset = () => {
    setStatus(AnalysisState.IDLE);
    setResult(null);
    setAnalyzedText("");
    setError(null);
    setView('HOME');
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setView('DASHBOARD'); // Go to dashboard on login
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setView('HOME');
    setHistory([]);
  };

  const handleHistorySelect = (entry: HistoryEntry) => {
    setResult(entry.data);
    // When selecting from history, we assume the snippet is the text, 
    // or we accept we don't have the full original text if it was truncated.
    // For now, we use the snippet as the text.
    setAnalyzedText(entry.textSnippet);
    setStatus(AnalysisState.COMPLETE);
    setView('HOME');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-cyber-dark text-slate-900 dark:text-slate-200 font-sans selection:bg-cyan-200 dark:selection:bg-cyber-accent selection:text-black transition-colors duration-300">
      {/* Navbar */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/50 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div 
              className="flex items-center space-x-3 cursor-pointer" 
              onClick={() => {
                setView('HOME');
                if (status === AnalysisState.COMPLETE && !result) {
                  // If we were just viewing a history item, stay there, otherwise go home
                  setStatus(AnalysisState.IDLE);
                }
              }}
            >
              <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-2 rounded-lg shadow-md">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                SmishGuard AI
              </span>
            </div>
            
            <div className="flex items-center space-x-3 md:space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {user ? (
                <div className="flex items-center space-x-2">
                   <button
                    onClick={() => setView(view === 'HOME' ? 'DASHBOARD' : 'HOME')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      view === 'DASHBOARD' 
                        ? 'bg-cyan-100 dark:bg-cyber-accent/20 text-cyan-700 dark:text-cyber-accent' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {view === 'DASHBOARD' ? <Home className="w-4 h-4" /> : <LayoutDashboard className="w-4 h-4" />}
                    <span className="hidden sm:inline font-medium text-sm">
                      {view === 'DASHBOARD' ? 'Scanner' : 'History'}
                    </span>
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="p-2 rounded-lg bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-500/20 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg hover:opacity-90 transition-all font-bold text-sm"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {view === 'DASHBOARD' && user ? (
          <HistoryList history={history} onSelect={handleHistorySelect} />
        ) : (
          <>
            {(status === AnalysisState.IDLE || (status === AnalysisState.COMPLETE && !result && view === 'HOME')) && (
              <div className="flex flex-col items-center justify-center space-y-12 animate-fade-in-up">
                <div className="text-center max-w-2xl">
                  <h1 className="text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6">
                    Detect <span className="text-cyan-600 dark:text-cyber-accent">Smishing</span> Before It Strikes
                  </h1>
                  <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
                    Advanced AI analysis of incoming SMS messages. We detect psychological manipulation, verify sale claims via Google Search, and analyze suspicious links.
                  </p>

                  {installPrompt && (
                    <div 
                      onClick={handleInstallClick}
                      className="mx-auto w-full max-w-md bg-white dark:bg-gradient-to-br dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-cyber-accent/30 rounded-2xl p-4 shadow-xl dark:shadow-cyber-accent/5 flex items-center justify-between cursor-pointer hover:border-cyan-400 dark:hover:border-cyber-accent/70 transition-all group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-slate-100 dark:bg-cyber-dark p-3 rounded-xl border border-slate-200 dark:border-slate-700 group-hover:border-cyan-400 dark:group-hover:border-cyber-accent/50 transition-colors">
                          <Smartphone className="w-6 h-6 text-cyan-600 dark:text-cyber-accent" />
                        </div>
                        <div className="text-left">
                          <h3 className="text-slate-900 dark:text-white font-bold text-base">Install App on Android</h3>
                          <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Add to Home Screen for instant protection</p>
                        </div>
                      </div>
                      <div className="h-10 w-10 bg-cyan-100 dark:bg-cyber-accent rounded-full flex items-center justify-center text-cyan-700 dark:text-cyber-dark shadow-lg group-hover:scale-105 transition-transform">
                         <Download className="w-5 h-5" />
                      </div>
                    </div>
                  )}
                </div>
                <InputSection onAnalyze={handleAnalyze} isAnalyzing={false} />
              </div>
            )}

            {status === AnalysisState.ANALYZING && (
               <div className="flex flex-col items-center justify-center h-[60vh]">
                 <InputSection onAnalyze={() => {}} isAnalyzing={true} loadingMessage={loadingMessage} />
                 <p className="mt-8 text-slate-500 dark:text-slate-400 animate-pulse text-sm font-mono tracking-widest uppercase">{loadingMessage}</p>
               </div>
            )}

            {status === AnalysisState.COMPLETE && result && (
              <AnalysisReport data={result} onReset={handleReset} analyzedText={analyzedText} />
            )}

            {status === AnalysisState.ERROR && (
              <div className="flex flex-col items-center justify-center h-[50vh] text-center">
                <div className="bg-red-100 dark:bg-red-500/10 p-6 rounded-full mb-6">
                  <Lock className="w-12 h-12 text-red-600 dark:text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Analysis Failed</h2>
                <p className="text-slate-600 dark:text-slate-400 max-w-md mb-8">{error}</p>
                <button
                  onClick={handleReset}
                  className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 mt-auto transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} SmishGuard AI Security. Powered by Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
