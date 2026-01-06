
export enum AlgorithmType {
  KNN = 'KNN',
  LOGISTIC_REGRESSION = 'Logistic Regression'
}

export interface DataPoint {
  age: number;
  income: number;
  label: 'Yes' | 'No';
}

export interface PredictionResult {
  prediction: 'Yes' | 'No';
  confidence: number;
  explanation: string;
  algorithm: AlgorithmType;
  input: {
    age: number;
    income: number;
  }
}

export interface StoredPrediction extends PredictionResult {
  id?: number;
  timestamp: number;
}

export interface AppTheme {
  primary: string;
  secondary: string;
  background: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// Fix: LogEntry interface definition required for Terminal component infrastructure logs
export interface LogEntry {
  id: string | number;
  timestamp: Date;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}
