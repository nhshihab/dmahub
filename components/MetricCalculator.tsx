import React, { useState, useEffect } from 'react';
import { MetricDefinition, AppTheme } from '../types';
import { Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

interface MetricCardProps {
  metric: MetricDefinition;
  theme: AppTheme;
  onAskAi: (metric: MetricDefinition) => void;
  autoFillValues?: Record<string, number>;
}

const MetricCard: React.FC<MetricCardProps> = ({ metric, theme, onAskAi, autoFillValues }) => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<number | null>(null);

  // Handle external auto-fill (from image analysis)
  useEffect(() => {
    if (autoFillValues) {
      const newValues: Record<string, string> = {};
      let hasNewData = false;
      
      Object.entries(autoFillValues).forEach(([key, val]) => {
        newValues[key] = val.toString();
        hasNewData = true;
      });

      if (hasNewData) {
        setValues(prev => ({ ...prev, ...newValues }));
        
        // Trigger calculation immediately
        const numericValues: Record<string, number> = {};
        let allFilled = true;
        metric.inputs.forEach(input => {
          const rawVal = newValues[input.id] !== undefined ? newValues[input.id] : values[input.id];
          const val = parseFloat(rawVal);
          if (isNaN(val)) allFilled = false;
          else numericValues[input.id] = val;
        });

        if (allFilled) {
          setResult(metric.calculate(numericValues));
        }
      }
    }
  }, [autoFillValues, metric]);

  // Reset when metric ID changes
  useEffect(() => {
    setValues({});
    setResult(null);
  }, [metric.id]);

  const handleInputChange = (id: string, value: string) => {
    const newValues = { ...values, [id]: value };
    setValues(newValues);

    const numericValues: Record<string, number> = {};
    let allFilled = true;
    metric.inputs.forEach(input => {
      const val = parseFloat(newValues[input.id]);
      if (isNaN(val)) allFilled = false;
      else numericValues[input.id] = val;
    });

    if (allFilled) {
      setResult(metric.calculate(numericValues));
    } else {
      setResult(null);
    }
  };

  // Unified color logic for Metric Name, Inputs, and Result Label
  const getUnifiedColorClass = (color: string) => {
    const map: Record<string, string> = {
      blue: theme.isDark ? 'text-blue-400' : 'text-blue-600',
      indigo: theme.isDark ? 'text-indigo-400' : 'text-indigo-600',
      green: theme.isDark ? 'text-green-400' : 'text-green-600',
      rose: theme.isDark ? 'text-rose-400' : 'text-rose-600',
      amber: theme.isDark ? 'text-amber-400' : 'text-amber-600',
      emerald: theme.isDark ? 'text-emerald-400' : 'text-emerald-600',
      purple: theme.isDark ? 'text-purple-400' : 'text-purple-600',
      teal: theme.isDark ? 'text-teal-400' : 'text-teal-600',
      red: theme.isDark ? 'text-red-400' : 'text-red-600',
      violet: theme.isDark ? 'text-violet-400' : 'text-violet-600',
      orange: theme.isDark ? 'text-orange-400' : 'text-orange-600',
      slate: theme.isDark ? 'text-slate-400' : 'text-slate-600',
    };
    return map[color] || (theme.isDark ? 'text-slate-400' : 'text-slate-600');
  };

  const unifiedColorClass = getUnifiedColorClass(metric.color);

  return (
    <div className={clsx(
      "rounded-xl border shadow-sm transition-all duration-300 flex flex-col h-full backdrop-blur-sm", 
      theme.colors.cardBg,
      theme.colors.cardBorder
    )}>
      {/* Header */}
      <div className={clsx("p-5 border-b flex justify-between items-start gap-3", theme.colors.cardBorder)}>
        <div className="flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-2">
                <span className={clsx("text-xl font-bold tracking-tight", unifiedColorClass)}>{metric.acronym}</span>
                <span className={clsx("text-xs font-bold uppercase tracking-wider", unifiedColorClass)}>{metric.fullName}</span>
            </div>
            <p className={clsx("text-sm leading-normal", theme.colors.textPrimary)}>
                {metric.description}
            </p>
        </div>
        <button 
            onClick={() => onAskAi(metric)}
            className={clsx(
                "shrink-0 p-1.5 rounded-lg border shadow-sm transition-colors",
                theme.isDark 
                  ? "bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/30" 
                  : "bg-white border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-300"
            )}
            title="Ask AI about this metric"
        >
            <Sparkles className="w-4 h-4" />
        </button>
      </div>

      {/* Formula Strip */}
      <div className={clsx(
        "px-5 py-4 border-b flex items-center justify-center min-h-[50px]",
        theme.colors.formulaBg,
        theme.colors.cardBorder
      )}>
        {/* Restored formula spaces, used break-words to respect word boundaries */}
        <code className={clsx("text-base font-mono block text-center break-words whitespace-normal leading-tight font-normal", theme.colors.formulaText)}>
            {metric.formula}
        </code>
      </div>

      {/* Calculator Body */}
      <div className="p-5 flex-1 flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-4">
            {metric.inputs.map((input) => (
                <div key={input.id} className="min-w-0">
                    <label htmlFor={`${metric.id}-${input.id}`} className={clsx("block text-[11px] uppercase font-bold mb-1.5 break-words", unifiedColorClass)}>
                        {input.label}
                    </label>
                    <div className="relative group">
                        <input
                            type="number"
                            id={`${metric.id}-${input.id}`}
                            value={values[input.id] || ''}
                            onChange={(e) => handleInputChange(input.id, e.target.value)}
                            className={clsx(
                                "block w-full rounded-md py-2 px-3 text-sm shadow-sm outline-none transition-all placeholder:text-opacity-50",
                                theme.colors.inputBg,
                                theme.colors.inputBorder,
                                theme.colors.inputText,
                                "focus:ring-1 focus:ring-opacity-50",
                                autoFillValues && autoFillValues[input.id] !== undefined && values[input.id] === autoFillValues[input.id].toString() 
                                  ? "ring-1 ring-emerald-400 border-emerald-400 bg-emerald-500/10" 
                                  : `focus:border-${metric.color}-500 focus:ring-${metric.color}-500`
                            )}
                            placeholder="0"
                        />
                    </div>
                </div>
            ))}
        </div>
        
        {/* Result Footer */}
        <div className={clsx("mt-auto pt-4 border-t flex justify-between items-center", theme.colors.cardBorder)}>
            <span className={clsx("text-xs font-bold uppercase tracking-wider", unifiedColorClass)}>Result</span>
            <div className={clsx("text-2xl font-bold tracking-tight transition-all", result !== null ? theme.colors.textPrimary : theme.colors.textTertiary)}>
                {result !== null ? metric.formatResult(result) : '---'}
            </div>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;