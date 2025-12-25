
import React, { useState } from 'react';
import { 
  ChevronRight, ChevronLeft, User, Activity, Heart, Utensils, Moon, Brain, Check,
  Target, Scale, Ruler, Calendar, Star, Flame, Sparkles, TrendingDown, TrendingUp, CheckCircle2, Lock
} from 'lucide-react';
import { User as UserType, ActivityLevel, Gender, GoalType, HealthCondition, Allergy, DietStyle, SleepDuration, SleepQuality, DisciplineLevel, MotivationType } from '../types';

interface OnboardingProps {
  finish: (userData: UserType) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ finish }) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<Partial<UserType>>({
    name: '',
    age: undefined,
    gender: 'female',
    weight: 70,
    height: 170,
    unitSystem: 'metric',
    activityLevel: 'sedentary',
    sports: false,
    goalType: 'lose_weight',
    conditions: [],
    allergies: [],
    dietStyle: 'normal',
    waterConsumption: 'medium',
    alcoholConsumption: 'sometimes',
    sleepHours: '6_7',
    sleepQuality: 'average',
    discipline: 'medium',
    motivation: [],
    allowLocalStorage: true,
    autoPersonalization: true,
    sportsType: '',
    targetWeight: 100,
    deadline: 120,
    otherSport: '',
    otherCondition: '',
    otherAllergy: '',
    otherMotivation: ''
  });

  const updateField = (field: keyof UserType, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleToggleList = (field: 'conditions' | 'allergies' | 'motivation', value: string) => {
    const list = (formData[field] as string[]) || [];
    if (value === 'none') {
      updateField(field, ['none']);
      return;
    }
    let newList = list.filter(i => i !== 'none');
    newList = newList.includes(value) ? newList.filter(i => i !== value) : [...newList, value];
    updateField(field, newList);
  };

  const screens = [
    { id: 'name', title: 'Como devemos te chamar?', type: 'input', field: 'name', placeholder: 'Seu nome', icon: User },
    { id: 'age', title: 'Qual a sua idade?', type: 'number', field: 'age', placeholder: 'Anos', icon: Calendar },
    { id: 'gender', title: 'Qual o seu sexo biológico?', type: 'select', field: 'gender', options: [{ v: 'female', l: 'Feminino' }, { v: 'male', l: 'Masculino' }, { v: 'prefer_not_to_say', l: 'Outro' }] },
    { id: 'weight', title: 'Qual o seu peso atual?', type: 'number', field: 'weight', suffix: 'kg', icon: Scale },
    { id: 'height', title: 'Qual a sua altura?', type: 'number', field: 'height', suffix: 'cm', icon: Ruler },
    { id: 'activity', title: 'Como é sua rotina diária?', type: 'cards', field: 'activityLevel', options: [
      { v: 'sedentary', l: 'Sedentária', d: 'Pouco movimento no dia a dia' },
      { v: 'light', l: 'Leve', d: 'Caminhadas ocasionais' },
      { v: 'moderate', l: 'Moderada', d: 'Ativa 3-5x por semana' },
      { v: 'active', l: 'Ativo', d: 'Treinos intensos diários' }
    ]},
    { id: 'sports_check', title: 'Você pratica esportes?', type: 'boolean', field: 'sports' },
    { id: 'sports_type', title: 'Qual esporte você prefere?', type: 'select_with_other', field: 'sportsType', otherField: 'otherSport', options: [{ v: 'walking', l: 'Caminhada' }, { v: 'gym', l: 'Academia' }, { v: 'yoga', l: 'Yoga' }, { v: 'other', l: 'Outros' }] },
    { id: 'goal', title: 'Qual o seu objetivo principal?', type: 'cards', field: 'goalType', options: [
      { v: 'lose_weight', l: 'Emagrecer', i: TrendingDown },
      { v: 'gain_muscle', l: 'Ganhar Massa', i: TrendingUp },
      { v: 'define', l: 'Definir Corpo', i: Flame },
      { v: 'healthy_lifestyle', l: 'Saúde & Bem-estar', i: Heart }
    ]},
    { id: 'target_weight', title: 'Qual sua meta de peso?', type: 'number', field: 'targetWeight', suffix: 'kg', icon: Target },
    { id: 'deadline', title: 'Em quanto tempo quer chegar lá?', type: 'select', field: 'deadline', options: [{ v: 30, l: '30 dias' }, { v: 60, l: '60 dias' }, { v: 90, l: '90 dias' }, { v: 120, l: '4 meses' }] },
    { id: 'conditions', title: 'Alguma condição de saúde?', type: 'multi_with_other', field: 'conditions', otherField: 'otherCondition', options: [{ v: 'none', l: 'Nenhuma' }, { v: 'hypertension', l: 'Hipertensão' }, { v: 'diabetes', l: 'Diabetes' }, { v: 'joints', l: 'Articulações' }, { v: 'other', l: 'Outro' }] },
    { id: 'allergies', title: 'Possui alguma alergia?', type: 'multi_with_other', field: 'allergies', otherField: 'otherAllergy', options: [{ v: 'none', l: 'Nenhuma' }, { v: 'lactose', l: 'Lactose' }, { v: 'gluten', l: 'Glúten' }, { v: 'peanuts', l: 'Amendoim' }, { v: 'other', l: 'Outro' }] },
    { id: 'diet', title: 'Qual seu estilo alimentar?', type: 'select', field: 'dietStyle', options: [{ v: 'normal', l: 'Normal' }, { v: 'vegetarian', l: 'Vegetariano' }, { v: 'vegan', l: 'Vegano' }, { v: 'low_carb', l: 'Low Carb' }] },
    { id: 'water', title: 'Como é seu consumo de água?', type: 'select', field: 'waterConsumption', options: [{ v: 'low', l: 'Bebo pouco' }, { v: 'medium', l: 'Moderado' }, { v: 'high', l: 'Bebo muito' }] },
    { id: 'alcohol', title: 'Consome álcool com frequência?', type: 'select', field: 'alcoholConsumption', options: [{ v: 'never', l: 'Nunca' }, { v: 'sometimes', l: 'Às vezes' }, { v: 'frequent', l: 'Frequentemente' }] },
    { id: 'sleep_hours', title: 'Quantas horas você dorme?', type: 'select', field: 'sleepHours', options: [{ v: 'less_5', l: '-5h' }, { v: '6_7', l: '6-7h' }, { v: '7_8', l: '7-8h' }, { v: 'more_8', l: '+8h' }] },
    { id: 'sleep_quality', title: 'Como avalia seu sono?', type: 'select', field: 'sleepQuality', options: [{ v: 'bad', l: 'Ruim' }, { v: 'average', l: 'Regular' }, { v: 'good', l: 'Excelente' }] },
    { id: 'discipline', title: 'Qual seu nível de disciplina?', type: 'select', field: 'discipline', options: [{ v: 'low', l: 'Iniciante' }, { v: 'medium', l: 'Consistente' }, { v: 'high', l: 'Foco Total' }] },
    { id: 'motivation', title: 'O que te motiva mais?', type: 'multi_with_other', field: 'motivation', otherField: 'otherMotivation', options: [{ v: 'quotes', l: 'Frases' }, { v: 'videos', l: 'Vídeos' }, { v: 'workouts', l: 'Treinos' }, { v: 'recipes', l: 'Receitas' }, { v: 'other', l: 'Outro' }] },
    { id: 'privacy', title: 'Privacidade dos Dados', type: 'boolean_list', fields: ['allowLocalStorage', 'autoPersonalization'], labels: ['Salvar localmente', 'Personalização IA'] },
    { id: 'analysis', title: 'Sua Jornada Calorix', type: 'analysis' }
  ];

  const currentScreen = screens[step];
  const isLastStep = step === screens.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      finish(formData as UserType);
    } else {
      if (currentScreen.id === 'sports_check' && !formData.sports) {
        setStep(step + 2);
      } else {
        setStep(step + 1);
      }
    }
  };

  const handleBack = () => {
    if (step > 0) {
      if (currentScreen.id === 'goal' && !formData.sports) {
        setStep(step - 2);
      } else {
        setStep(step - 1);
      }
    }
  };

  const AnalysisScreen = () => {
    const todayWeight = formData.weight || 70;
    const goalWeight = formData.targetWeight || 100;
    const heightM = (formData.height || 170) / 100;
    const bmiToday = (todayWeight / (heightM * heightM)).toFixed(1);
    const bmiTarget = (goalWeight / (heightM * heightM)).toFixed(1);
    const weightDiff = Math.abs(goalWeight - todayWeight);
    const isLosing = todayWeight > goalWeight;

    return (
      <div className="w-full max-w-md mx-auto animate-fade-in pb-4">
        {/* Step Indicator Header */}
        <div className="flex flex-col items-center mb-8">
          <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em] mb-3">Etapa 22 de 22</span>
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
             <div className="w-full h-full bg-[#3CB371] rounded-full"></div>
          </div>
        </div>

        {/* Title Block */}
        <div className="flex flex-col items-center gap-2 mb-10">
           <div className="text-[#3CB371] mb-1">
              <Sparkles size={32} strokeWidth={2.5} />
           </div>
           <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Sua Transformação</h2>
        </div>

        {/* The Graph Card */}
        <div className="bg-white rounded-[32px] p-6 mb-8 shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-gray-50 relative">
           <div className="flex h-64">
              {/* Y Scale */}
              <div className="flex flex-col justify-between text-[11px] font-semibold text-gray-300 pr-5 pb-8 h-full">
                 <span>100kg</span>
                 <span>95kg</span>
                 <span>90kg</span>
                 <span>85kg</span>
                 <span>80kg</span>
                 <span className="text-gray-900">70kg</span>
              </div>

              {/* Chart Content Area */}
              <div className="flex-1 relative border-l border-b border-gray-50 pb-8">
                 {/* Dotted Lines Background */}
                 <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40 py-1">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                       <div key={i} className="w-full h-px border-t border-dashed border-gray-200"></div>
                    ))}
                 </div>

                 {/* Curvy Path SVG */}
                 <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 400 200" preserveAspectRatio="none">
                    <defs>
                       <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3CB371" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#3CB371" stopOpacity="0" />
                       </linearGradient>
                    </defs>
                    
                    {/* Shadow Area under Curve */}
                    <path 
                       d={isLosing 
                         ? "M 0 40 C 150 50, 250 160, 400 170 L 400 200 L 0 200 Z" 
                         : "M 0 170 C 120 160, 280 50, 400 40 L 400 200 L 0 200 Z"} 
                       fill="url(#curveFill)"
                       className="animate-fade-in"
                    />

                    {/* The Path Line */}
                    <path 
                       d={isLosing 
                         ? "M 0 40 C 150 50, 250 160, 400 170" 
                         : "M 0 170 C 120 160, 280 50, 400 40"} 
                       fill="none" 
                       stroke="#3CB371" 
                       strokeWidth="5" 
                       strokeLinecap="round"
                       className="animate-draw-curve"
                    />

                    {/* Start Point */}
                    <circle cx="0" cy={isLosing ? 40 : 170} r="9" fill="#3CB371" stroke="white" strokeWidth="3" className="shadow-lg" />
                    
                    {/* End Point */}
                    <circle cx="400" cy={isLosing ? 170 : 40} r="10" fill="#3CB371" stroke="white" strokeWidth="3" className="animate-pulse shadow-xl" />
                    <circle cx="400" cy={isLosing ? 170 : 40} r="16" fill="#3CB371" fillOpacity="0.1" className="animate-pulse" />
                 </svg>

                 {/* Inline Value Labels */}
                 <div className={`absolute left-0 ${isLosing ? 'top-2' : 'bottom-6'} font-black text-gray-800 text-sm -translate-x-3`}>{todayWeight}kg</div>
                 <div className={`absolute right-0 ${isLosing ? 'bottom-6' : 'top-2'} font-black text-[#3CB371] text-xl translate-x-3`}>{goalWeight}kg</div>
              </div>
           </div>

           {/* X-Axis Footer */}
           <div className="flex justify-between items-center px-12 mt-4">
              <div className="flex flex-col items-center">
                 <div className="w-2.5 h-2.5 bg-gray-300 rounded-full mb-1"></div>
                 <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Hoje</span>
              </div>
              <div className="flex flex-col items-center">
                 <div className="w-2.5 h-2.5 bg-[#3CB371] rounded-full mb-1"></div>
                 <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Meta</span>
              </div>
           </div>
        </div>

        {/* Data Comparison Summary */}
        <div className="grid grid-cols-2 gap-4 px-2 mb-10">
           <div className="text-left">
              <h3 className="text-4xl font-black text-gray-900 leading-none mb-1">{todayWeight}kg</h3>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">IMC: {bmiToday}</p>
           </div>
           <div className="text-right">
              <h3 className="text-4xl font-black text-[#3CB371] leading-none mb-1">{goalWeight}kg</h3>
              <p className="text-[11px] font-bold text-[#3CB371]/60 uppercase tracking-wide">IMC desejado: {bmiTarget}</p>
           </div>
        </div>

        {/* Checklist Motivational */}
        <div className="space-y-5 px-1 mb-8 border-t border-gray-100 pt-8">
           <div className="flex gap-4 items-start">
              <div className="bg-[#3CB371] text-white p-1 rounded-full flex-shrink-0 mt-0.5 shadow-sm">
                 <Check size={14} strokeWidth={4} />
              </div>
              <p className="text-sm font-medium text-gray-600 leading-tight">
                 <span className="font-bold text-gray-800">{weightDiff}kg</span> {isLosing ? 'pode parecer muito' : 'é uma meta ambiciosa'}, mas vamos focar em <span className="text-[#3CB371] font-black">500g</span> por semana.
              </p>
           </div>
           <div className="flex gap-4 items-start">
              <div className="bg-[#3CB371] text-white p-1 rounded-full flex-shrink-0 mt-0.5 shadow-sm">
                 <Check size={14} strokeWidth={4} />
              </div>
              <p className="text-sm font-medium text-gray-600 leading-tight">
                 {isLosing ? 'Comer menos calorias do que você gasta é o segredo.' : 'Comer mais calorias do que você gasta é o segredo.'}
              </p>
           </div>
           <div className="flex gap-4 items-start">
              <div className="bg-[#3CB371] text-white p-1 rounded-full flex-shrink-0 mt-0.5 shadow-sm">
                 <Check size={14} strokeWidth={4} />
              </div>
              <p className="text-sm font-medium text-gray-600 leading-tight">
                 {isLosing ? 'Emagrecer' : 'Ganhar peso'} leva <span className="font-bold text-gray-800">tempo</span> — e nós vamos acompanhar tudo!
              </p>
           </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-[#F7F9FB] z-[200] flex flex-col overflow-hidden font-sans">
      
      {/* Question Progress Area */}
      {currentScreen.type !== 'analysis' && (
        <div className="px-6 py-8 flex flex-col items-center bg-white shadow-sm flex-shrink-0">
          <div className="w-full flex justify-between items-center mb-6">
            <button onClick={handleBack} className={`p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 transition-all active:scale-90 shadow-sm ${step === 0 ? 'invisible' : ''}`}>
               <ChevronLeft size={20} />
            </button>
            <span className="text-[10px] font-bold text-gray-400 tracking-[0.2em] uppercase">Etapa {step + 1} de {screens.length}</span>
            <div className="w-12"></div>
          </div>
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
             <div className="h-full bg-[#3CB371] transition-all duration-700 ease-out" style={{ width: `${((step + 1) / screens.length) * 100}%` }}></div>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className={`flex-1 overflow-y-auto w-full flex flex-col items-center ${currentScreen.type === 'analysis' ? 'pt-8' : 'pt-12'} px-6 custom-scrollbar`}>
        {currentScreen.type === 'analysis' ? (
          <AnalysisScreen />
        ) : (
          <div className="w-full max-md animate-fade-in">
            <div className="w-20 h-20 bg-[#3CB371]/10 rounded-[28px] flex items-center justify-center text-[#3CB371] mb-8 mx-auto shadow-sm">
              {currentScreen.icon ? <currentScreen.icon size={36} strokeWidth={2.5} /> : <Star size={36} />}
            </div>
            
            <h2 className="text-3xl font-black text-center text-gray-900 leading-tight mb-12 px-2">
              {currentScreen.title}
            </h2>

            <div className="space-y-4">
              {currentScreen.type === 'input' && (
                <input 
                  type="text"
                  value={formData[currentScreen.field as keyof UserType] as string}
                  onChange={e => updateField(currentScreen.field as keyof UserType, e.target.value)}
                  placeholder={currentScreen.placeholder}
                  className="w-full p-6 bg-white border border-gray-100 rounded-[30px] outline-none text-xl font-bold text-center text-gray-800 shadow-sm focus:ring-4 ring-[#3CB371]/10 transition-all"
                  autoFocus
                />
              )}

              {currentScreen.type === 'number' && (
                <div className="relative">
                  <input 
                    type="number"
                    value={formData[currentScreen.field as keyof UserType] as number || ''}
                    onChange={e => updateField(currentScreen.field as keyof UserType, Number(e.target.value))}
                    className="w-full p-6 bg-white border border-gray-100 rounded-[30px] outline-none text-4xl font-black text-center text-gray-800 shadow-sm focus:ring-4 ring-[#3CB371]/10 transition-all"
                    placeholder="0"
                    autoFocus
                  />
                  {currentScreen.suffix && (
                    <span className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-300 font-bold text-lg">{currentScreen.suffix}</span>
                  )}
                </div>
              )}

              {(currentScreen.type === 'select' || currentScreen.type === 'cards' || currentScreen.type === 'select_with_other') && (
                <div className="grid grid-cols-1 gap-3 pb-4">
                  {currentScreen.options?.map((opt: any) => (
                    <button
                      key={opt.v}
                      onClick={() => updateField(currentScreen.field as keyof UserType, opt.v)}
                      className={`
                        w-full p-6 rounded-[30px] border transition-all flex items-center gap-4 text-left
                        ${formData[currentScreen.field as keyof UserType] === opt.v
                          ? 'border-[#3CB371] bg-[#3CB371]/5 text-[#3CB371] shadow-inner'
                          : 'border-white bg-white text-gray-500 hover:border-gray-200 shadow-sm'}
                      `}
                    >
                      {opt.i && <opt.i size={28} className={formData[currentScreen.field as keyof UserType] === opt.v ? 'text-[#3CB371]' : 'text-gray-300'} />}
                      <div className="flex-1">
                        <p className="font-black text-lg">{opt.l}</p>
                        {opt.d && <p className="text-xs font-medium opacity-70 mt-0.5">{opt.d}</p>}
                      </div>
                      {formData[currentScreen.field as keyof UserType] === opt.v && <div className="bg-[#3CB371] rounded-full p-1"><Check size={18} className="text-white" strokeWidth={4} /></div>}
                    </button>
                  ))}
                </div>
              )}

              {currentScreen.type === 'boolean' && (
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => updateField(currentScreen.field as keyof UserType, true)}
                    className={`p-12 rounded-[40px] border-2 font-black text-2xl transition-all ${formData[currentScreen.field as keyof UserType] === true ? 'border-[#3CB371] bg-[#3CB371]/5 text-[#3CB371]' : 'border-white bg-white shadow-sm'}`}
                  >Sim</button>
                  <button 
                    onClick={() => updateField(currentScreen.field as keyof UserType, false)}
                    className={`p-12 rounded-[40px] border-2 font-black text-2xl transition-all ${formData[currentScreen.field as keyof UserType] === false ? 'border-[#3CB371] bg-[#3CB371]/5 text-[#3CB371]' : 'border-white bg-white shadow-sm'}`}
                  >Não</button>
                </div>
              )}

              {(currentScreen.type === 'multi' || currentScreen.type === 'multi_with_other') && (
                <div className="grid grid-cols-1 gap-3 pb-4">
                  {currentScreen.options?.map((opt: any) => (
                    <button
                      key={opt.v}
                      onClick={() => handleToggleList(currentScreen.field as any, opt.v)}
                      className={`
                        w-full p-6 rounded-[30px] border transition-all flex items-center justify-between
                        ${(formData[currentScreen.field as keyof UserType] as string[])?.includes(opt.v)
                          ? 'border-[#3CB371] bg-[#3CB371]/5 text-[#3CB371]'
                          : 'border-white bg-white text-gray-500 shadow-sm'}
                      `}
                    >
                      <span className="font-black text-lg">{opt.l}</span>
                      <div className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all ${(formData[currentScreen.field as keyof UserType] as string[])?.includes(opt.v) ? 'bg-[#3CB371] border-[#3CB371] scale-110' : 'border-gray-200'}`}>
                        {(formData[currentScreen.field as keyof UserType] as string[])?.includes(opt.v) && <Check size={16} className="text-white" strokeWidth={4} />}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {currentScreen.type === 'boolean_list' && (
                <div className="space-y-4">
                  {currentScreen.fields?.map((f: string, i: number) => (
                    <div key={f} className="flex items-center justify-between p-7 bg-white border border-gray-100 rounded-[30px] shadow-sm">
                       <span className="font-black text-gray-800">{currentScreen.labels?.[i]}</span>
                       <button 
                        onClick={() => updateField(f as any, !formData[f as keyof UserType])}
                        className={`w-16 h-9 rounded-full transition-colors relative shadow-inner ${formData[f as keyof UserType] ? 'bg-[#3CB371]' : 'bg-gray-200'}`}
                       >
                         <div className={`absolute top-1 w-7 h-7 bg-white rounded-full shadow-md transition-transform duration-300 ${formData[f as keyof UserType] ? 'left-8' : 'left-1'}`}></div>
                       </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Primary CTA */}
      <div className="p-8 pb-12 bg-white border-t border-gray-50 flex flex-col items-center w-full shadow-[0_-15px_30px_rgba(0,0,0,0.03)] z-10">
        <button 
          onClick={handleNext}
          className={`w-full max-w-md py-6 rounded-[30px] font-black text-xl shadow-2xl active:scale-[0.97] transition-all flex items-center justify-center gap-4 bg-[#121926] text-white hover:bg-black`}
        >
          {isLastStep ? 'Começar minha jornada' : 'Próximo'} 
          {!isLastStep && <ChevronRight size={24} />}
        </button>
      </div>

      <style>{`
        @keyframes drawCurve {
          from { stroke-dashoffset: 1200; }
          to { stroke-dashoffset: 0; }
        }
        .animate-draw-curve {
          stroke-dasharray: 1200;
          animation: drawCurve 2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        .animate-fade-in {
          animation: fadeIn 1s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 0; }
      `}</style>
    </div>
  );
};

export default Onboarding;
