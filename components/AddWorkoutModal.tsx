
import React, { useState, useEffect } from 'react';
import { X, Camera, Edit3, Plus, Trash2, Dumbbell, Save, Loader2, Calendar, Home, Sparkles, CheckCircle2, Circle, ArrowLeft } from 'lucide-react';
import { analyzeWorkoutImage, generateHomeWorkout } from '../services/geminiService';
import { WorkoutDay } from '../types';

interface AddWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  days: WorkoutDay[];
  onSave: (dayId: string, exercises: { name: string, sets: number, reps: string }[]) => void;
  initialDayId?: string;
  initialExercises?: { name: string, sets: number, reps: string }[];
  onToggleComplete?: (dayId: string) => void;
}

const AddWorkoutModal: React.FC<AddWorkoutModalProps> = ({ isOpen, onClose, days, onSave, initialDayId, initialExercises, onToggleComplete }) => {
  const [mode, setMode] = useState<'manual' | 'ai' | 'home_ai' | 'execution'>('manual');
  const [selectedDayId, setSelectedDayId] = useState(initialDayId || days[0]?.id || '1');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // List of added exercises
  const [exercises, setExercises] = useState<{ name: string, sets: number, reps: string }[]>([]);
  
  // Current input for new exercise
  const [newExercise, setNewExercise] = useState({ name: '', sets: 3, reps: '12' });

  // Execution State (Checklist)
  const [completedIndices, setCompletedIndices] = useState<number[]>([]);

  // Home Workout Form State
  const [homeLevel, setHomeLevel] = useState('Iniciante');
  const [homeDuration, setHomeDuration] = useState('20');
  const [homeEquipment, setHomeEquipment] = useState('Peso do corpo (Sem equipamento)');

  // Update state when modal opens with initial data (Edit Mode)
  useEffect(() => {
    if (isOpen) {
        if (initialDayId) {
            setSelectedDayId(initialDayId);
        } else {
             // Reset to first day if not editing specific
             setSelectedDayId(days[0]?.id || '1');
        }

        if (initialExercises && initialExercises.length > 0) {
            setExercises([...initialExercises]);
            setMode('manual');
        } else {
             // Reset exercises if adding new
             setExercises([]);
        }
        setNewExercise({ name: '', sets: 3, reps: '12' });
        setCompletedIndices([]);
    }
  }, [isOpen, initialDayId, initialExercises, days]);

  if (!isOpen) return null;

  const handleAddExercise = () => {
    if (!newExercise.name.trim()) return;
    setExercises([...exercises, newExercise]);
    setNewExercise({ name: '', sets: 3, reps: '12' }); // Reset form
  };

  const handleRemoveExercise = (index: number) => {
    const newEx = [...exercises];
    newEx.splice(index, 1);
    setExercises(newEx);
  };

  const toggleExerciseCompletion = (index: number) => {
    setCompletedIndices(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsAnalyzing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const result = await analyzeWorkoutImage(base64);
        setIsAnalyzing(false);
        
        if (result && result.exercises && Array.isArray(result.exercises)) {
          setExercises(result.exercises);
          setMode('manual'); // Switch to manual to review
        } else {
          alert('Não consegui identificar os exercícios. Tente uma foto mais nítida.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateHomeWorkout = async () => {
    setIsAnalyzing(true);
    const result = await generateHomeWorkout(homeLevel, homeDuration, homeEquipment);
    setIsAnalyzing(false);

    if (result && result.exercises && Array.isArray(result.exercises)) {
        setExercises(result.exercises);
        setCompletedIndices([]);
        setMode('execution'); // Switch to execution checklist mode
    } else {
        alert('Ocorreu um erro ao gerar o treino. Tente novamente.');
    }
  };

  const handleSave = () => {
    // Allow saving empty list if editing (clearing workout)
    // But if creating new, usually expect at least one. We'll allow saving what's in 'exercises' list.
    onSave(selectedDayId, exercises);
    onClose();
    setExercises([]);
    setCompletedIndices([]);
  };

  const handleFinish = () => {
    onSave(selectedDayId, exercises);
    if (onToggleComplete) {
      onToggleComplete(selectedDayId);
    }
    onClose();
    setExercises([]);
    setCompletedIndices([]);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="bg-white w-full max-w-lg rounded-[30px] z-10 animate-slide-up shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-50">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                {mode === 'execution' ? 'Treino Gerado' : (initialDayId ? 'Editar Planejamento' : 'Novo Planejamento')}
            </span>
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              {mode === 'execution' ? 'Lista de Execução' : (initialDayId ? 'Editar Treino' : 'Adicionar Treino')} <Dumbbell className="text-primary" size={20} />
            </h3>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          
          {/* Day Selector - Hide in Execution Mode for cleaner look, or show readonly */}
          {mode !== 'execution' && (
            <div className="mb-6">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-2 flex items-center gap-1">
                <Calendar size={14} /> {initialDayId ? 'Editando Dia' : 'Selecione o Dia'}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {days.map(day => (
                  <button
                    key={day.id}
                    onClick={() => setSelectedDayId(day.id)}
                    className={`py-2 px-1 rounded-lg text-xs font-bold transition-all border ${
                      selectedDayId === day.id 
                        ? 'bg-primary text-white border-primary shadow-md' 
                        : 'bg-white text-gray-500 border-gray-100 hover:border-gray-300'
                    }`}
                  >
                    {day.dayName.substring(0, 3)}
                  </button>
                ))}
              </div>
              <p className="text-xs text-primary font-medium mt-2 text-right">
                {days.find(d => d.id === selectedDayId)?.dayName} - {days.find(d => d.id === selectedDayId)?.focus}
              </p>
            </div>
          )}

          {/* Mode Tabs - Hide in Execution Mode */}
          {mode !== 'execution' && (
            <div className="flex bg-gray-50 p-1 rounded-xl mb-6 overflow-x-auto">
              <button 
                onClick={() => setMode('manual')} 
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${mode === 'manual' ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}
              >
                <Edit3 size={16} /> Manual
              </button>
              <button 
                onClick={() => setMode('ai')} 
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${mode === 'ai' ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}
              >
                <Camera size={16} /> Scan Ficha
              </button>
              <button 
                onClick={() => setMode('home_ai')} 
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${mode === 'home_ai' ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}
              >
                <Home size={16} /> Treino em Casa
              </button>
            </div>
          )}

          {/* AI SCAN Mode */}
          {mode === 'ai' && (
             <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[200px]">
               {isAnalyzing ? (
                 <div className="flex flex-col items-center">
                   <Loader2 size={40} className="text-primary animate-spin mb-3" />
                   <p className="text-sm font-bold text-gray-600">Lendo sua ficha...</p>
                 </div>
               ) : (
                 <>
                   <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-primary mb-3">
                     <Camera size={30} />
                   </div>
                   <h4 className="font-bold text-gray-800">Escanear Ficha de Treino</h4>
                   <p className="text-xs text-gray-400 mb-4 px-4">Tire uma foto legível da sua ficha da academia e a IA preencherá os exercícios.</p>
                   <label className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-100 cursor-pointer hover:bg-primary-dark transition-all w-full">
                     Carregar Foto
                     <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                   </label>
                 </>
               )}
             </div>
          )}

          {/* HOME AI Mode */}
          {mode === 'home_ai' && (
             <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                   <Sparkles className="text-blue-500 flex-shrink-0" size={20} />
                   <p className="text-xs text-blue-700">A IA criará um treino personalizado para você fazer em casa agora mesmo.</p>
                </div>

                <div className="space-y-3">
                   <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nível</label>
                      <select 
                        value={homeLevel}
                        onChange={(e) => setHomeLevel(e.target.value)}
                        className="input-saas w-full p-3 text-sm bg-white"
                      >
                         <option value="Iniciante">Iniciante</option>
                         <option value="Intermediário">Intermediário</option>
                         <option value="Avançado">Avançado</option>
                      </select>
                   </div>
                   
                   <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Duração (minutos)</label>
                      <select 
                        value={homeDuration}
                        onChange={(e) => setHomeDuration(e.target.value)}
                        className="input-saas w-full p-3 text-sm bg-white"
                      >
                         <option value="10">10 min (Rápido)</option>
                         <option value="20">20 min</option>
                         <option value="30">30 min (Ideal)</option>
                         <option value="45">45 min</option>
                         <option value="60">60 min (Completo)</option>
                      </select>
                   </div>

                   <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Equipamento disponível</label>
                      <select 
                        value={homeEquipment}
                        onChange={(e) => setHomeEquipment(e.target.value)}
                        className="input-saas w-full p-3 text-sm bg-white"
                      >
                         <option value="Peso do corpo">Peso do corpo (Nenhum)</option>
                         <option value="Elásticos">Elásticos (Minibands)</option>
                         <option value="Halteres">Halteres / Pesos Livres</option>
                         <option value="Cadeira e Garrafas">Cadeira e Garrafas d'água</option>
                         <option value="Completo">Academia em casa (Bancos, barras)</option>
                      </select>
                   </div>
                </div>

                <button 
                  onClick={handleGenerateHomeWorkout}
                  disabled={isAnalyzing}
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-green-100 flex items-center justify-center gap-2 hover:bg-primary-dark transition-all disabled:opacity-50 mt-2"
                >
                  {isAnalyzing ? (
                    <><Loader2 size={18} className="animate-spin" /> Criando Treino...</>
                  ) : (
                    <><Sparkles size={18} /> Gerar Treino em Casa</>
                  )}
                </button>
             </div>
          )}

          {/* EXECUTION Mode (Checklist) */}
          {mode === 'execution' && (
            <div className="space-y-4">
               <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-gray-400 uppercase">Lista de Exercícios</span>
                  <button 
                    onClick={() => setMode('manual')}
                    className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
                  >
                    <Edit3 size={12} /> Editar
                  </button>
               </div>

               <div className="space-y-3">
                  {exercises.map((ex, idx) => {
                    const isCompleted = completedIndices.includes(idx);
                    return (
                      <div 
                        key={idx}
                        onClick={() => toggleExerciseCompletion(idx)}
                        className={`
                          flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-300
                          ${isCompleted 
                            ? 'bg-green-50 border-green-200 shadow-sm' 
                            : 'bg-white border-gray-100 hover:border-primary/30 hover:shadow-md'}
                        `}
                      >
                         <div className={`
                            flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors
                            ${isCompleted ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-300'}
                         `}>
                            {isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                         </div>
                         
                         <div className="flex-1">
                            <h4 className={`font-bold text-sm ${isCompleted ? 'text-green-800 line-through opacity-70' : 'text-gray-800'}`}>
                              {ex.name}
                            </h4>
                            <div className="flex gap-2 mt-1">
                               <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${isCompleted ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                 {ex.sets} séries
                               </span>
                               <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${isCompleted ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                 {ex.reps} reps
                               </span>
                            </div>
                         </div>
                      </div>
                    );
                  })}
               </div>

               <div className="bg-blue-50 p-4 rounded-xl flex items-start gap-3 mt-4">
                  <Sparkles className="text-blue-500 flex-shrink-0 mt-0.5" size={18} />
                  <p className="text-xs text-blue-700 leading-relaxed">
                    Marque cada exercício conforme for realizando. Quando terminar, clique em "Concluir" para salvar no histórico.
                  </p>
               </div>
            </div>
          )}

          {/* Manual Mode - New Logic: Input Form + List below */}
          {mode === 'manual' && (
            <div className="space-y-6">
              
              {/* Input Form for New Exercise */}
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                 <div className="flex items-center gap-2 mb-2">
                     <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <Dumbbell size={16} />
                     </div>
                     <span className="font-bold text-gray-800 text-sm">Novo Exercício</span>
                 </div>
                 
                 <div className="space-y-3">
                      <div>
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mb-1">Nome</label>
                          <input 
                            value={newExercise.name}
                            onChange={e => setNewExercise({...newExercise, name: e.target.value})}
                            placeholder="Ex: Agachamento Livre"
                            className="w-full font-bold text-gray-800 outline-none bg-gray-50 p-3 rounded-xl placeholder-gray-300 border border-transparent focus:border-primary/20 focus:bg-white transition-all text-sm"
                            onKeyDown={e => e.key === 'Enter' && handleAddExercise()}
                          />
                      </div>

                      <div className="flex gap-3">
                          <div className="flex-1">
                              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mb-1">Séries</label>
                              <input 
                                  type="number"
                                  value={newExercise.sets}
                                  onChange={e => setNewExercise({...newExercise, sets: Number(e.target.value)})}
                                  className="w-full bg-gray-50 p-3 rounded-xl font-bold text-gray-800 outline-none border border-transparent focus:border-primary/20 focus:bg-white transition-all text-sm"
                              />
                          </div>
                          <div className="flex-1">
                              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mb-1">Repetições</label>
                              <input 
                                  value={newExercise.reps}
                                  onChange={e => setNewExercise({...newExercise, reps: e.target.value})}
                                  className="w-full bg-gray-50 p-3 rounded-xl font-bold text-gray-800 outline-none border border-transparent focus:border-primary/20 focus:bg-white transition-all text-sm"
                              />
                          </div>
                      </div>
                 </div>

                 <button 
                  onClick={handleAddExercise}
                  disabled={!newExercise.name}
                  className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   <Plus size={16} /> Adicionar à Lista
                 </button>
              </div>

              {/* List of Added Exercises (The "Supino" style) */}
              {exercises.length > 0 && (
                  <div className="bg-gray-50/50 rounded-2xl p-4 space-y-3 border border-gray-100 animate-slide-up">
                      <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Exercícios Adicionados</h4>
                      {exercises.map((ex, idx) => (
                          <div key={idx} className="flex items-center gap-3 text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-50 shadow-sm">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary/40 flex-shrink-0"></div>
                              <span className="flex-1 font-medium text-gray-800">{ex.name}</span>
                              <span className="text-xs bg-gray-50 px-2 py-1 rounded-md text-gray-500 font-semibold whitespace-nowrap border border-gray-100">
                                  {ex.sets} x {ex.reps}
                              </span>
                              <button 
                                  onClick={() => handleRemoveExercise(idx)}
                                  className="text-gray-300 hover:text-red-500 transition-colors p-1"
                              >
                                  <Trash2 size={16} />
                              </button>
                          </div>
                      ))}
                  </div>
              )}

              {exercises.length === 0 && (
                 <div className="text-center py-4 text-gray-400">
                    <p className="text-xs">Nenhum exercício adicionado ainda.</p>
                 </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-50">
           {mode === 'execution' ? (
             <div className="flex gap-3">
                <button 
                    onClick={() => setMode('home_ai')}
                    className="px-4 py-4 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <button 
                    onClick={handleSave}
                    className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-all"
                >
                    <Save size={18} /> Salvar p/ Depois
                </button>
                <button 
                    onClick={handleFinish}
                    className="flex-1 bg-green-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-green-200 flex items-center justify-center gap-2 hover:bg-green-700 transition-all"
                >
                    <CheckCircle2 size={18} /> Concluir Agora
                </button>
             </div>
           ) : (
             <div className="flex gap-3">
               <button 
                 onClick={handleSave}
                 className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold shadow-lg shadow-gray-200 hover:bg-black flex items-center justify-center gap-2 transition-all active:scale-95"
               >
                  <Save size={18} /> {initialDayId ? 'Atualizar Planejamento' : 'Salvar no Planejamento'}
               </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default AddWorkoutModal;
