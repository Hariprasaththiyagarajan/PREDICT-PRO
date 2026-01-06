
import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface Props {
  logs: LogEntry[];
}

const Terminal: React.FC<Props> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-card rounded-3xl overflow-hidden border border-slate-200/50 flex flex-col h-64 shadow-inner">
      <div className="bg-slate-900/90 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></div>
          </div>
          <span className="ml-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Infrastucture Terminal</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] font-bold text-emerald-500 uppercase">Live Host</span>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 bg-slate-900/95 p-6 font-mono text-xs overflow-y-auto space-y-2 selection:bg-indigo-500/30"
      >
        {logs.map((log) => (
          <div key={log.id} className="flex gap-4 group">
            <span className="text-slate-600 shrink-0 select-none">
              [{log.timestamp.toLocaleTimeString([], { hour12: false })}]
            </span>
            <span className={`
              ${log.type === 'info' ? 'text-indigo-300' : ''}
              ${log.type === 'success' ? 'text-emerald-400' : ''}
              ${log.type === 'warning' ? 'text-amber-300' : ''}
              ${log.type === 'error' ? 'text-rose-400 font-bold' : ''}
            `}>
              <span className="mr-2 opacity-50">{log.type === 'success' ? '✔' : log.type === 'error' ? '✘' : 'λ'}</span>
              {log.message}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-slate-600 animate-pulse italic">Initializing virtual hosting environment...</div>
        )}
      </div>
    </div>
  );
};

export default Terminal;
