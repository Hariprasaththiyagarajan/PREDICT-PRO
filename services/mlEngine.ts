
import { AlgorithmType, DataPoint, PredictionResult } from '../types';

// Generate synthetic training data
export const generateTrainingData = (): DataPoint[] => {
  const data: DataPoint[] = [];
  for (let i = 0; i < 50; i++) {
    const age = Math.floor(Math.random() * 60) + 18;
    const income = Math.floor(Math.random() * 120000) + 20000;
    
    // Simple rule: high income or middle age usually buys
    const score = (age - 18) * 0.2 + (income / 1000) * 0.8;
    const label = score > 60 ? 'Yes' : 'No';
    data.push({ age, income, label });
  }
  return data;
};

export const predict = (
  age: number, 
  income: number, 
  algorithm: AlgorithmType,
  currentData: DataPoint[]
): PredictionResult => {
  if (algorithm === AlgorithmType.KNN) {
    // KNN Logic: Find 5 nearest neighbors
    const k = Math.min(5, currentData.length);
    const distances = currentData.map(p => {
      const dAge = (p.age - age) / 60; // normalized
      const dIncome = (p.income - income) / 120000; // normalized
      return { dist: Math.sqrt(dAge * dAge + dIncome * dIncome), label: p.label };
    }).sort((a, b) => a.dist - b.dist);

    const neighbors = distances.slice(0, k);
    const yesCount = neighbors.filter(n => n.label === 'Yes').length;
    const prediction = yesCount >= k / 2 ? 'Yes' : 'No';
    const confidence = k > 0 ? (prediction === 'Yes' ? yesCount : (k - yesCount)) / k : 0.5;

    return {
      prediction,
      confidence,
      explanation: `Based on the ${k} closest historical customers in the current dataset, ${yesCount} behaved similarly.`,
      algorithm,
      input: { age, income }
    };
  } else {
    // Logistic Regression Simulation (using sigmoid function)
    // weights: age: 0.05, income: 0.00008, bias: -8
    const z = (0.05 * age) + (0.00008 * income) - 8;
    const probability = 1 / (1 + Math.exp(-z));
    
    const prediction = probability >= 0.5 ? 'Yes' : 'No';
    const confidence = prediction === 'Yes' ? probability : (1 - probability);

    return {
      prediction,
      confidence,
      explanation: `The model's probability calculation (weighted features) suggests a ${Math.round(probability * 100)}% likelihood of purchase.`,
      algorithm,
      input: { age, income }
    };
  }
};
