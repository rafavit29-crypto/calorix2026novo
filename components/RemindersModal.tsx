
import React, { useState } from 'react';
import { X, Bell, Plus, Trash2, Clock } from 'lucide-react';
import { Reminder } from '../types';

interface RemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: Reminder[];
  setReminders: (reminders: Reminder[]) => void;
}

const RemindersModal: React.FC<RemindersModalProps> = ({ isOpen, onClose, reminders, setReminders }) => {
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newType, setNewType] = useState<Reminder['type']>('meal');

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!newTitle || !newTime) return;
    const newReminder: Reminder = {
      id: Date.now().toString(),
      title: newTitle,
      time: newTime,
      active: true,
      type: newType
    };
    setReminders([...reminders, newReminder]);
    setNewTitle('');
    setNewTime('');
  };

  const toggleActive = (id: string) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, active: !r.active } : r));
  };

  const removeReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Ajustado max-height e flex-col para garantir que o rodapé não suma */}
      <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] relative z-10 animate-slide-up shadow-2xl flex flex-col overflow-hidden max-h-[92vh] h-auto">
        
        {/* Header - Fixo */}
        <div className="flex justify-between items-center px-6 py-5 flex-shrink-0 border-b border-gray-50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Bell className="text-primary" size={20} /> Lembretes
          </h3>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* List Area - Flexível e Rolável */}
        <div className="flex-1 overflow-y-auto min-h-0 px-6 py-4 space-y-3 bg-gray-50/40 custom-scrollbar">
          {reminders.length === 0 ? (
            <div className="h-32 flex flex-col items-center justify-center text-center">
               <Bell size={24} className="text-gray-200 mb-2" />
               <p className="text-gray-400 text-xs font-medium">Nenhum lembrete.</p>
            </div>
          ) : (
            reminders.map(r => (
              <div key={r.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm animate-fade-in">
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-xl transition-colors ${r.active ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-400'}`}>
                      <Clock size={16} />
                   </div>
                   <div>
                     <p className={`font-bold text-sm transition-colors ${r.active ? 'text-gray-800' : 'text-gray-400'}`}>{r.title}</p>
                     <p className="text-[11px] text-gray-500 font-bold">{r.time}</p>
                   </div>
                </div>
                <div className="flex items-center gap-3">
                  <div 
                    onClick={() => toggleActive(r.id)}
                    className={`w-10 h-6 rounded-full p-1 cursor-pointer transition-all ${r.active ? 'bg-primary' : 'bg-gray-300'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${r.active ? 'translate-x-4' : 'translate-x-0'}`}></div>
                  </div>
                  <button onClick={() => removeReminder(r.id)} className="text-gray-300 hover:text-red-500 p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Form Area - Fixo no Rodapé e Elevado */}
        <div className="p-6 bg-white border-t border-gray-100 flex-shrink-0 pb-16 sm:pb-8">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 ml-1">Novo Lembrete</p>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              <input 
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="O que lembrar?"
                className="flex-1 bg-gray-50 p-4 rounded-xl text-sm outline-none border border-transparent focus:border-primary/20 focus:bg-white transition-all font-bold text-gray-700"
              />
              <input 
                type="time"
                value={newTime}
                onChange={e => setNewTime(e.target.value)}
                className="w-28 bg-gray-50 p-4 rounded-xl text-sm outline-none border border-transparent focus:border-primary/20 focus:bg-white font-bold text-gray-700 text-center"
              />
            </div>
            
            <div className="flex bg-gray-50 p-1 rounded-xl gap-1">
              {(['meal', 'water', 'workout'] as const).map(t => (
                <button 
                  key={t} 
                  onClick={() => setNewType(t)}
                  className={`flex-1 py-2.5 rounded-lg text-[10px] font-bold uppercase transition-all ${newType === t ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                >
                  {t === 'meal' ? 'Comer' : t === 'water' ? 'Água' : 'Treino'}
                </button>
              ))}
            </div>

            <button 
              onClick={handleAdd}
              disabled={!newTitle || !newTime}
              className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-black active:scale-[0.98] transition-all shadow-xl shadow-gray-200 disabled:opacity-30 disabled:shadow-none mt-2"
            >
              <Plus size={20} strokeWidth={3} /> 
              <span>ADICIONAR LEMBRETE</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RemindersModal;
