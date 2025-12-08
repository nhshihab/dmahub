export interface MetricInput {
  id: string;
  label: string;
  type: 'number' | 'percent' | 'currency';
  placeholder?: string;
  defaultValue?: number;
  description?: string;
  suffix?: string;
}

export interface MetricDefinition {
  id: string;
  acronym: string;
  fullName: string;
  description: string;
  formula: string;
  inputs: MetricInput[];
  calculate: (values: Record<string, number>) => number | null;
  formatResult: (value: number) => string;
  color: string;
}

export interface PlatformSection {
  id: string;
  label: string;
  description: string;
  color: string;
  metrics: MetricDefinition[];
}

export interface AppTheme {
  id: string;
  label: string;
  isDark: boolean;
  colors: {
    background: string;
    sidebar: string;
    sidebarText: string;
    sidebarHover: string;
    sidebarBorder: string;
    cardBg: string;
    cardBorder: string;
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    accent: string;
    accentHover: string;
    inputBg: string;
    inputBorder: string;
    inputText: string;
    formulaBg: string;
    formulaText: string;
    labelColor: string;
  };
}