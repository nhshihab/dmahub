import React, { useState, useEffect } from 'react';
import { PLATFORMS } from './constants';
import MetricCard from './components/MetricCalculator';
import AiInsightsModal from './components/AiInsights';
import ImageAnalyzer from './components/ImageAnalyzer';
import { MetricDefinition, AppTheme } from './types';
import { setStoredApiKey } from './services/geminiService';
import { 
  BarChart3, 
  Menu, 
  X, 
  LayoutGrid,
  Facebook,
  Search,
  Youtube,
  Mail,
  Briefcase,
  Palette,
  Settings,
  Key
} from 'lucide-react';
import { clsx } from 'clsx';

// Comprehensive Theme Definitions
const THEMES: AppTheme[] = [
  { 
    id: 'slate', 
    label: 'Modern Slate',
    isDark: false,
    colors: {
      background: 'bg-slate-50',
      sidebar: 'bg-slate-900',
      sidebarText: 'text-slate-400',
      sidebarHover: 'hover:bg-slate-800',
      sidebarBorder: 'border-slate-800',
      cardBg: 'bg-white',
      cardBorder: 'border-slate-200',
      textPrimary: 'text-slate-900',
      textSecondary: 'text-slate-600',
      textTertiary: 'text-slate-400',
      accent: 'text-indigo-600',
      accentHover: 'hover:text-indigo-500',
      inputBg: 'bg-white',
      inputBorder: 'border-slate-300',
      inputText: 'text-slate-900',
      formulaBg: 'bg-slate-100',
      formulaText: 'text-slate-900', // Deepest slate
      labelColor: 'text-slate-700'    // Deep slate for labels
    }
  },
  { 
    id: 'midnight', 
    label: 'Midnight Blue',
    isDark: false,
    colors: {
      background: 'bg-slate-100',
      sidebar: 'bg-indigo-950',
      sidebarText: 'text-indigo-300',
      sidebarHover: 'hover:bg-indigo-900',
      sidebarBorder: 'border-indigo-900',
      cardBg: 'bg-white',
      cardBorder: 'border-indigo-100',
      textPrimary: 'text-slate-900',
      textSecondary: 'text-indigo-700',
      textTertiary: 'text-indigo-300',
      accent: 'text-indigo-600',
      accentHover: 'hover:text-indigo-500',
      inputBg: 'bg-indigo-50/30',
      inputBorder: 'border-indigo-200',
      inputText: 'text-indigo-950',
      formulaBg: 'bg-indigo-50',
      formulaText: 'text-indigo-950', // Deepest indigo
      labelColor: 'text-indigo-900'    // Deep indigo for labels
    }
  },
  { 
    id: 'forest', 
    label: 'Forest Green',
    isDark: false,
    colors: {
      background: 'bg-stone-50',
      sidebar: 'bg-emerald-950',
      sidebarText: 'text-emerald-300',
      sidebarHover: 'hover:bg-emerald-900',
      sidebarBorder: 'border-emerald-900',
      cardBg: 'bg-white',
      cardBorder: 'border-emerald-100',
      textPrimary: 'text-stone-800',
      textSecondary: 'text-stone-600',
      textTertiary: 'text-stone-400',
      accent: 'text-emerald-600',
      accentHover: 'hover:text-emerald-500',
      inputBg: 'bg-stone-100/50',
      inputBorder: 'border-stone-200',
      inputText: 'text-stone-800',
      formulaBg: 'bg-emerald-50/30',
      formulaText: 'text-emerald-950', // Deepest emerald
      labelColor: 'text-emerald-900'    // Deep emerald for labels
    }
  },
  { 
    id: 'obsidian', 
    label: 'Obsidian',
    isDark: true,
    colors: {
      background: 'bg-neutral-950',
      sidebar: 'bg-black',
      sidebarText: 'text-neutral-500',
      sidebarHover: 'hover:bg-neutral-900',
      sidebarBorder: 'border-neutral-900',
      cardBg: 'bg-neutral-900',
      cardBorder: 'border-neutral-800',
      textPrimary: 'text-neutral-100',
      textSecondary: 'text-neutral-300',
      textTertiary: 'text-neutral-500',
      accent: 'text-neutral-200',
      accentHover: 'hover:text-white',
      inputBg: 'bg-neutral-950',
      inputBorder: 'border-neutral-800',
      inputText: 'text-neutral-100',
      formulaBg: 'bg-neutral-950/50',
      formulaText: 'text-neutral-200', // Bright neutral
      labelColor: 'text-neutral-400'    // Slightly dimmer neutral for labels
    }
  },
];

const App = () => {
  const [activePlatformId, setActivePlatformId] = useState(PLATFORMS[0].id);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [aiModalMetric, setAiModalMetric] = useState<MetricDefinition | null>(null);
  
  const [currentThemeId, setCurrentThemeId] = useState('slate');
  const [analyzedData, setAnalyzedData] = useState<Record<string, Record<string, number>>>({});
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');

  const activePlatform = PLATFORMS.find(p => p.id === activePlatformId) || PLATFORMS[0];
  const currentTheme = THEMES.find(t => t.id === currentThemeId) || THEMES[0];

  useEffect(() => {
    const existing = localStorage.getItem('dma_api_key');
    if (existing) setApiKeyInput(existing);
  }, []);

  const handleSaveApiKey = () => {
    setStoredApiKey(apiKeyInput);
    setIsSettingsOpen(false);
  };

  const getPlatformIcon = (id: string) => {
    switch (id) {
      case 'general': return <LayoutGrid className="w-5 h-5" />;
      case 'meta': return <Facebook className="w-5 h-5" />;
      case 'google': return <Search className="w-5 h-5" />;
      case 'youtube': return <Youtube className="w-5 h-5" />;
      case 'email': return <Mail className="w-5 h-5" />;
      case 'saas': return <Briefcase className="w-5 h-5" />;
      default: return <BarChart3 className="w-5 h-5" />;
    }
  };

  const handleImageAnalysis = (data: Record<string, Record<string, number>>) => {
    setAnalyzedData(data);
  };

  return (
    <div className={clsx("h-screen flex flex-col md:flex-row overflow-hidden transition-colors duration-300", currentTheme.colors.background)}>
      {/* Mobile Header - Stays behind sidebar now */}
      <div className={clsx("md:hidden border-b p-4 flex justify-between items-center z-30 shrink-0", currentTheme.colors.cardBg, currentTheme.colors.cardBorder)}>
        <div className={clsx("flex items-center gap-2 font-bold text-lg", currentTheme.colors.textPrimary)}>
          <BarChart3 className={clsx("w-6 h-6", currentTheme.colors.accent)} />
          <span>DMA Hub</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={clsx("p-2", currentTheme.colors.textSecondary)}>
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside 
        className={clsx(
          "fixed inset-y-0 left-0 z-50 w-64 text-white transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static flex flex-col shrink-0 border-r", // z-50 to overlap header, removed shadow-2xl for flat look
          currentTheme.colors.sidebar,
          currentTheme.colors.sidebarBorder,
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Header with Close Button for Mobile */}
        <div className={clsx("p-4 border-b flex items-center gap-3 shrink-0", currentTheme.colors.sidebarBorder)}>
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center backdrop-blur-sm">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight text-white">DMA Hub</h1>
            <p className="text-[10px] text-white/50 uppercase tracking-widest">Analytics</p>
          </div>
          <button 
             onClick={() => setIsSidebarOpen(false)}
             className="md:hidden ml-auto p-1.5 text-white/50 hover:text-white transition-colors"
          >
             <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar flex flex-col gap-4">
          {/* Platform Menu */}
          <div className="space-y-1">
            <p className={clsx("px-3 mb-2 text-xs font-semibold uppercase tracking-wider", currentTheme.colors.sidebarText)}>Platforms</p>
            {PLATFORMS.map((platform) => (
              <button
                key={platform.id}
                onClick={() => {
                  setActivePlatformId(platform.id);
                  setIsSidebarOpen(false);
                  setAnalyzedData({});
                }}
                className={clsx(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group", // reduced padding
                  activePlatformId === platform.id
                    ? "bg-white/10 text-white shadow-sm shadow-black/5"
                    : `text-white/60 hover:text-white ${currentTheme.colors.sidebarHover}`
                )}
              >
                <span className={clsx(
                  "transition-colors",
                  activePlatformId === platform.id ? "text-white" : "text-white/60 group-hover:text-white"
                )}>
                  {getPlatformIcon(platform.id)}
                </span>
                <span>{platform.label}</span>
              </button>
            ))}
          </div>

          {/* Theme Selector */}
          <div className="space-y-1">
            <p className={clsx("px-3 mb-2 text-xs font-semibold uppercase tracking-wider flex items-center gap-2", currentTheme.colors.sidebarText)}>
               <Palette className="w-3 h-3" /> Theme
            </p>
            <div className="px-3 grid grid-cols-2 gap-2">
                {THEMES.map((theme) => (
                    <button
                        key={theme.id}
                        onClick={() => setCurrentThemeId(theme.id)}
                        className={clsx(
                            "flex items-center gap-2 px-2 py-2 rounded-md text-xs font-medium transition-all border",
                            currentThemeId === theme.id 
                                ? "bg-white/10 border-white/20 text-white" 
                                : "bg-transparent border-transparent text-white/50 hover:bg-white/5 hover:text-white"
                        )}
                    >
                        <div className={clsx("w-2 h-2 rounded-full", 
                           theme.id === 'slate' ? 'bg-slate-400' : 
                           theme.id === 'midnight' ? 'bg-indigo-400' : 
                           theme.id === 'forest' ? 'bg-emerald-400' : 'bg-neutral-400'
                        )}></div>
                        {theme.label.split(' ')[0]}
                    </button>
                ))}
            </div>
          </div>
        </div>
        
        {/* Settings / API Key */}
        <div className={clsx("p-3 border-t", currentTheme.colors.sidebarBorder)}>
           <button 
             onClick={() => setIsSettingsOpen(true)}
             className={clsx("w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all text-white/60 hover:text-white hover:bg-white/5")}
           >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative h-full w-full custom-scrollbar">
        <div className="max-w-7xl mx-auto px-4 py-6 md:p-8">
          
          {/* Section Header */}
          <div className={clsx("mb-6 md:mb-8 border-b pb-6", currentTheme.colors.cardBorder)}>
            <div className="flex items-center gap-3 mb-2">
                <div className={clsx("p-2 rounded-lg shadow-sm border", currentTheme.colors.cardBg, currentTheme.colors.cardBorder, `text-${activePlatform.color}-600`)}>
                    {getPlatformIcon(activePlatform.id)}
                </div>
                <h2 className={clsx("text-2xl md:text-3xl font-bold tracking-tight", currentTheme.colors.textPrimary)}>{activePlatform.label}</h2>
            </div>
            <p className={clsx("text-sm max-w-2xl leading-relaxed", currentTheme.colors.textSecondary)}>
              {activePlatform.description}
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
            {activePlatform.metrics.map((metric) => (
                <MetricCard 
                    key={metric.id} 
                    metric={metric} 
                    theme={currentTheme}
                    onAskAi={(m) => setAiModalMetric(m)}
                    autoFillValues={analyzedData[metric.id]}
                />
            ))}
            
            {/* Smart Analyzer Card */}
            <div className="min-h-[300px] md:min-h-0">
                <ImageAnalyzer 
                    metrics={activePlatform.metrics} 
                    theme={currentTheme}
                    onDataAnalyzed={handleImageAnalysis} 
                />
            </div>
          </div>
          
        </div>
      </main>

      {/* AI Modal */}
      <AiInsightsModal 
        isOpen={!!aiModalMetric} 
        metric={aiModalMetric} 
        onClose={() => setAiModalMetric(null)} 
      />
      
      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
           <div className={clsx("w-full max-w-md rounded-2xl shadow-2xl p-6", currentTheme.colors.cardBg)}>
              <div className="flex justify-between items-center mb-4">
                 <h3 className={clsx("text-lg font-bold", currentTheme.colors.textPrimary)}>Settings</h3>
                 <button onClick={() => setIsSettingsOpen(false)} className={currentTheme.colors.textSecondary}>
                    <X className="w-5 h-5" />
                 </button>
              </div>
              
              <div className="space-y-4">
                 <div>
                    <label className={clsx("block text-xs font-bold uppercase mb-2", currentTheme.colors.textSecondary)}>
                       Google Gemini API Key
                    </label>
                    <div className="relative">
                       <input 
                          type="password" 
                          value={apiKeyInput}
                          onChange={(e) => setApiKeyInput(e.target.value)}
                          placeholder="AIzaSy..."
                          className={clsx(
                             "w-full rounded-md py-2 px-3 pl-9 text-sm outline-none border transition-all",
                             currentTheme.colors.inputBg,
                             currentTheme.colors.inputBorder,
                             currentTheme.colors.inputText,
                             "focus:ring-2 focus:ring-indigo-500/50"
                          )}
                       />
                       <Key className={clsx("absolute left-3 top-2.5 w-4 h-4", currentTheme.colors.textTertiary)} />
                    </div>
                    <p className={clsx("mt-2 text-xs", currentTheme.colors.textTertiary)}>
                       Your API key is stored locally in your browser to enable AI features.
                    </p>
                 </div>
                 
                 <div className="flex justify-end pt-2">
                    <button 
                       onClick={handleSaveApiKey}
                       className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                    >
                       Save Key
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;