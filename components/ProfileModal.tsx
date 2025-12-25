
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Camera, X, Check, User as UserIcon, Activity, AlertCircle, Heart, Utensils, Moon, Brain } from 'lucide-react';
import { AppState, ActivityLevel, Gender, GoalType, DietStyle, SleepDuration, SleepQuality, DisciplineLevel } from '../types';
import { generateGoal } from '../utils/calculations';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AppState['user'];
  currentGoal: AppState['goal'];
  onSave: (userData: AppState['user'], newGoal: AppState['goal']) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user, currentGoal, onSave }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    age: user.age || 25,
    height: user.height || 165,
    weight: user.weight || 60,
    gender: user.gender || 'female',
    activityLevel: user.activityLevel || 'moderate',
    sports: user.sports || false,
    sportsType: user.sportsType || '',
    otherSport: user.otherSport || '',
    
    // Health
    conditions: user.conditions || [],
    allergies: user.allergies || [],
    otherCondition: user.otherCondition || '',
    otherAllergy: user.otherAllergy || '',

    // Nutrition
    dietStyle: user.dietStyle || 'normal',
    waterConsumption: user.waterConsumption || 'medium',
    alcoholConsumption: user.alcoholConsumption || 'sometimes',

    // Sleep
    sleepHours: user.sleepHours || '6_7',
    sleepQuality: user.sleepQuality || 'average',

    // Mind
    discipline: user.discipline || 'medium',
    motivation: user.motivation || [],
    otherMotivation: (user as any).otherMotivation || '',

    avatar: user.avatar || '',
    goalType: currentGoal?.type || 'lose_weight' as GoalType
  });

  const goalOptions: { value: GoalType; label: string }[] = [
    { value: 'lose_weight', label: 'Emagrecer' },
    { value: 'define', label: 'Definir' },
    { value: 'gain_muscle', label: 'Massa' }
  ];

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: user.name,
        age: user.age || 25,
        height: user.height || 165,
        weight: user.weight || 60,
        gender: user.gender || 'female',
        activityLevel: user.activityLevel || 'moderate',
        sports: user.sports || false,
        sportsType: user.sportsType || '',
        otherSport: user.otherSport || '',
        conditions: user.conditions || [],
        allergies: user.allergies || [],
        otherCondition: user.otherCondition || '',
        otherAllergy: user.otherAllergy || '',
        dietStyle: user.dietStyle || 'normal',
        waterConsumption: user.waterConsumption || 'medium',
        alcoholConsumption: user.alcoholConsumption || 'sometimes',
        sleepHours: user.sleepHours || '6_7',
        sleepQuality: user.sleepQuality || 'average',
        discipline: user.discipline || 'medium',
        motivation: user.motivation || [],
        otherMotivation: (user as any).otherMotivation || '',
        avatar: user.avatar || '',
        goalType: currentGoal?.type || 'lose_weight'
      });
    }
  }, [isOpen, user, currentGoal]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleMultiSelect = (field: 'conditions' | 'allergies' | 'motivation', value: string) => {
    const currentList = formData[field] as string[];
    
    if (field === 'conditions' || field === 'allergies') {
        if (value === 'none') {
            setFormData({ ...formData, [field]: ['none'] });
            return;
        }
        let newList = currentList.filter(i => i !== 'none');
        if (newList.includes(value)) {
            newList = newList.filter(i => i !== value);
        } else {
            newList.push(value);
        }
        setFormData({ ...formData, [field]: newList });
    } else {
        if (currentList.includes(value)) {
            setFormData({ ...formData, [field]: currentList.filter(i => i !== value) });
        } else {
            setFormData({ ...formData, [field]: [...currentList, value] });
        }
    }
  };

  const handleFinish = () => {
    const newGoal = generateGoal(
      formData.weight,
      formData.height,
      formData.age,
      formData.gender as Gender,
      formData.activityLevel as ActivityLevel,
      formData.sports,
      formData.goalType as GoalType
    );

    const updatedUser = {
      ...user,
      ...formData,
      gender: formData.gender as Gender,
      activityLevel: formData.activityLevel as ActivityLevel,
      dietStyle: formData.dietStyle as DietStyle,
      sleepHours: formData.sleepHours as SleepDuration,
      sleepQuality: formData.sleepQuality as SleepQuality,
      discipline: formData.discipline as DisciplineLevel,
      goalType: formData.goalType as GoalType
    };

    // @ts-ignore
    onSave(updatedUser, newGoal);
    onClose();
  };

  const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-4">
        <Icon size={14} className="text-primary" /> {title}
    </h3>
  );

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md transition-opacity" onClick={onClose}></div>
      
      <div className="bg-white w-full max-w-lg rounded-t-[30px] sm:rounded-[30px] shadow-2xl relative z-10 overflow-hidden animate-slide-up flex flex-col h-[90dvh] sm:h-auto sm:max-h-[90vh]">
        
        <div className="h-28 bg-gradient-to-br from-pink-500 to-purple-600 relative flex-shrink-0 p-6 flex flex-col items-center justify-center text-white">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
            <X size={20} />
          </button>
          
          <div className="flex items-center gap-4 w-full">
             <div className="relative group flex-shrink-0">
                <div className="w-16 h-16 rounded-full border-2 border-white/50 shadow-lg overflow-hidden bg-white">
                    {formData.avatar ? (
                    <img src={formData.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300"><UserIcon size={24} /></div>
                    )}
                </div>
                <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera size={16} />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
             </div>
             <div>
                <h2 className="font-bold text-lg">Editar Perfil</h2>
                <p className="text-xs text-pink-100 opacity-90">Atualize seus dados e preferências.</p>
             </div>
          </div>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1 bg-gray-50/50">
          
          {/* Card: Dados Pessoais & Medidas */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
             <SectionHeader icon={UserIcon} title="Dados Básicos" />
             
             <div className="space-y-4">
                <div>
                   <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Nome</label>
                   <input 
                     value={formData.name} 
                     onChange={e => setFormData({...formData, name: e.target.value})} 
                     className="w-full bg-gray-50 p-3 rounded-xl text-sm outline-none focus:ring-2 ring-primary/20 transition-all font-bold text-gray-800 placeholder-gray-400" 
                     placeholder="Seu Nome" 
                   />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                   <div className="bg-gray-50 p-2.5 rounded-xl border border-transparent focus-within:border-primary/30 transition-colors">
                     <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Idade</label>
                     <input type="number" value={formData.age} onChange={e => setFormData({...formData, age: Number(e.target.value)})} className="bg-transparent w-full font-bold text-gray-800 outline-none" />
                   </div>
                   <div className="bg-gray-50 p-2.5 rounded-xl border border-transparent focus-within:border-primary/30 transition-colors">
                     <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Sexo</label>
                     <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as Gender})} className="bg-transparent w-full font-bold text-gray-800 outline-none text-sm cursor-pointer">
                       <option value="female">Feminino</option>
                       <option value="male">Masculino</option>
                     </select>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-50">
                    <div className="bg-gray-50 p-2.5 rounded-xl">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Peso (kg)</span>
                        <input type="number" value={formData.weight} onChange={e => setFormData({...formData, weight: Number(e.target.value)})} className="w-full bg-transparent font-bold text-lg outline-none text-gray-800" />
                    </div>
                    <div className="bg-gray-50 p-2.5 rounded-xl">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Altura (cm)</span>
                        <input type="number" value={formData.height} onChange={e => setFormData({...formData, height: Number(e.target.value)})} className="w-full bg-transparent font-bold text-lg outline-none text-gray-800" />
                    </div>
                </div>
             </div>
          </div>

          {/* Card: Rotina & Metas */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
             <SectionHeader icon={Activity} title="Rotina & Metas" />
             
             <div className="space-y-4">
                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1.5">Nível de Atividade</label>
                    <select 
                        value={formData.activityLevel} 
                        onChange={e => setFormData({...formData, activityLevel: e.target.value as ActivityLevel})}
                        className="w-full bg-gray-50 p-3 rounded-xl text-sm outline-none font-bold text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                        <option value="sedentary">Sedentária (Pouco mov.)</option>
                        <option value="light">Leve (1-3 dias)</option>
                        <option value="moderate">Moderada (3-5 dias)</option>
                        <option value="active">Ativa (6-7 dias)</option>
                        <option value="athlete">Atleta (2x/dia)</option>
                    </select>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-transparent hover:border-primary/20 transition-colors cursor-pointer active:scale-98" onClick={() => setFormData({...formData, sports: !formData.sports})}>
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${formData.sports ? 'bg-primary border-primary' : 'bg-white border-gray-300'}`}>
                        {formData.sports && <Check size={14} className="text-white" />}
                    </div>
                    <span className="text-sm font-medium text-gray-700 select-none">Pratico esportes regularmente</span>
                </div>

                {formData.sports && (
                  <div className="space-y-3 animate-fade-in pl-2 border-l-2 border-primary/20 ml-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase block">Qual esporte principal?</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {v: 'walking', l: 'Caminhada'},
                        {v: 'running', l: 'Corrida'},
                        {v: 'gym', l: 'Academia'},
                        {v: 'yoga', l: 'Yoga'},
                        {v: 'functional', l: 'Funcional'},
                        {v: 'team_sports', l: 'Coletivos'},
                        {v: 'other', l: 'Outro'}
                      ].map(opt => (
                        <button
                          key={opt.v}
                          onClick={() => setFormData({...formData, sportsType: opt.v})}
                          className={`p-2 rounded-lg text-xs font-bold transition-all border ${
                            formData.sportsType === opt.v 
                              ? 'bg-primary/10 border-primary text-primary' 
                              : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {opt.l}
                        </button>
                      ))}
                    </div>
                    {formData.sportsType === 'other' && (
                      <div className="mt-2 animate-fade-in">
                        <label className="text-[10px] font-bold text-primary uppercase block mb-1">Especifique</label>
                        <input 
                          value={formData.otherSport} 
                          onChange={e => setFormData({...formData, otherSport: e.target.value})}
                          placeholder="Ex: Natação, Pilates..."
                          className="w-full bg-white border-2 border-primary/20 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none focus:ring-2 ring-primary/20"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase block mb-2">Objetivo Principal</label>
                    <div className="grid grid-cols-3 gap-2">
                        {goalOptions.map(option => (
                        <button 
                            key={option.value}
                            onClick={() => setFormData({...formData, goalType: option.value})}
                            className={`py-2 px-1 rounded-lg text-[10px] sm:text-xs font-bold uppercase transition-all border select-none ${
                                formData.goalType === option.value 
                                ? 'bg-gray-900 text-white border-gray-900 shadow-md' 
                                : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200'
                            }`}
                        >
                            {option.label}
                        </button>
                        ))}
                    </div>
                </div>
             </div>
          </div>

          {/* Card: Saúde & Restrições */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
             <SectionHeader icon={Heart} title="Saúde & Restrições" />
             
             <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-2">Condições de Saúde</label>
                <div className="flex flex-wrap gap-2">
                    {[
                     { v: 'none', l: 'Nenhuma' },
                     { v: 'hypertension', l: 'Hipertensão' },
                     { v: 'diabetes', l: 'Diabetes' },
                     { v: 'joints', l: 'Articulações' },
                     { v: 'heart', l: 'Cardíaco' },
                     { v: 'other', l: 'Outro' },
                   ].map(opt => (
                        <button
                            key={opt.v}
                            onClick={() => toggleMultiSelect('conditions', opt.v)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                                formData.conditions.includes(opt.v as any) 
                                ? 'bg-red-50 text-red-600 border-red-200' 
                                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {opt.l}
                        </button>
                    ))}
                </div>
                {formData.conditions.includes('other' as any) && (
                  <div className="mt-3 animate-fade-in">
                    <label className="text-[10px] font-bold text-red-600 uppercase block mb-1">Qual condição?</label>
                    <input 
                      value={formData.otherCondition} 
                      onChange={e => setFormData({...formData, otherCondition: e.target.value})}
                      placeholder="Especifique..."
                      className="w-full bg-white border-2 border-red-200 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none focus:ring-2 ring-red-100"
                    />
                  </div>
                )}
             </div>

             <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-2">Alergias / Intolerâncias</label>
                <div className="flex flex-wrap gap-2">
                    {[
                     { v: 'none', l: 'Nenhuma' },
                     { v: 'lactose', l: 'Lactose' },
                     { v: 'gluten', l: 'Glúten' },
                     { v: 'peanuts', l: 'Amendoim' },
                     { v: 'seafood', l: 'Mariscos' },
                     { v: 'eggs', l: 'Ovo' },
                     { v: 'other', l: 'Outro' },
                   ].map(opt => (
                        <button
                            key={opt.v}
                            onClick={() => toggleMultiSelect('allergies', opt.v)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                                formData.allergies.includes(opt.v as any)
                                ? 'bg-orange-50 text-orange-600 border-orange-200' 
                                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {opt.l}
                        </button>
                    ))}
                </div>
                {formData.allergies.includes('other' as any) && (
                  <div className="mt-3 animate-fade-in">
                    <label className="text-[10px] font-bold text-orange-600 uppercase block mb-1">Qual alergia?</label>
                    <input 
                      value={formData.otherAllergy} 
                      onChange={e => setFormData({...formData, otherAllergy: e.target.value})}
                      placeholder="Especifique..."
                      className="w-full bg-white border-2 border-orange-200 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none focus:ring-2 ring-orange-100"
                    />
                  </div>
                )}
             </div>
          </div>

          {/* Card: Nutrição & Hábitos */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
             <SectionHeader icon={Utensils} title="Nutrição & Hábitos" />
             
             <div className="space-y-3">
                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Estilo Alimentar</label>
                    <select 
                        value={formData.dietStyle} 
                        onChange={e => setFormData({...formData, dietStyle: e.target.value as DietStyle})}
                        className="w-full bg-gray-50 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none"
                    >
                        <option value="normal">Sem restrições (Normal)</option>
                        <option value="vegetarian">Vegetariano</option>
                        <option value="vegan">Vegano</option>
                        <option value="low_carb">Low Carb</option>
                        <option value="high_protein">Alta Proteína</option>
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Consumo Água</label>
                        <select 
                            value={formData.waterConsumption} 
                            onChange={e => setFormData({...formData, waterConsumption: e.target.value as any})}
                            className="w-full bg-gray-50 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none"
                        >
                            <option value="low">Baixo</option>
                            <option value="medium">Médio</option>
                            <option value="high">Alto</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Álcool</label>
                        <select 
                            value={formData.alcoholConsumption} 
                            onChange={e => setFormData({...formData, alcoholConsumption: e.target.value as any})}
                            className="w-full bg-gray-50 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none"
                        >
                            <option value="never">Nunca</option>
                            <option value="sometimes">Às vezes</option>
                            <option value="frequent">Frequente</option>
                        </select>
                    </div>
                </div>
             </div>
          </div>

          {/* Card: Sono & Mente */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
             <SectionHeader icon={Moon} title="Sono & Mente" />
             
             <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Horas de Sono</label>
                    <select 
                        value={formData.sleepHours} 
                        onChange={e => setFormData({...formData, sleepHours: e.target.value as any})}
                        className="w-full bg-gray-50 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none"
                    >
                        <option value="less_5">-5h</option>
                        <option value="5_6">5-6h</option>
                        <option value="6_7">6-7h</option>
                        <option value="7_8">7-8h</option>
                        <option value="more_8">+8h</option>
                    </select>
                </div>
                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Qualidade</label>
                    <select 
                        value={formData.sleepQuality} 
                        onChange={e => setFormData({...formData, sleepQuality: e.target.value as any})}
                        className="w-full bg-gray-50 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none"
                    >
                        <option value="bad">Ruim</option>
                        <option value="average">Média</option>
                        <option value="good">Boa</option>
                    </select>
                </div>
             </div>

             <div className="pt-2 border-t border-gray-50">
                <div className="flex items-center gap-2 mb-2">
                    <Brain size={14} className="text-primary" />
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Motivação (O que te ajuda?)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {[
                      { v: 'quotes', l: 'Frases' },
                      { v: 'videos', l: 'Vídeos' },
                      { v: 'workouts', l: 'Treinos' },
                      { v: 'recipes', l: 'Receitas' },
                      { v: 'reminders', l: 'Lembretes' },
                      { v: 'other', l: 'Outro' }
                    ].map(opt => (
                        <button
                            key={opt.v}
                            onClick={() => toggleMultiSelect('motivation', opt.v)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                                formData.discipline === 'high' && opt.v === 'reminders'
                                ? 'bg-purple-50 text-purple-600 border-purple-200' 
                                : formData.motivation.includes(opt.v as any)
                                ? 'bg-purple-50 text-purple-600 border-purple-200' 
                                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {opt.l}
                        </button>
                    ))}
                </div>
                <div>
                   <label className="text-[10px] font-bold text-gray-400 uppercase block mt-3 mb-1.5">Nível de Disciplina</label>
                   <select 
                       value={formData.discipline} 
                       onChange={e => setFormData({...formData, discipline: e.target.value as DisciplineLevel})}
                       className="w-full bg-gray-50 p-2.5 rounded-xl text-sm font-bold text-gray-700 outline-none"
                   >
                       <option value="low">Iniciante</option>
                       <option value="medium">Consistente</option>
                       <option value="high">Foco Total</option>
                   </select>
                </div>
             </div>
          </div>

        </div>

        <div className="p-6 pt-4 bg-white border-t border-gray-50 flex-shrink-0 safe-pb">
          <button 
            onClick={handleFinish}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-green-100 flex items-center justify-center gap-2 active:scale-95 transition-all hover:bg-primary-dark"
          >
            <Check size={20} /> Salvar Atualizações
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProfileModal;
