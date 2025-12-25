
import React, { useState } from 'react';
import { AppState, User, Goal } from '../types';
import { User as UserIcon, Scale, Ruler, Activity, ShieldCheck, LogOut, Edit3, Heart, Zap, Brain, Moon, Trash2 } from 'lucide-react';
import ProfileModal from './ProfileModal';

interface ProfileViewProps {
  state: AppState;
  updateProfile: (userData: User, newGoal: Goal | null) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ state, updateProfile }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { user, goal } = state;

  // Cálculo de IMC Simples
  const bmi = user.weight / ((user.height / 100) * (user.height / 100));
  const getBMICategory = (val: number) => {
    if (val < 18.5) return { label: 'Abaixo do peso', color: 'text-blue-500' };
    if (val < 25) return { label: 'Peso Normal', color: 'text-emerald-500' };
    if (val < 30) return { label: 'Sobrepeso', color: 'text-amber-500' };
    return { label: 'Obesidade', color: 'text-red-500' };
  };

  const bmiInfo = getBMICategory(bmi);

  const StatCard = ({ icon: Icon, label, value, sub }: any) => (
    <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center text-center">
      <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-primary mb-2">
        <Icon size={20} />
      </div>
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
      <span className="text-lg font-bold text-gray-800 mt-1">{value}</span>
      {sub && <span className="text-[10px] text-gray-400 mt-0.5">{sub}</span>}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24 animate-fade-in">
      {/* Perfil Header Card */}
      <div className="relative bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary to-emerald-600"></div>
        <div className="px-8 pb-8 flex flex-col items-center -mt-16 text-center">
          <div className="w-32 h-32 rounded-full border-4 border-white shadow-xl bg-white overflow-hidden relative group">
            {user.avatar ? (
              <img src={user.avatar} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-200"><UserIcon size={48} /></div>
            )}
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
            >
              <Edit3 size={24} />
            </button>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-800 mt-4">{user.name || 'Usuária Calorix'}</h1>
          <p className="text-gray-500 font-medium">Nível {user.level} • {user.points} XP</p>
          
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">{user.goalType.replace('_', ' ')}</span>
            <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">{user.dietStyle}</span>
          </div>

          <button 
            onClick={() => setIsEditModalOpen(true)}
            className="mt-8 flex items-center gap-2 bg-gray-900 text-white px-8 py-3 rounded-2xl font-bold shadow-lg hover:bg-black transition-all active:scale-95"
          >
            <Edit3 size={18} /> Editar Perfil Completo
          </button>
        </div>
      </div>

      {/* Estatísticas Vitais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Scale} label="Peso Atual" value={`${user.weight}kg`} sub={`Meta: ${user.targetWeight}kg`} />
        <StatCard icon={Ruler} label="Altura" value={`${user.height}cm`} />
        <StatCard icon={Activity} label="IMC" value={bmi.toFixed(1)} sub={bmiInfo.label} />
        <StatCard icon={Zap} label="Meta Diária" value={`${goal?.dailyCalories || 0}`} sub="kcal/dia" />
      </div>

      {/* Preferências e Configurações IA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[35px] shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Brain size={20} className="text-purple-500" /> Inteligência Calorix
          </h3>
          <div className="space-y-4">
             <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div>
                  <p className="text-sm font-bold text-gray-700">Ajuste Automático</p>
                  <p className="text-[10px] text-gray-400">IA ajusta suas metas semanalmente</p>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${user.autoPersonalization ? 'bg-primary' : 'bg-gray-300'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${user.autoPersonalization ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
             </div>
             <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div>
                  <p className="text-sm font-bold text-gray-700">Análise Visual</p>
                  <p className="text-[10px] text-gray-400">Permitir processamento de fotos</p>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors bg-primary`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm translate-x-6`}></div>
                </div>
             </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[35px] shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-emerald-500" /> Privacidade e Dados
          </h3>
          <div className="space-y-4">
             <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div>
                  <p className="text-sm font-bold text-gray-700">Armazenamento Local</p>
                  <p className="text-[10px] text-gray-400">Dados salvos apenas no dispositivo</p>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 cursor-not-allowed bg-emerald-500`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm translate-x-6`}></div>
                </div>
             </div>
             <button 
               className="w-full flex items-center justify-between p-4 bg-red-50 hover:bg-red-100 rounded-2xl border border-red-100 transition-colors"
               onClick={() => {
                 if(confirm('Tem certeza que deseja apagar todos os seus dados? Esta ação não pode ser desfeita.')) {
                   localStorage.clear();
                   window.location.reload();
                 }
               }}
             >
                <div>
                  <p className="text-sm font-bold text-red-600">Limpar Diário</p>
                  <p className="text-[10px] text-red-400">Apaga todo o histórico local</p>
                </div>
                <Trash2 size={18} className="text-red-400" />
             </button>
          </div>
        </div>
      </div>

      <div className="text-center pt-8">
        <button 
          onClick={() => {
            localStorage.removeItem('calorix_auth');
            window.location.reload();
          }}
          className="flex items-center gap-2 text-gray-400 hover:text-red-500 mx-auto font-bold text-sm transition-colors"
        >
          <LogOut size={18} /> Sair da Conta
        </button>
        <p className="text-[10px] text-gray-300 mt-4 uppercase tracking-[0.2em]">Calorix v7.0.2 • Made with Love</p>
      </div>

      <ProfileModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        user={user} 
        currentGoal={goal} 
        onSave={updateProfile} 
      />
    </div>
  );
};

export default ProfileView;
