
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Search, Camera, ImageIcon, Save, ChevronDown, ChevronUp, Zap, Loader2, Trash2, ArrowLeft, RefreshCcw, Sparkles, AlertCircle, Info } from 'lucide-react';
import { brazilianFoodDatabase } from '../data/foodDb';
import { analyzeFoodImage } from '../services/geminiService';
import { Micronutrients, FoodItem, DatabaseFood, PrepMethod, DataSource } from '../types';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (food: any) => void;
  mealType: string;
  initialData?: FoodItem | null;
}

const AddFoodModal: React.FC<AddFoodModalProps> = ({ isOpen, onClose, onSave, mealType, initialData }) => {
  const [mode, setMode] = useState<'search' | 'ai' | 'manual' | 'review' | 'camera_active'>('search');
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [fiber, setFiber] = useState('');
  const [sodium, setSodium] = useState('');
  const [portion, setPortion] = useState('1 porção');
  const [prepMethod, setPrepMethod] = useState<PrepMethod>('cozido');
  const [source, setSource] = useState<DataSource>('TACO');
  const [micronutrients, setMicronutrients] = useState<Micronutrients | undefined>(undefined);
  const [showMicros, setShowMicros] = useState(false);
  const [analyzedItems, setAnalyzedItems] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cameraError, setCameraError] = useState<{title: string, message: string} | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setMode('manual');
        setName(initialData.name);
        setCalories(initialData.calories.toString());
        setProtein(initialData.protein.toString());
        setCarbs(initialData.carbs.toString());
        setFat(initialData.fat.toString());
        setFiber(initialData.fiber?.toString() || '');
        setSodium(initialData.sodium?.toString() || '');
        setPortion(initialData.portion);
        setPrepMethod(initialData.prepMethod || 'cozido');
        setSource(initialData.source || 'TACO');
        setMicronutrients(initialData.micronutrients);
        if (initialData.micronutrients) setShowMicros(true);
      } else {
        setMode('search');
        resetForm();
      }
    }
    return () => stopCamera();
  }, [isOpen, initialData]);

  const resetForm = () => {
    setName(''); setCalories(''); setProtein(''); setCarbs(''); setFat('');
    setFiber(''); setSodium(''); setPortion('1 porção'); setMicronutrients(undefined);
    setSearchTerm(''); setShowMicros(false); setAnalyzedItems([]); setCameraError(null);
  };

  // Função de validação para números positivos
  const handleNutrientInput = (setter: (v: string) => void, value: string) => {
    if (value === '' || (Number(value) >= 0)) {
      setter(value);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError({
        title: 'Câmera não suportada',
        message: 'Seu navegador não possui suporte para acesso à câmera. Tente usar a Galeria.'
      });
      return;
    }

    setMode('camera_active');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error("Erro câmera:", err);
      setMode('ai');
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError({
          title: 'Acesso Negado',
          message: 'Você bloqueou o acesso à câmera. Clique no ícone de cadeado na barra de endereços do navegador para permitir.'
        });
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError({
          title: 'Câmera não encontrada',
          message: 'Não detectamos uma câmera disponível em seu dispositivo.'
        });
      } else {
        setCameraError({
          title: 'Erro Inesperado',
          message: 'Não foi possível iniciar a câmera. Tente reiniciar o app ou use a Galeria.'
        });
      }
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        stopCamera();
        processImage(base64);
      }
    }
  };

  const processImage = async (base64: string) => {
    setIsAnalyzing(true);
    setMode('ai');
    try {
      const result = await analyzeFoodImage(base64);
      if (result && result.items && result.items.length > 0) {
        setAnalyzedItems(result.items);
        setMode('review');
      } else {
        alert('Não conseguimos identificar os alimentos. Tente uma foto com iluminação melhor ou use a busca manual.');
      }
    } catch (error) {
      alert('Houve um erro na análise pela IA. Verifique sua conexão.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1024;
          const scale = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          processImage(canvas.toDataURL('image/jpeg', 0.8).split(',')[1]);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const selectFromSearch = (food: DatabaseFood, measureIdx: number = 0) => {
    const m = food.householdMeasures[measureIdx];
    const ratio = m.grams / 100;
    setName(food.namePopular);
    setCalories(Math.round(food.kcal100g * ratio).toString());
    setProtein((food.prot100g * ratio).toFixed(1));
    setCarbs((food.carb100g * ratio).toFixed(1));
    setFat((food.fat100g * ratio).toFixed(1));
    setFiber((food.fiber100g * ratio).toFixed(1));
    setSodium((food.sodium100g * ratio).toFixed(1));
    setPortion(m.label);
    setPrepMethod(food.prepMethod);
    setSource(food.source);
    setMode('manual');
  };

  const handleSaveInternal = () => {
    if (!name || !calories) return;
    onSave({
      ...initialData,
      name, calories: Number(calories), protein: Number(protein) || 0,
      carbs: Number(carbs) || 0, fat: Number(fat) || 0, fiber: Number(fiber) || 0,
      sodium: Number(sodium) || 0, mealType, portion, prepMethod, source,
      feeling: initialData?.feeling || 'satisfeita', micronutrients
    });
    onClose();
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className={`bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] z-10 animate-slide-up shadow-2xl flex flex-col relative overflow-hidden transition-all duration-300 ${mode === 'camera_active' ? 'h-full sm:h-[85vh]' : 'h-[85dvh] sm:h-auto sm:max-h-[90vh]'}`}>
        
        <div className="flex justify-between items-center p-6 pb-2 flex-shrink-0">
          <h3 className="text-xl font-bold text-gray-800">
            {mode === 'camera_active' ? 'Tirar Foto' : mode === 'review' ? 'Revisar Itens' : 'Adicionar Alimento'}
          </h3>
          <button onClick={() => { stopCamera(); onClose(); }} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"><X size={20} /></button>
        </div>

        {(mode === 'search' || mode === 'ai' || mode === 'manual') && !initialData && (
          <div className="px-6 pb-4 flex-shrink-0">
            <div className="flex bg-gray-50 p-1 rounded-xl">
              <button onClick={() => setMode('search')} className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${mode === 'search' ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}>Busca</button>
              <button onClick={() => { setCameraError(null); setMode('ai'); }} className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${mode === 'ai' ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}>Visão IA</button>
              <button onClick={() => setMode('manual')} className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${mode === 'manual' ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}>Manual</button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 pb-8 custom-scrollbar">
          {mode === 'search' && (
            <div className="space-y-4">
              <div className="relative group">
                <Search className="absolute left-3 top-3.5 text-gray-300 group-focus-within:text-primary transition-colors" size={20} />
                <input 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                  placeholder="Arroz, feijão, frango..." 
                  className="w-full bg-gray-50 p-4 pl-12 rounded-2xl outline-none border border-transparent focus:border-primary/20 focus:bg-white transition-all font-medium text-gray-700"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                {brazilianFoodDatabase.filter(f => f.namePopular.toLowerCase().includes(searchTerm.toLowerCase())).map((food) => (
                  <div key={food.id} className="bg-white p-4 rounded-2xl border border-gray-100 hover:border-primary/20 transition-all shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                       <h4 className="font-bold text-gray-800 text-sm">{food.namePopular}</h4>
                       <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg font-bold">{food.source}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       {food.householdMeasures.map((m, idx) => (
                         <button 
                            key={idx} 
                            onClick={() => selectFromSearch(food, idx)}
                            className="text-[10px] bg-gray-50 hover:bg-primary text-gray-500 hover:text-white px-3 py-2 rounded-xl font-bold transition-all"
                         >
                            {m.label}
                         </button>
                       ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'ai' && (
            <div className="h-full flex flex-col justify-center gap-6 py-4">
              {isAnalyzing ? (
                 <div className="flex flex-col items-center animate-pulse text-center space-y-4 py-10">
                    <div className="relative">
                      <Loader2 className="w-16 h-16 text-primary animate-spin" />
                      <Zap size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" fill="currentColor" />
                    </div>
                    <div>
                      <p className="font-black text-gray-800 text-lg">Analisando Prato...</p>
                      <p className="text-xs text-gray-400 mt-1">Identificando nutrientes e porções</p>
                    </div>
                 </div>
              ) : (
                <>
                  <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                      <div className="flex gap-3 items-center mb-3 text-primary">
                          <Sparkles size={24} />
                          <h4 className="font-black text-sm uppercase tracking-wider">Foto Inteligente</h4>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-medium">Capture sua refeição. A IA identifica itens brasileiros, estima porções e calcula as calorias automaticamente.</p>
                  </div>

                  {cameraError && (
                    <div className="bg-orange-50 p-5 rounded-2xl border border-orange-100 animate-slide-up">
                       <div className="flex items-center gap-2 text-orange-700 mb-2">
                          <AlertCircle size={18} />
                          <h4 className="font-bold text-sm">{cameraError.title}</h4>
                       </div>
                       <p className="text-xs text-orange-600 leading-relaxed mb-3">{cameraError.message}</p>
                       <div className="flex items-center gap-1.5 text-[10px] font-bold text-orange-400 bg-white/50 p-2 rounded-lg">
                          <Info size={12} />
                          <span>Dica: Use "Galeria de Fotos" se a câmera persistir com erro.</span>
                       </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <button 
                      onClick={startCamera}
                      className="w-full bg-gray-900 text-white p-5 rounded-2xl font-black shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all"
                    >
                      <Camera size={22} /> Abrir Câmera
                    </button>
                    
                    <label className="w-full bg-white border-2 border-gray-100 text-gray-700 p-5 rounded-2xl font-black flex items-center justify-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors">
                      <ImageIcon size={22} /> Galeria de Fotos
                      <input type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
                    </label>
                  </div>
                </>
              )}
            </div>
          )}

          {mode === 'camera_active' && (
             <div className="h-full flex flex-col bg-black rounded-3xl overflow-hidden relative">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <canvas ref={canvasRef} className="hidden" />
                
                <div className="absolute inset-x-0 bottom-0 p-8 flex flex-col items-center gap-6 bg-gradient-to-t from-black/80 to-transparent">
                    <p className="text-white/80 text-xs font-bold uppercase tracking-widest">Aponte para o prato</p>
                    <div className="flex items-center gap-8">
                       <button onClick={() => { stopCamera(); setMode('ai'); }} className="p-4 bg-white/10 rounded-full text-white backdrop-blur-md active:scale-90 transition-transform">
                          <ArrowLeft size={24} />
                       </button>
                       <button 
                          onClick={capturePhoto} 
                          className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-white/30 shadow-2xl active:scale-90 transition-transform"
                       >
                          <div className="w-16 h-16 rounded-full border-2 border-gray-200"></div>
                       </button>
                       <div className="w-14"></div>
                    </div>
                </div>
             </div>
          )}

          {mode === 'review' && (
             <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center mb-2">
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Análise Concluída</p>
                   <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black">{analyzedItems.length} ITENS</span>
                </div>

                <div className="space-y-3">
                  {analyzedItems.map((item, idx) => (
                      <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center group">
                          <div className="min-w-0 flex-1">
                              <h4 className="font-black text-sm text-gray-800 truncate uppercase">{item.name}</h4>
                              <p className="text-xs text-primary font-bold">{item.portion} • {item.calories} kcal</p>
                          </div>
                          <button onClick={() => setAnalyzedItems(prev => prev.filter((_, i) => i !== idx))} className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                              <Trash2 size={18} />
                          </button>
                      </div>
                  ))}
                </div>

                <div className="pt-4 space-y-3">
                   <button 
                      onClick={() => {
                        const itemsToSave = analyzedItems.map(item => ({ 
                          ...item, 
                          mealType, 
                          date: new Date().toISOString().split('T')[0], 
                          feeling: 'satisfeita' 
                        }));
                        onSave(itemsToSave);
                        onClose();
                      }}
                      className="w-full bg-primary text-white py-5 rounded-2xl font-black shadow-xl shadow-green-100 flex items-center justify-center gap-3"
                   >
                      <Check size={24} /> Confirmar Refeição
                   </button>
                   <button onClick={() => setMode('ai')} className="w-full py-3 text-gray-400 font-bold text-xs flex items-center justify-center gap-2">
                      <RefreshCcw size={14} /> Tentar outra foto
                   </button>
                </div>
             </div>
          )}

          {mode === 'manual' && (
             <div className="space-y-5 animate-fade-in">
                <div className="space-y-4">
                   <div className="bg-gray-50 p-4 rounded-2xl border border-transparent focus-within:border-primary/20 transition-all">
                      <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Alimento</label>
                      <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-transparent outline-none font-black text-gray-800 text-lg" placeholder="Nome do item" />
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-2xl">
                         <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Calorias (kcal)</label>
                         <input type="number" min="0" value={calories} onChange={e => handleNutrientInput(setCalories, e.target.value)} className="w-full bg-transparent outline-none font-black text-gray-800 text-lg" placeholder="0" />
                      </div>
                      <div className="bg-gray-50 p-4 rounded-2xl">
                         <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Porção</label>
                         <input value={portion} onChange={e => setPortion(e.target.value)} className="w-full bg-transparent outline-none font-bold text-gray-600" placeholder="Ex: 100g" />
                      </div>
                   </div>

                   <div className="grid grid-cols-3 gap-3">
                      <div className="bg-emerald-50/50 p-3 rounded-2xl text-center border border-emerald-100">
                         <label className="text-[8px] font-black text-emerald-600 uppercase block mb-1">Prot(g)</label>
                         <input type="number" min="0" value={protein} onChange={e => handleNutrientInput(setProtein, e.target.value)} className="w-full bg-transparent text-center outline-none font-black text-emerald-700" />
                      </div>
                      <div className="bg-blue-50/50 p-3 rounded-2xl text-center border border-blue-100">
                         <label className="text-[8px] font-black text-blue-600 uppercase block mb-1">Carb(g)</label>
                         <input type="number" min="0" value={carbs} onChange={e => handleNutrientInput(setCarbs, e.target.value)} className="w-full bg-transparent text-center outline-none font-black text-blue-700" />
                      </div>
                      <div className="bg-orange-50/50 p-3 rounded-2xl text-center border border-orange-100">
                         <label className="text-[8px] font-black text-orange-600 uppercase block mb-1">Gord(g)</label>
                         <input type="number" min="0" value={fat} onChange={e => handleNutrientInput(setFat, e.target.value)} className="w-full bg-transparent text-center outline-none font-black text-orange-700" />
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-3">
                      <div className="bg-teal-50/50 p-3 rounded-2xl text-center border border-teal-100">
                         <label className="text-[8px] font-black text-teal-600 uppercase block mb-1">Fibras(g)</label>
                         <input type="number" min="0" value={fiber} onChange={e => handleNutrientInput(setFiber, e.target.value)} className="w-full bg-transparent text-center outline-none font-black text-teal-700" placeholder="0" />
                      </div>
                      <div className="bg-gray-100/50 p-3 rounded-2xl text-center border border-gray-200">
                         <label className="text-[8px] font-black text-gray-600 uppercase block mb-1">Sódio(mg)</label>
                         <input type="number" min="0" value={sodium} onChange={e => handleNutrientInput(setSodium, e.target.value)} className="w-full bg-transparent text-center outline-none font-black text-gray-700" placeholder="0" />
                      </div>
                   </div>
                </div>

                <button onClick={handleSaveInternal} className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all">
                   <Save size={20} /> Salvar Alimento
                </button>
             </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AddFoodModal;
