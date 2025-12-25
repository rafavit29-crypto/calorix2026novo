
import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Loader2, Apple } from 'lucide-react';

interface LoginProps {
  onLogin: (data: { name?: string; email: string }) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    if (isSignUp && !name) return;

    setLoading(true);

    // Simula uma chamada de API
    setTimeout(() => {
      setLoading(false);
      onLogin({ email, name: isSignUp ? name : undefined });
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-[#F7F9FB] z-[100] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-[30px] shadow-2xl p-8 animate-slide-up relative overflow-hidden">
        
        {/* Background Decorative */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-bl-[100px] -mr-6 -mt-6"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-tr-[100px] -ml-6 -mb-6"></div>

        <div className="text-center mb-8 relative z-10">
           <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary shadow-sm border border-primary/20">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.8687 4.09325C17.1524 4.07255 16.294 4.50284 15.6596 5.25307C15.0718 5.92248 14.5961 6.94276 14.7571 7.89679C15.6366 7.95462 16.5385 7.42426 17.1009 6.74477C17.6534 6.07921 18.068 5.12282 17.8687 4.09325ZM16.669 8.23235C15.5492 8.24683 14.0724 9.07923 13.5229 9.07923C12.9103 9.07923 11.6961 8.35649 10.7422 8.38131C8.28828 8.44128 6.13009 9.94038 6.13009 13.5678C6.13009 15.6293 6.93874 18.0858 7.97931 19.6641C8.71804 20.7858 9.5441 21.9054 10.8705 21.864C12.1124 21.8226 12.4497 21.0566 14.0494 21.0566C15.6074 21.0566 15.9344 21.864 17.2797 21.8226C18.6679 21.7812 19.3444 20.7382 20.1017 19.5875C20.9126 18.3547 21.2334 17.1308 21.252 17.0605C21.2189 17.0439 18.9968 16.1415 18.9802 13.3443C18.9637 11.0287 20.7803 9.77079 20.8527 9.72528C19.7997 8.16409 18.1501 8.26131 16.669 8.23235Z" />
              </svg>
           </div>
           <h1 className="text-2xl font-bold text-gray-800">Calorix</h1>
           <p className="text-gray-500 text-sm mt-1">Seu assistente pessoal de saúde.</p>
        </div>

        <div className="flex bg-gray-50 p-1 rounded-xl mb-6 relative z-10">
           <button 
             onClick={() => setIsSignUp(false)}
             className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${!isSignUp ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
           >
             Entrar
           </button>
           <button 
             onClick={() => setIsSignUp(true)}
             className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${isSignUp ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
           >
             Criar Conta
           </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
           {isSignUp && (
             <div className="relative animate-fade-in">
               <User className="absolute left-4 top-3.5 text-gray-400" size={20} />
               <input 
                 type="text"
                 placeholder="Seu Nome Completo"
                 value={name}
                 onChange={e => setName(e.target.value)}
                 className="w-full bg-gray-50 pl-12 pr-4 py-3.5 rounded-xl outline-none border border-transparent focus:border-primary focus:bg-white transition-all text-sm font-medium"
                 required={isSignUp}
               />
             </div>
           )}

           <div className="relative">
             <Mail className="absolute left-4 top-3.5 text-gray-400" size={20} />
             <input 
               type="email"
               placeholder="Seu E-mail"
               value={email}
               onChange={e => setEmail(e.target.value)}
               className="w-full bg-gray-50 pl-12 pr-4 py-3.5 rounded-xl outline-none border border-transparent focus:border-primary focus:bg-white transition-all text-sm font-medium"
               required
             />
           </div>

           <div className="relative">
             <Lock className="absolute left-4 top-3.5 text-gray-400" size={20} />
             <input 
               type="password"
               placeholder="Sua Senha"
               value={password}
               onChange={e => setPassword(e.target.value)}
               className="w-full bg-gray-50 pl-12 pr-4 py-3.5 rounded-xl outline-none border border-transparent focus:border-primary focus:bg-white transition-all text-sm font-medium"
               required
             />
           </div>

           {!isSignUp && (
             <div className="text-right">
                <button type="button" className="text-xs font-bold text-primary hover:underline">Esqueceu a senha?</button>
             </div>
           )}

           <button 
             type="submit"
             disabled={loading}
             className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-2 mt-4"
           >
             {loading ? <Loader2 size={20} className="animate-spin" /> : (
               <>
                 {isSignUp ? 'Cadastrar' : 'Entrar'} <ArrowRight size={18} />
               </>
             )}
           </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-8 relative z-10">
           Ao continuar, você concorda com nossos <br/> Termos de Serviço e Política de Privacidade.
        </p>
      </div>
    </div>
  );
};

export default Login;
