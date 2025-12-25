
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AppState, FoodItem } from '../types';
import { Plus, Search, Camera, ScanLine, Image as ImageIcon, Check, Leaf, AlertCircle, Loader2, X, ChevronRight, Zap, Trash2, RefreshCcw } from 'lucide-react';
import { brazilianFoodDatabase } from '../data/foodDb';
import { analyzeFoodImage } from '../services/geminiService';

interface FoodTrackerProps {
  state: AppState;
  addFood: (item: FoodItem) => void;
  removeFood?: (id: string) => void;
}

// Banco de dados simulado de códigos de barras
const MOCK_BARCODE_DB: Record<string, any> = {
  '7891000100103': { name: 'Iogurte Natural Nestlé', calories: 126, protein: 6.8, carbs: 9.1, fat: 7, portion: '1 pote (170g)' },
  '7894900011517': { name: 'Coca-Cola Zero', calories: 0, protein: 0, carbs: 0, fat: 0, portion: '1 lata (350ml)' },
  '7891000053508': { name: 'Biscoito Nesfit Integral', calories: 132, protein: 3, carbs: 20, fat: 4.5, portion: '3 biscoitos (30g)' },
  '7622300990732': { name: 'Chocolate Lacta Ao Leite', calories: 133, protein: 1.8, carbs: 14, fat: 7.8, portion: '4 quadradinhos (25g)' },
};

const FoodTracker: React.FC<FoodTrackerProps> = ({ state, addFood, removeFood }) => {
  const [mode, setMode] = useState<'search' | 'ai' | 'barcode' | 'manual'>('search');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedFoods, setAnalyzedFoods] = useState<any[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [scannedProduct, setScannedProduct] = useState<any | null>(null);
  const [scanError, setScanError] = useState<boolean>(false);
  const [permissionDenied, setPermissionDenied] = useState<boolean>(false);

  const today = new Date().toISOString().split('T')[0];
  const todaysLog = state.foodLog.filter(f => f.date === today);
  const totalCalories = todaysLog.reduce((acc, curr) => acc + curr.calories, 0);
  const calorieGoal = state.goal?.dailyCalories || 2000;
  const progressPercent = Math.min((totalCalories / calorieGoal) * 100, 100);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    if (mode === 'barcode') {
      startCamera();
    } else {
      stopCamera();
      setScannedProduct(null);
      setScanError(false);
      setPermissionDenied(false);
      if (mode !== 'ai') setAnalyzedFoods([]);
    }
  }, [mode]);

  const startCamera = async () => {
    setPermissionDenied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Erro ao acessar câmera:", err);
      setPermissionDenied(true);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  const simulateScan = () => {
    const keys = Object.keys(MOCK_BARCODE_DB);
    const randomKey = Math.random() > 0.2 
      ? keys[Math.floor(Math.random() * keys.length)] 
      : '0000000000000';

    const product = MOCK_BARCODE_DB[randomKey];

    if (product) {
      setScannedProduct(product);
      setScanError(false);
    } else {
      setScannedProduct(null);
      setScanError(true);
    }
  };

  const confirmScannedProduct = () => {
    if (scannedProduct) {
      addFood({
        id: Date.now().toString(),
        name: scannedProduct.name,
        calories: scannedProduct.calories,
        protein: scannedProduct.protein,
        carbs: scannedProduct.carbs,
        fat: scannedProduct.fat,
        portion: scannedProduct.portion,
        feeling: 'satisfeita',
        date: today,
        mealType: 'lanche',
        timestamp: Date.now()
      });
      setMode('search');
    }
  };

  const confirmAnalyzedFoods = () => {
    analyzedFoods.forEach((food) => {
        addFood({
            id: Date.now().toString() + Math.random(),
            name: food.name,
            calories: food.calories,
            protein: food.protein || 0,
            carbs: food.carbs || 0,
            fat: food.fat || 0,
            portion: food.portion || 'Porção estimada',
            feeling: 'satisfeita',
            date: today,
            mealType: 'almoco',
            timestamp: Date.now(),
            micronutrients: food.micronutrients
        });
    });
    setAnalyzedFoods([]);
    setMode('search');
  };

  const removeAnalyzedItem = (index: number) => {
    const newList = [...analyzedFoods];
    newList.splice(index, 1);
    setAnalyzedFoods(newList);
    if (newList.length === 0) setAnalyzedFoods([]);
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1024;
          const scaleSize = MAX_WIDTH / img.width;
          
          if (scaleSize < 1) {
             canvas.width = MAX_WIDTH;
             canvas.height = img.height * scaleSize;
          } else {
             canvas.width = img.width;
             canvas.height = img.height;
          }

          const ctx = canvas.getContext('2d');
          if (!ctx) {
             resolve(event.target?.result as string);
             return;
          }
          
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve(dataUrl.split(',')[1]);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsAnalyzing(true);
      try {
        const base64 = await compressImage(file);
        const result = await analyzeFoodImage(base64);
        if (result && result.items && Array.isArray(result.items)) {
          setAnalyzedFoods(result.items);
        } else {
          alert('Não consegui identificar a comida. Tente uma foto mais clara ou adicione manualmente.');
        }
      } catch (error) {
        console.error("Erro ao processar imagem:", error);
        alert("Ocorreu um erro ao processar sua foto. Tente novamente.");
      } finally {
        setIsAnalyzing(false);
        event.target.value = '';
      }
    }
  };

  const filteredFood = useMemo(() => {
    if (!debouncedTerm.trim()) {
      return brazilianFoodDatabase.slice(0, 10);
    }

    const normalize = (str: string) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const term = normalize(debouncedTerm);

    const results = [];

    for (const food of brazilianFoodDatabase) {
        const foodNameNorm = normalize(food.namePopular);
        let score = 0;

        if (foodNameNorm === term) score = 100;
        else if (foodNameNorm.startsWith(term)) score = 75;
        else if (foodNameNorm.includes(` ${term}`)) score = 50;
        else if (foodNameNorm.includes(term)) score = 10;

        if (score > 0) {
            score -= (food.namePopular.length * 0.05);
            results.push({ ...food, score });
        }
    }

    return results.sort((a, b) => b.score - a.score).slice(0, 30); 
  }, [debouncedTerm]);

  const analyzedTotalCalories = analyzedFoods.reduce((acc, curr) => acc + curr.calories, 0);
  const analyzedTotalProtein = analyzedFoods.reduce((acc, curr) => acc + (curr.protein || 0), 0);
  const analyzedTotalCarbs = analyzedFoods.reduce((acc, curr) => acc + (curr.carbs || 0), 0);
  const analyzedTotalFat = analyzedFoods.reduce((acc, curr) => acc + (curr.fat || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in pb-24">
      {/* Header Summary */}
      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 relative overflow-hidden">
         <div className="flex justify-between items-start mb-3 relative z-10">
            <div className="flex items-center gap-3">
               <div>
                  <h1 className="text-xl font-bold text-gray-800">Diário Alimentar</h1>
                  <p className="text-gray-400 text-xs mt-0.5">Registre suas refeições 🥗</p>
               </div>
               {/* Quick Action Camera Button */}
               <button 
                  onClick={() => setMode('ai')}
                  className={`p-2 rounded-xl border transition-all active:scale-90 flex items-center justify-center ${
                    mode === 'ai' 
                      ? 'bg-primary text-white border-primary shadow-lg shadow-green-100' 
                      : 'bg-primary/10 text-primary border-transparent hover:bg-primary hover:text-white'
                  }`}
                  title="Análise IA com Foto"
               >
                  <Camera size={18} />
               </button>
            </div>
            <div className="text-right">
               <span className="block text-2xl font-bold text-primary">{totalCalories}</span>
               <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">/ {calorieGoal} kcal</span>
            </div>
         </div>
         <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden relative z-10">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${progressPercent > 100 ? 'bg-red-500' : 'bg-primary'}`} 
              style={{ width: `${progressPercent}%` }}
            ></div>
         </div>
         <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -mr-4 -mt-4"></div>
      </div>

      {/* Mode Switcher */}
      <div className="bg-gray-100/80 p-1 rounded-2xl flex relative">
        {(['search', 'barcode', 'ai'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`
              flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 relative z-10
              ${mode === m ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}
            `}
          >
            {m === 'search' && <Search size={16} />}
            {m === 'barcode' && <ScanLine size={16} />}
            {m === 'ai' && <Camera size={16} />}
            <span className="capitalize">{m === 'ai' ? 'Foto IA' : m === 'barcode' ? 'Scanner' : 'Buscar'}</span>
          </button>
        ))}
      </div>

      {/* Dynamic Content Area */}
      <div className="min-h-[300px]">
        {mode === 'search' && (
          <div className="space-y-4 animate-slide-up">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
              <input 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="O que você comeu hoje?"
                className="w-full pl-12 pr-10 py-4 bg-white rounded-2xl border border-transparent focus:border-primary/20 shadow-sm outline-none text-gray-700 placeholder-gray-400 transition-all font-medium"
                autoFocus={!state.foodLog.length}
              />
              {searchTerm && (
                 <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1">
                    <X size={16} />
                 </button>
              )}
            </div>

            <div className="space-y-2">
              {filteredFood.length === 0 && debouncedTerm ? (
                 <div className="text-center py-10 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                    <Leaf className="mx-auto mb-2 opacity-20" size={32} />
                    <p className="text-sm">Nenhum alimento encontrado.</p>
                 </div>
              ) : (
                 filteredFood.map((food, idx) => (
                  <div 
                    key={idx} 
                    className="bg-white p-4 rounded-2xl flex justify-between items-center shadow-sm border border-gray-50 active:scale-[0.99] transition-all cursor-pointer group"
                    onClick={() => addFood({
                       id: Date.now().toString(),
                       name: food.namePopular,
                       calories: food.kcal100g,
                       protein: food.prot100g,
                       carbs: food.carb100g,
                       fat: food.fat100g,
                       portion: food.householdMeasures[0]?.label || '100g',
                       feeling: 'satisfeita',
                       date: today,
                       mealType: 'lanche',
                       timestamp: Date.now()
                     })}
                  >
                     <div className="flex items-center gap-3 overflow-hidden">
                       <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600 flex-shrink-0">
                          <Leaf size={18} />
                       </div>
                       <div className="min-w-0">
                         <h4 className="font-bold text-gray-800 text-sm truncate">{food.namePopular}</h4>
                         <p className="text-xs text-gray-400 font-medium">{food.householdMeasures[0]?.label || '100g'} • <span className="text-green-600">{food.kcal100g} kcal</span></p>
                       </div>
                     </div>
                     <button className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                       <Plus size={18} />
                     </button>
                  </div>
                 ))
              )}
            </div>
          </div>
        )}

        {mode === 'ai' && (
           <div className={`
              transition-all duration-300
              ${analyzedFoods.length > 0 
                ? 'bg-white rounded-[30px] border border-gray-100 shadow-lg overflow-hidden' 
                : 'bg-white p-6 rounded-[30px] border-2 border-dashed border-gray-200 text-center flex flex-col items-center justify-center min-h-[350px] gap-6'}
              animate-slide-up
           `}>
              {isAnalyzing ? (
                 <div className="flex flex-col items-center animate-fade-in my-auto">
                    <div className="relative">
                       <div className="w-16 h-16 border-4 border-gray-100 rounded-full"></div>
                       <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                       <Zap size={20} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" fill="currentColor" />
                    </div>
                    <p className="font-bold text-gray-700 mt-4">Analisando prato...</p>
                    <p className="text-xs text-gray-400">Identificando nutrientes</p>
                 </div>
              ) : analyzedFoods.length > 0 ? (
                <div className="w-full text-left animate-fade-in flex flex-col h-full">
                  <div className="p-6 pb-2 space-y-4">
                      <div className="flex justify-between items-start border-b border-gray-50 pb-4">
                          <div>
                            <h3 className="font-bold text-gray-800 text-lg leading-tight">Itens Identificados</h3>
                            <p className="text-xs text-gray-500 mt-1">{analyzedFoods.length} alimentos encontrados</p>
                          </div>
                          <div className="bg-green-50 text-green-700 font-bold px-3 py-1.5 rounded-xl text-sm shadow-sm whitespace-nowrap">
                            Total: {analyzedTotalCalories} kcal
                          </div>
                      </div>
                     
                     <div className="flex justify-between gap-2 bg-gray-50 p-3 rounded-2xl border border-gray-100">
                        <div className="text-center flex-1">
                           <span className="block font-bold text-gray-800 text-sm">{analyzedTotalProtein.toFixed(0)}g</span>
                           <span className="text-[10px] text-gray-400 uppercase font-bold">Prot</span>
                        </div>
                        <div className="w-px bg-gray-200"></div>
                        <div className="text-center flex-1">
                           <span className="block font-bold text-gray-800 text-sm">{analyzedTotalCarbs.toFixed(0)}g</span>
                           <span className="text-[10px] text-gray-400 uppercase font-bold">Carb</span>
                        </div>
                        <div className="w-px bg-gray-200"></div>
                        <div className="text-center flex-1">
                           <span className="block font-bold text-gray-800 text-sm">{analyzedTotalFat.toFixed(0)}g</span>
                           <span className="text-[10px] text-gray-400 uppercase font-bold">Gord</span>
                        </div>
                     </div>

                     <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                        {analyzedFoods.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-white border border-gray-100 p-3 rounded-xl shadow-sm">
                                <div>
                                    <p className="font-bold text-gray-800 text-sm">{item.name}</p>
                                    <p className="text-xs text-gray-500">{item.portion} • {item.calories} kcal</p>
                                </div>
                                <button 
                                    onClick={() => removeAnalyzedItem(idx)}
                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                     </div>
                  </div>

                  <div className="mt-auto p-4 bg-gray-50/50 border-t border-gray-100 flex gap-3">
                     <button 
                       onClick={() => setAnalyzedFoods([])}
                       className="flex-1 bg-white border border-gray-200 text-gray-600 py-3.5 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors"
                     >
                       Cancelar
                     </button>
                     <button 
                       onClick={confirmAnalyzedFoods}
                       className="flex-1 bg-primary text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-green-200 hover:bg-primary-dark transition-colors flex items-center justify-center gap-2"
                     >
                       <Check size={18} /> Confirmar Todos
                     </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-2">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-3 mx-auto">
                        <Camera size={32} />
                    </div>
                    <h3 className="font-bold text-gray-800 text-lg">Foto Inteligente</h3>
                    <p className="text-gray-400 text-xs px-4 mt-1 leading-relaxed">
                      A IA identifica todos os alimentos, porções e calorias do seu prato.
                    </p>
                  </div>
                  
                  <div className="w-full space-y-3">
                    <label className="w-full bg-gray-900 text-white p-4 rounded-xl font-bold text-sm shadow-lg cursor-pointer active:scale-95 transition-transform flex items-center justify-center gap-3">
                      <Camera size={18} />
                      <span>Usar Câmera</span>
                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                    </label>

                    <label className="w-full bg-white border border-gray-100 text-gray-700 p-4 rounded-xl font-bold text-sm cursor-pointer active:scale-95 transition-transform flex items-center justify-center gap-3 hover:bg-gray-50">
                      <ImageIcon size={18} />
                      <span>Abrir Galeria</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                </>
              )}
           </div>
        )}

        {mode === 'barcode' && (
          <div className="space-y-4 animate-slide-up">
            <div className="bg-black rounded-[24px] h-72 relative overflow-hidden flex items-center justify-center shadow-lg">
               {permissionDenied ? (
                 <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gray-900 text-white p-6 text-center">
                    <AlertCircle size={32} className="text-red-500 mb-2" />
                    <h4 className="font-bold mb-1">Acesso negado</h4>
                    <p className="text-xs text-gray-400 mb-4 px-2">A permissão da câmera foi negada ou bloqueada pelo navegador.</p>
                    <div className="flex gap-2">
                       <button onClick={() => setMode('search')} className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl text-xs font-bold transition-colors">Voltar</button>
                       <button onClick={startCamera} className="bg-primary text-white px-6 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg active:scale-95 transition-all">
                          <RefreshCcw size={14} /> Tentar Novamente
                       </button>
                    </div>
                 </div>
               ) : (
                 <>
                   <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover opacity-80" />
                   <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
                      <div className="w-64 h-40 border-2 border-white/40 rounded-2xl relative">
                         <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary -mt-1 -ml-1 rounded-tl-lg"></div>
                         <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary -mt-1 -mr-1 rounded-tr-lg"></div>
                         <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary -mb-1 -ml-1 rounded-bl-lg"></div>
                         <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary -mb-1 -mr-1 rounded-br-lg"></div>
                         {!scannedProduct && !scanError && (
                            <div className="w-full h-0.5 bg-red-500 shadow-[0_0_15px_rgba(255,0,0,0.8)] animate-pulse absolute top-1/2 -translate-y-1/2"></div>
                         )}
                      </div>
                   </div>
    
                   {!scannedProduct && !scanError && (
                     <button onClick={simulateScan} className="absolute bottom-6 z-20 bg-white/20 backdrop-blur-md border border-white/30 text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-lg active:scale-95 transition-transform flex items-center gap-2 hover:bg-white/30">
                       <ScanLine size={16} /> Simular Leitura
                     </button>
                   )}
    
                   {scannedProduct && (
                     <div className="absolute bottom-0 left-0 right-0 bg-white p-5 rounded-t-[24px] shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-30 animate-slide-up">
                        <div className="flex items-center gap-3 mb-4">
                           <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 flex-shrink-0">
                              <Check size={20} />
                           </div>
                           <div>
                              <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{scannedProduct.name}</h4>
                              <p className="text-xs text-gray-500">{scannedProduct.portion} • {scannedProduct.calories} kcal</p>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           <button onClick={() => setScannedProduct(null)} className="flex-1 py-3 text-gray-500 font-bold text-xs bg-gray-100 rounded-xl">Cancelar</button>
                           <button onClick={confirmScannedProduct} className="flex-1 py-3 bg-primary text-white font-bold text-xs rounded-xl shadow-lg">Adicionar</button>
                        </div>
                     </div>
                   )}
    
                   {scanError && (
                     <div className="absolute bottom-0 left-0 right-0 bg-white p-5 rounded-t-[24px] shadow-2xl z-30 animate-slide-up text-center">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-2">
                           <AlertCircle size={24} />
                        </div>
                        <h4 className="font-bold text-gray-800 text-sm mb-1">Produto não encontrado</h4>
                        <p className="text-xs text-gray-500 mb-4">O código não consta na base de dados.</p>
                        <div className="flex gap-2">
                           <button onClick={() => setScanError(false)} className="flex-1 py-3 text-gray-500 font-bold text-xs bg-gray-100 rounded-xl">Tentar Novamente</button>
                           <button onClick={() => setMode('search')} className="flex-1 py-3 bg-gray-900 text-white font-bold text-xs rounded-xl">Manual</button>
                        </div>
                     </div>
                   )}
                 </>
               )}
            </div>
          </div>
        )}
      </div>

      {/* Daily Log List */}
      <div className="space-y-4 pt-6 border-t border-gray-100">
        <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider ml-1">Registrados Hoje</h3>
        {todaysLog.length === 0 ? (
            <div className="text-center py-6 text-gray-300 text-xs italic">
                Nenhum alimento registrado hoje.
            </div>
        ) : (
            todaysLog.map((item) => (
            <div key={item.id} className="bg-white p-4 rounded-[20px] flex items-center justify-between shadow-sm border border-gray-50 hover:border-gray-100 transition-colors group">
                <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center flex-shrink-0">
                    <Leaf size={18} />
                </div>
                <div className="min-w-0">
                    <p className="font-bold text-gray-800 text-sm truncate">{item.name}</p>
                    <div className="flex gap-2 text-[10px] text-gray-400 font-medium">
                        <span>{item.calories} kcal</span>
                        <span>•</span>
                        <span>{item.portion}</span>
                    </div>
                </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <div className="text-[10px] font-bold text-gray-300">
                            {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>
                    {removeFood && (
                        <button 
                            onClick={() => removeFood(item.id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all active:scale-90"
                            title="Remover"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default FoodTracker;
