import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface DailyGoalChartProps {
  consumed: number;
  target: number;
}

const DailyGoalChart: React.FC<DailyGoalChartProps> = ({ consumed, target }) => {
  const data = [
    {
      name: 'Progresso',
      consumido: Math.round(consumed),
      restante: Math.round(Math.max(0, target - consumed)),
      meta: Math.round(target)
    }
  ];

  const percentage = Math.min((consumed / target) * 100, 100);
  const isOver = consumed > target;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-100 shadow-xl rounded-xl text-xs">
          <p className="font-bold text-gray-800 mb-1">Resumo Calórico</p>
          <p className="text-primary">Consumido: <span className="font-bold">{Math.round(consumed).toLocaleString('pt-BR')}</span> kcal</p>
          <p className="text-gray-400">Meta: <span className="font-bold">{Math.round(target).toLocaleString('pt-BR')}</span> kcal</p>
          {isOver && (
            <div className="mt-2 pt-2 border-t border-gray-50">
              <p className="text-red-500 font-bold">Excedeu: {Math.round(consumed - target).toLocaleString('pt-BR')} kcal</p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-48 flex flex-col">
      <div className="flex justify-between items-end mb-4 px-2">
        <div>
           <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Progresso da Meta</span>
           <div className="flex items-baseline gap-1 mt-1">
             <span className={`text-2xl font-black ${isOver ? 'text-red-500' : 'text-gray-800'}`}>
               {Math.round(percentage)}%
             </span>
             <span className="text-[10px] text-gray-400 font-bold uppercase">Concluído</span>
           </div>
        </div>
        <div className="text-right">
           <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Faltam</span>
           <span className="text-sm font-black text-primary">
             {Math.round(Math.max(0, target - consumed)).toLocaleString('pt-BR')} <span className="text-[10px] font-normal text-gray-400">kcal</span>
           </span>
        </div>
      </div>

      <div className="flex-1 w-full bg-gray-50 rounded-2xl p-2 border border-gray-100 relative overflow-hidden">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            barSize={32}
            margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
          >
            <XAxis type="number" hide domain={[0, Math.max(target, consumed)]} />
            <YAxis type="category" dataKey="name" hide />
            <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
            <Bar dataKey="meta" fill="#E2E8F0" radius={[10, 10, 10, 10]} isAnimationActive={false} opacity={0.3} />
          </BarChart>
        </ResponsiveContainer>

        <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-8 bg-gray-200 rounded-full overflow-hidden pointer-events-none">
           <div className="absolute right-0 top-0 bottom-0 w-1 bg-gray-300 z-10"></div>
           <div 
             className={`h-full rounded-full transition-all duration-1000 ${isOver ? 'bg-red-400' : 'bg-primary'}`}
             style={{ width: `${Math.min((consumed / target) * 100, 100)}%` }}
           ></div>
        </div>
      </div>
    </div>
  );
};

export default DailyGoalChart;