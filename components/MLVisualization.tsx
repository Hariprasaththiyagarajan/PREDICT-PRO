
import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DataPoint, PredictionResult } from '../types';

interface Props {
  prediction: PredictionResult | null;
  dataset: DataPoint[];
  primaryColor: string;
  secondaryColor: string;
  onPointClick?: (age: number, income: number) => void;
}

const MLVisualization: React.FC<Props> = ({ prediction, dataset, primaryColor, secondaryColor, onPointClick }) => {
  const chartData = dataset.map(d => ({
    age: d.age,
    income: d.income,
    label: d.label,
    isPrediction: false
  }));

  if (prediction) {
    chartData.push({
      age: prediction.input.age,
      income: prediction.input.income,
      label: prediction.prediction,
      isPrediction: true
    });
  }

  const handlePointClick = (data: any) => {
    if (onPointClick && data && !data.isPrediction) {
      onPointClick(data.age, data.income);
    }
  };

  return (
    <div className="h-[480px] w-full glass-card p-8 rounded-3xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Data Topology</h3>
          <p className="text-sm font-bold text-slate-700">Cluster Analysis Map</p>
          <p className="text-[10px] text-slate-400 font-medium">Click any point to pre-fill parameters</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
            <span className="w-2 h-2 rounded-full bg-slate-200"></span> Non-Buyer
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: secondaryColor }}></span> Likely Buyer
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="75%">
        <ScatterChart margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="#e2e8f0" opacity={0.5} />
          <XAxis 
            type="number" 
            dataKey="age" 
            name="Age" 
            unit="y" 
            domain={[18, 80]} 
            stroke="#94a3b8"
            fontSize={10}
            fontWeight={700}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            type="number" 
            dataKey="income" 
            name="Income" 
            unit="$" 
            domain={[20000, 150000]} 
            stroke="#94a3b8"
            fontSize={10}
            fontWeight={700}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => `${val/1000}k`}
          />
          <ZAxis type="number" range={[100, 500]} />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }} 
            contentStyle={{ 
              borderRadius: '16px', 
              border: 'none', 
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(4px)',
              padding: '12px'
            }}
            itemStyle={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase' }}
          />
          <Scatter 
            name="Current Data" 
            data={chartData.filter(d => !d.isPrediction)}
            onClick={handlePointClick}
            className="cursor-pointer"
          >
            {chartData.filter(d => !d.isPrediction).map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.label === 'Yes' ? secondaryColor : '#cbd5e1'} 
                fillOpacity={0.4}
              />
            ))}
          </Scatter>
          {prediction && (
            <Scatter name="Active Inference" data={chartData.filter(d => d.isPrediction)}>
              <Cell key="pred-cell" fill={primaryColor} stroke="#fff" strokeWidth={3} className="animate-pulse" />
            </Scatter>
          )}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MLVisualization;
