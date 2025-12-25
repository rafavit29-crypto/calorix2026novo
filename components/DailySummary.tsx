
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { AppState } from '../types';
import { Droplets, Zap, Wind, Waves } from 'lucide-react';

interface DailySummaryProps {
  state: AppState;
}

const DailySummary: React.FC<DailySummaryProps> = ({ state }) => {
  const today = new Date().toISOString().split('T')[0];
  const logs = state.foodLog.filter(f => f.date === today);
  const stats = state.dailyStats[today];

  const totals = logs.reduce((acc, item) => ({
    protein: acc.protein + item.protein,
    carbs: acc.carbs + item.carbs,
    fat: acc.fat + item.fat,
    fiber: acc.fiber + (item.fiber || 0),
    sodium: acc.sodium + (item.sodium || 0)
  }), { protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 });

  const data = [
    { name: 'Proteína', value: totals.protein, color: '#10B981' }, 
    { name: 'Carboidrato', value: totals.carbs, color: '#60A5FA' },
    { name: 'Gordura', value: totals.fat, color: '#FBBF24' },
  ];

  const hasData = totals.protein > 0 || totals.carbs > 0 || totals.fat > 0;

  const micronutrients = stats?.micronutrients || {
     vitaminC: 0, iron: 0, calcium: 0, potassium: 0, magnesium: 0
  };

  const formatVal = (val: number) => val % 1 === 0 ? val : val.toFixed(1);

  const MicroRow = ({ label, value, unit, icon: Icon }: { label: string, value: number, unit: string, icon?: any }) => (
    <div className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50/50 px-2 rounded-lg transition-colors">
        <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
            {Icon && <Icon size={14} className="text-gray-400" />}
            {label}
        </span>
        <span className="text-sm font-bold text-gray-800">{formatVal(value)} <span className="text-xs font-normal text-gray-400">{unit}</span></span>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in mt-6">
        {/* Macros Pie Chart */}
        <div className="card-saas p-6 flex flex-col items-center justify-center min-h-[300px]">
            <h3 className="text-lg font-bold text-gray-800 mb-4 self-start flex items-center gap-2">
                Divisão de Macros
            </h3>
            <div className="h-48 w-full min-w-0">
                {hasData ? (
                    <ResponsiveContainer width="99%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={70}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 text-sm bg-gray-50 rounded-full w-48 h-48 mx-auto border-4 border-gray-100 border-dashed">
                        <span>Sem dados hoje</span>
                        <span className="text-xs mt-1">Registre refeições</span>
                    </div>
                )}
            </div>
             <div className="grid grid-cols-3 gap-4 w-full mt-6 text-center border-t border-gray-50 pt-4">
                <div>
                    <span className="block font-bold text-lg text-gray-800">{formatVal(totals.protein)}g</span>
                    <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Prot</span>
                </div>
                <div className="border-x border-gray-50">
                    <span className="block font-bold text-lg text-gray-800">{formatVal(totals.carbs)}g</span>
                    <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Carb</span>
                </div>
                <div>
                    <span className="block font-bold text-lg text-gray-800">{formatVal(totals.fat)}g</span>
                    <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Gord</span>
                </div>
            </div>
        </div>

        {/* Details: Hydration, Fiber, Sodium, Micronutrients */}
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                {/* Fiber Card */}
                <div className="card-saas p-4 bg-emerald-50 border-emerald-100">
                    <div className="flex items-center gap-2 mb-1">
                        <Wind size={14} className="text-emerald-500" />
                        <span className="text-[10px] font-bold text-emerald-600 uppercase">Fibras</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold text-emerald-800">{formatVal(totals.fiber)}</span>
                        <span className="text-xs text-emerald-600">/ 25g</span>
                    </div>
                    <div className="w-full bg-emerald-200 h-1 rounded-full mt-2 overflow-hidden">
                        <div className="bg-emerald-600 h-full" style={{ width: `${Math.min((totals.fiber/25)*100, 100)}%` }}></div>
                    </div>
                </div>

                {/* Sodium Card */}
                <div className="card-saas p-4 bg-blue-50 border-blue-100">
                    <div className="flex items-center gap-2 mb-1">
                        <Waves size={14} className="text-blue-500" />
                        <span className="text-[10px] font-bold text-blue-600 uppercase">Sódio</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold text-blue-800">{Math.round(totals.sodium)}</span>
                        <span className="text-xs text-blue-600">mg</span>
                    </div>
                    <p className="text-[9px] text-blue-400 mt-2 font-medium">Limite: 2000mg</p>
                </div>
            </div>

            {/* Micronutrients Table */}
            <div className="card-saas p-6">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="p-1.5 bg-teal-50 text-teal-500 rounded-lg">
                        <Zap size={18} />
                    </div>
                    Micronutrientes Científicos
                </h3>
                <div className="space-y-0.5">
                    <MicroRow label="Vitamina C" value={micronutrients.vitaminC} unit="mg" />
                    <MicroRow label="Ferro" value={micronutrients.iron} unit="mg" />
                    <MicroRow label="Cálcio" value={micronutrients.calcium} unit="mg" />
                    <MicroRow label="Potássio" value={micronutrients.potassium} unit="mg" />
                    <MicroRow label="Magnésio" value={micronutrients.magnesium} unit="mg" />
                </div>
            </div>
        </div>
    </div>
  );
};

export default DailySummary;
