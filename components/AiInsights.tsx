import React, { useState, useEffect } from 'react';
import { MetricDefinition } from '../types';
import { Sparkles, Send, Bot, Loader2, X } from 'lucide-react';
import { getMarketingInsight } from '../services/geminiService';

interface AiInsightsModalProps {
  metric: MetricDefinition | null;
  isOpen: boolean;
  onClose: () => void;
}

const AiInsightsModal: React.FC<AiInsightsModalProps> = ({ metric, isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setResponse(null);
      setQuery('');
    }
  }, [isOpen, metric]);

  if (!isOpen || !metric) return null;

  const predefinedQuestions = [
    `What is a good ${metric.acronym} benchmark?`,
    `How can I improve my ${metric.acronym}?`,
    `Why is ${metric.acronym} important?`
  ];

  const handleAsk = async (q: string) => {
    if (!q.trim()) return;
    setIsLoading(true);
    setQuery(q);
    const answer = await getMarketingInsight(metric.fullName, q);
    setResponse(answer);
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 p-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h3 className="text-white font-semibold">Gemini Assistant</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
           <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-800 mb-1">{metric.fullName} ({metric.acronym})</h2>
              <p className="text-sm text-slate-500">{metric.description}</p>
           </div>

           {!response ? (
             <div className="space-y-3">
               <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Suggested Questions</p>
               {predefinedQuestions.map((q, idx) => (
                 <button
                   key={idx}
                   onClick={() => handleAsk(q)}
                   className="w-full text-left p-3 text-sm bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 rounded-lg transition-all"
                 >
                   {q}
                 </button>
               ))}
             </div>
           ) : (
             <div className="bg-white border border-indigo-100 rounded-xl p-4 shadow-sm">
                <div className="flex gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800 mb-1">Answer</p>
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{response}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setResponse(null)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium ml-11"
                >
                  Ask another question
                </button>
             </div>
           )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-200 bg-white shrink-0">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAsk(query)}
              placeholder={`Ask anything about ${metric.acronym}...`}
              className="w-full bg-slate-50 border border-slate-200 rounded-full py-2.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              disabled={isLoading}
            />
            <button
              onClick={() => handleAsk(query)}
              disabled={isLoading || !query.trim()}
              className="absolute right-1.5 top-1.5 p-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full transition-colors"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiInsightsModal;
