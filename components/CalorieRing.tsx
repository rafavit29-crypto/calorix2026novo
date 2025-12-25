import React from 'react';
import { Flame } from 'lucide-react';

interface CalorieRingProps {
  consumed: number;
  target: number;
}

const CalorieRing: React.FC<CalorieRingProps> = ({ consumed, target }) => {
  const radius = 80;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const percent = Math.min((consumed / target) * 100, 100);
  const strokeDashoffset = circumference - (percent / 100) * circumference;
  
  const remainingValue = Math.max(0, target - consumed);
  const formattedRemaining = Math.round(remainingValue).toLocaleString('pt-BR');

  return (
    <div className="relative flex items-center justify-center">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90"
      >
        <circle
          stroke="#F3F4F6"
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="#3CB371"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.6s ease-in-out' }}
          strokeLinecap="round"
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="absolute flex flex-col items-center text-center">
        <Flame size={24} className="text-primary mb-1" />
        <span className="text-3xl font-bold text-main leading-none">{formattedRemaining}</span>
        <span className="text-[10px] text-secondary font-bold uppercase tracking-wider mt-1">Restantes</span>
      </div>
    </div>
  );
};

export default CalorieRing;