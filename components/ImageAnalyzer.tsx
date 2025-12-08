import React, { useState, useRef } from 'react';
import { Upload, Scan, Loader2, CheckCircle2 } from 'lucide-react';
import { analyzeDashboardScreenshot } from '../services/geminiService';
import { MetricDefinition, AppTheme } from '../types';
import { clsx } from 'clsx';

interface ImageAnalyzerProps {
  metrics: MetricDefinition[];
  theme: AppTheme;
  onDataAnalyzed: (data: Record<string, Record<string, number>>) => void;
}

const ImageAnalyzer: React.FC<ImageAnalyzerProps> = ({ metrics, theme, onDataAnalyzed }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      setIsSuccess(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!imagePreview) return;
    
    setIsAnalyzing(true);
    // Remove data:image/png;base64, prefix
    const base64Data = imagePreview.split(',')[1];
    
    const data = await analyzeDashboardScreenshot(base64Data, metrics);
    
    onDataAnalyzed(data);
    setIsAnalyzing(false);
    setIsSuccess(true);
    
    // Reset success state after a few seconds
    setTimeout(() => setIsSuccess(false), 3000);
  };

  return (
    <div className={clsx(
      "h-full rounded-xl border border-dashed transition-all duration-300 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden group",
      theme.colors.cardBg,
      theme.colors.cardBorder,
      theme.isDark ? "hover:bg-white/5" : "hover:bg-slate-50"
    )}>
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
      />

      {!imagePreview ? (
        <div 
          className={clsx(
            "w-full h-full flex flex-col items-center justify-center cursor-pointer transition-all",
            isDragging ? "scale-105" : ""
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className={clsx(
            "w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform",
            theme.isDark ? "bg-white/10" : "bg-indigo-50"
          )}>
            <Upload className={clsx("w-8 h-8", theme.colors.accent)} />
          </div>
          <h3 className={clsx("text-lg font-semibold mb-2", theme.colors.textPrimary)}>Upload Dashboard</h3>
          <p className={clsx("text-sm max-w-xs mb-6", theme.colors.textSecondary)}>
            Drag & drop a screenshot of your analytics (Meta, Google, etc.) to auto-fill the calculators.
          </p>
          <button className={clsx(
            "px-4 py-2 border rounded-lg text-sm font-medium transition-colors",
            theme.colors.inputBg,
            theme.colors.inputBorder,
            theme.colors.textSecondary,
            "hover:text-indigo-500 hover:border-indigo-500"
          )}>
            Select File
          </button>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center">
          <div className="relative w-full flex-1 min-h-[200px] mb-4 bg-slate-900/10 rounded-lg overflow-hidden group/preview">
            <img 
              src={imagePreview} 
              alt="Dashboard Preview" 
              className="w-full h-full object-contain opacity-90"
            />
            <button 
                onClick={() => { setImagePreview(null); setIsSuccess(false); }}
                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 opacity-0 group-hover/preview:opacity-100 transition-opacity"
            >
                <Upload className="w-4 h-4 rotate-45" />
            </button>
            {isAnalyzing && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
                   <div className="bg-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
                       <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                       <span className="text-sm font-medium text-slate-700">Analyzing...</span>
                   </div>
                </div>
            )}
            {isSuccess && (
                <div className="absolute inset-0 bg-emerald-500/20 backdrop-blur-sm flex items-center justify-center animate-in fade-in">
                    <div className="bg-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg text-emerald-600">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="text-sm font-bold">Data Extracted!</span>
                    </div>
                </div>
            )}
          </div>
          
          <div className="w-full flex gap-3">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className={clsx(
                    "flex-1 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors",
                    theme.colors.inputBg,
                    theme.colors.inputBorder,
                    theme.colors.textSecondary,
                    theme.isDark ? "hover:bg-white/5" : "hover:bg-slate-50"
                )}
            >
                Change Image
            </button>
            <button 
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className={clsx(
                    "flex-1 px-4 py-2.5 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm",
                    theme.id === 'slate' ? 'bg-indigo-600 hover:bg-indigo-700' : theme.colors.accent,
                    "hover:opacity-90"
                )}
            >
                {!isAnalyzing && <Scan className="w-4 h-4" />}
                {isAnalyzing ? 'Processing' : 'Analyze'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageAnalyzer;
