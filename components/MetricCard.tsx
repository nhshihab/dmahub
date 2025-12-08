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

  // Get deep, focused colors based on the metric's semantic color
  const getMetricTextColor = (color: string) => {
    // For dark mode, we need lighter shades for readability, but still colored
    if (theme.isDark) {
        const map: Record<string, string> = {
            blue: 'text-blue-400',
            indigo: 'text-indigo-400',
            green: 'text-green-400',
            rose: 'text-rose-400',
            amber: 'text-amber-400',
            emerald: 'text-emerald-400',
            purple: 'text-purple-400',
            teal: 'text-teal-400',
            red: 'text-red-400',
            violet: 'text-violet-400',
            orange: 'text-orange-400',
            slate: 'text-slate-400'
        };
        return map[color] || map.slate;
    }

    // For light mode, we use deep 700 shades for focus and contrast
    const map: Record<string, string> = {
      blue: 'text-blue-700',
      indigo: 'text-indigo-700',
      green: 'text-green-700',
      rose: 'text-rose-700',
      amber: 'text-amber-700',
      emerald: 'text-emerald-700',
      purple: 'text-purple-700',
      teal: 'text-teal-700',
      red: 'text-red-700',
      violet: 'text-violet-700',
      orange: 'text-orange-700',
      slate: 'text-slate-700'
    };
    return map[color] || map.slate;
  };
  
  // Use slightly brighter 600 for the large acronym title
  const getTitleColor = (color: string) => {
     const map: Record<string, string> = {
      blue: 'text-blue-600',
      indigo: 'text-indigo-600',
      green: 'text-green-600',
      rose: 'text-rose-600',
      amber: 'text-amber-600',
      emerald: 'text-emerald-600',
      purple: 'text-purple-600',
      teal: 'text-teal-600',
      red: 'text-red-600',
      violet: 'text-violet-600',
      orange: 'text-orange-600',
      slate: 'text-slate-600'
    };
    return map[color] || map.slate;
  }

  const textColorClass = getMetricTextColor(metric.color);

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
                <span className={clsx("text-xl font-bold tracking-tight", getTitleColor(metric.color))}>{metric.acronym}</span>
                <span className={clsx("text-xs font-bold uppercase tracking-wider", textColorClass)}>{metric.fullName}</span>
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
        "px-5 py-2 border-b flex items-center justify-center min-h-[40px]",
        theme.colors.formulaBg,
        theme.colors.cardBorder
      )}>
        <code className={clsx("text-sm font-mono block text-center break-words whitespace-normal leading-tight font-bold", textColorClass)}>
            {metric.formula}
        </code>
      </div>

      {/* Calculator Body */}
      <div className="p-5 flex-1 flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-4">
            {metric.inputs.map((input) => (
                <div key={input.id} className="min-w-0">
                    <label htmlFor={`${metric.id}-${input.id}`} className={clsx("block text-[11px] uppercase font-bold mb-1.5 break-words", textColorClass)}>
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
            <span className={clsx("text-xs font-bold uppercase tracking-wider", textColorClass)}>Result</span>
            <div className={clsx("text-2xl font-bold tracking-tight transition-all", result !== null ? theme.colors.textPrimary : theme.colors.textTertiary)}>
                {result !== null ? metric.formatResult(result) : '---'}
            </div>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;