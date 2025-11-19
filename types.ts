export enum PhysicalState {
  SOLID = 'Solid',
  LIQUID = 'Liquid',
  GAS = 'Gas',
  POWDER = 'Powder'
}

export interface Chemical {
  id: string;
  name: string;
  formula: string;
  state: PhysicalState;
  isToxic: boolean;
  isFlammable: boolean;
  color: string; // CSS color class or hex for visualization
  description?: string;
}

export interface SelectedChemical extends Chemical {
  amount: number;
  unit: 'g' | 'mL';
}

export enum DangerLevel {
  SAFE = 'Safe',
  MODERATE = 'Moderate', // Heat, minor fumes
  DANGEROUS = 'Dangerous', // Fire, toxic fumes
  EXTREME = 'Extreme' // Explosion, fatal gas
}

export interface ReactionResult {
  equation: string;
  description: string;
  visualEffect: string;
  dangerLevel: DangerLevel;
  safetyWarning: string;
  success: boolean;
}

export interface SimulationState {
  status: 'idle' | 'mixing' | 'analyzing' | 'complete' | 'error';
  result: ReactionResult | null;
  error?: string;
}