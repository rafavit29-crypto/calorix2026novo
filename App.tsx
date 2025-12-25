
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Goals from './components/Goals';
import FoodTracker from './components/FoodTracker';
import WorkoutPlanner from './components/WorkoutPlanner';
import MemberArea from './components/MemberArea';
import NutriChat from './components/NutriChat';
import FastingTimer from './components/FastingTimer';
import Community from './components/Community';
import Onboarding from './components/Onboarding';
import Gamification from './components/Gamification';
import CalendarHistory from './components/CalendarHistory';
import Integrations from './components/Integrations'; 
import ProfileView from './components/ProfileView';
import ToastSystem, { Toast } from './components/ToastSystem';
import Login from './components/Login';
import ProfileModal from './components/ProfileModal';
import { AppState, Tab, FoodItem, Goal, Post, Micronutrients, Reminder, DailyStats, User, Notification, Badge, WorkoutDay, Comment } from './types';
import { generateGoal } from './utils/calculations';

const INITIAL_PLAN = [
  { id: '1', dayName: 'Segunda', focus: 'quadriceps', completed: false, exercises: [{ name: 'Agachamento', sets: 4, reps: '12' }] },
  { id: '2', dayName: 'Terça', focus: 'superiores', completed: false, exercises: [{ name: 'Supino', sets: 3, reps: '15' }] },
  { id: '3', dayName: 'Quarta', focus: 'gluteos', completed: false, exercises: [{ name: 'Elev. Pélvica', sets: 4, reps: '12' }] },
  { id: '4', dayName: 'Quinta', focus: 'posterior', completed: false, exercises: [{ name: 'Stiff', sets: 4, reps: '12' }] },
  { id: '5', dayName: 'Sexta', focus: 'inferiores', completed: false, exercises: [{ name: 'Afundo', sets: 3, reps: '12' }] },
  { id: '6', dayName: 'Sábado', focus: 'cardio', completed: false, exercises: [{ name: 'Esteira', sets: 1, reps: '30min' }] },
  { id: '7', dayName: 'Domingo', focus: 'descanso', completed: true, exercises: [] },
];

const MOCK_POSTS: Post[] = [
  { 
    id: '1', author: 'Eu', authorId: 'me', avatar: '👤', 
    content: 'Pessoal, consegui bater minha meta de jejum de 16h hoje! Estou muito feliz! 💪', 
    likes: 12, commentsCount: 1, 
    comments: [
      { id: 'c1', postId: '1', author: 'Mariana', authorId: 'u2', avatar: '👤', content: 'Parabéns!!', timestamp: Date.now(), likes: 2, isLiked: false, replies: [] }
    ], 
    timestamp: Date.now(), isLiked: false, isSaved: false, category: 'motivation' 
  },
];

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'like', message: 'Alguém curtiu seu post.', timestamp: Date.now() - 100000, read: false, fromUser: 'Beatriz Costa' },
];

const INITIAL_BADGES: Badge[] = [
  { id: 'b1', name: 'Iniciante', description: 'Criou sua conta', icon: 'Star', unlocked: true, color: 'bg-blue-400' },
  { id: 'b2', name: 'Foco Total', description: 'Registrou 1ª refeição', icon: 'Utensils', unlocked: false, color: 'bg-green-400' },
  { id: 'b3', name: 'Hidratação', description: 'Bebeu 2L de água', icon: 'Droplets', unlocked: false, color: 'bg-blue-500' },
  { id: 'b4', name: 'Fitness', description: 'Completou 1º treino', icon: 'Dumbbell', unlocked: false, color: 'bg-orange-400' },
  { id: 'b5', name: 'Social', description: 'Fez 1º post', icon: 'MessageCircle', unlocked: false, color: 'bg-pink-400' },
  { id: 'b6', name: 'Elite', description: 'Atingiu Nível 5', icon: 'Crown', unlocked: false, color: 'bg-purple-500' },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => localStorage.getItem('calorix_auth') === 'true');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const saveTimeoutRef = useRef<number | null>(null);
  
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('calorix_super_state_v7'); 
      if (saved) return JSON.parse(saved);
    } catch (e) { console.error("Restore failed", e); }
    
    return {
      user: { 
        name: '', email: '', age: 0, gender: 'female', weight: 0, height: 0, unitSystem: 'metric',
        activityLevel: 'sedentary', sports: false, goalType: 'lose_weight',
        conditions: [], allergies: [], dietStyle: 'normal', waterConsumption: 'medium',
        alcoholConsumption: 'sometimes', sleepHours: '6_7', sleepQuality: 'average',
        discipline: 'medium', motivation: [], likesNotifications: true,
        allowLocalStorage: true, autoPersonalization: true, onboardingCompleted: false, 
        points: 0, level: 1, badges: INITIAL_BADGES, lastLogin: Date.now(), following: []
      },
      goal: null, foodLog: [], workoutPlan: INITIAL_PLAN, dailyStats: {},
      fasting: { isActive: false, startTime: null, targetDuration: 12, mode: 'rabbit', history: [] },
      communityPosts: MOCK_POSTS, notifications: MOCK_NOTIFICATIONS, reminders: [],
      settings: { notifications: true, unitSystem: 'metric' },
      integrations: { 
        googleFit: false, appleHealth: false, fitbit: false, samsungHealth: false, 
        garmin: false, strava: false, xiaomi: false, appleWatch: false 
      }
    };
  });

  useEffect(() => {
    if (!state.user.allowLocalStorage) return;
    if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = window.setTimeout(() => {
      localStorage.setItem('calorix_super_state_v7', JSON.stringify(state));
    }, 1000);
    return () => {
      if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    };
  }, [state]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const lastLoginDay = new Date(state.user.lastLogin).toISOString().split('T')[0];
    if (today !== lastLoginDay) {
      setState(prev => ({ ...prev, user: { ...prev.user, lastLogin: Date.now() }}));
    }
  }, []);

  const handleLogin = (data: { name?: string; email: string }) => {
    setIsAuthenticated(true);
    localStorage.setItem('calorix_auth', 'true');
    if (data.name && !state.user.name) {
        setState(prev => ({ ...prev, user: { ...prev.user, name: data.name!, email: data.email } }));
    }
  };

  const showToast = (message: string, type: 'success' | 'warning' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 8000);
  };

  const toggleIntegration = (key: keyof AppState['integrations']) => {
    setState(prev => {
      const currentVal = prev.integrations[key];
      const newState = {
        ...prev,
        integrations: {
          ...prev.integrations,
          [key]: !currentVal
        }
      };
      return newState;
    });
    const providerName = key.replace(/([A-Z])/g, ' $1').trim();
    showToast(`${providerName} ${!state.integrations[key] ? 'conectado' : 'desconectado'}!`, 'info');
  };

  const syncNow = () => {
    setState(prev => ({
      ...prev,
      integrations: {
        ...prev.integrations,
        lastSync: Date.now()
      }
    }));
    showToast('Dados sincronizados com sucesso!', 'success');
  };

  const updateDailyStats = (date: string, data: Partial<DailyStats>) => {
    setState(prev => {
        const current = prev.dailyStats[date] || { 
            date: date, steps: 0, caloriesBurned: 0, waterIntake: 0, fastingHours: 0,
            micronutrients: { vitaminC: 0, iron: 0, calcium: 0, potassium: 0, magnesium: 0 }
        };
        return { ...prev, dailyStats: { ...prev.dailyStats, [date]: { ...current, ...data } } };
    });
  };

  const addFood = (items: FoodItem | FoodItem[]) => {
    const foodItems = Array.isArray(items) ? items : [items];
    const today = new Date().toISOString().split('T')[0];

    setState(prev => {
      const stats = prev.dailyStats[today] || { 
        date: today, steps: 0, caloriesBurned: 0, waterIntake: 0, fastingHours: 0, 
        micronutrients: { vitaminC: 0, iron: 0, calcium: 0, potassium: 0, magnesium: 0 } 
      };
      
      const newMicros = { ...(stats.micronutrients || { vitaminC: 0, iron: 0, calcium: 0, potassium: 0, magnesium: 0 }) };
      
      foodItems.forEach(item => {
        if (item.micronutrients) {
          newMicros.vitaminC += (item.micronutrients.vitaminC || 0);
          newMicros.iron += (item.micronutrients.iron || 0);
          newMicros.calcium += (item.micronutrients.calcium || 0);
          newMicros.potassium += (item.micronutrients.potassium || 0);
          newMicros.magnesium += (item.micronutrients.magnesium || 0);
        }
      });

      return {
        ...prev,
        foodLog: [...foodItems, ...prev.foodLog],
        dailyStats: { ...prev.dailyStats, [today]: { ...stats, micronutrients: newMicros } }
      };
    });
    
    showToast('Registrado!', 'success');
  };

  const editFood = (updatedItem: FoodItem) => {
    setState(prev => ({ ...prev, foodLog: prev.foodLog.map(f => f.id === updatedItem.id ? updatedItem : f) }));
  };

  const removeFood = (foodId: string) => {
    setState(prev => ({ ...prev, foodLog: prev.foodLog.filter(f => f.id !== foodId) }));
    showToast('Item removido.', 'info');
  };

  const toggleWorkout = (dayId: string) => {
    setState(prev => ({ ...prev, workoutPlan: prev.workoutPlan.map(d => d.id === dayId ? { ...d, completed: !d.completed } : d) }));
  };

  const updateStats = (steps: number, calories: number) => {
    const today = new Date().toISOString().split('T')[0];
    updateDailyStats(today, { 
        steps: (state.dailyStats[today]?.steps || 0) + steps,
        caloriesBurned: (state.dailyStats[today]?.caloriesBurned || 0) + calories
    });
  };

  const updateProfile = (userData: User, newGoal: Goal | null) => {
    setState(prev => {
        const newAvatar = userData.avatar || '👤';
        const newName = userData.name || 'Eu';
        
        const updatedPosts = prev.communityPosts.map(post => {
          let p = { ...post };
          if (p.authorId === 'me') {
            p.avatar = newAvatar;
            p.author = newName;
          }
          
          p.comments = p.comments.map(comment => {
            if (comment.authorId === 'me') {
              return { ...comment, avatar: newAvatar, author: newName };
            }
            return comment;
          });
          
          return p;
        });

        return { 
          ...prev, 
          user: userData, 
          goal: newGoal,
          communityPosts: updatedPosts
        };
    });
    showToast('Perfil atualizado!', 'success');
  };

  const toggleLike = (postId: string) => {
    setState(prev => ({
      ...prev,
      communityPosts: prev.communityPosts.map(p => {
        if (p.id === postId) {
          const isLiked = !p.isLiked;
          return {
            ...p,
            isLiked,
            likes: isLiked ? p.likes + 1 : p.likes - 1
          };
        }
        return p;
      })
    }));
  };

  const toggleSave = (postId: string) => {
    setState(prev => ({
      ...prev,
      communityPosts: prev.communityPosts.map(p => 
        p.id === postId ? { ...p, isSaved: !p.isSaved } : p
      )
    }));
    showToast('Post salvo!', 'info');
  };

  const toggleFollow = (userId: string) => {
    if (userId === 'me') return;
    setState(prev => {
      const isFollowing = prev.user.following.includes(userId);
      const newFollowing = isFollowing 
        ? prev.user.following.filter(id => id !== userId)
        : [...prev.user.following, userId];
      return {
        ...prev,
        user: { ...prev.user, following: newFollowing }
      };
    });
  };

  const createPost = (content: string, media?: { type: 'image' | 'video', data: string }, category?: string) => {
    const newPost: Post = {
      id: Date.now().toString(),
      author: state.user.name || 'Eu',
      authorId: 'me',
      avatar: state.user.avatar || '👤',
      content,
      image: media?.type === 'image' ? media.data : undefined,
      video: media?.type === 'video' ? media.data : undefined,
      likes: 0,
      commentsCount: 0,
      comments: [],
      timestamp: Date.now(),
      isLiked: false,
      isSaved: false,
      category: category || 'motivation'
    };
    setState(prev => ({
      ...prev,
      communityPosts: [newPost, ...prev.communityPosts],
      user: { ...prev.user, points: prev.user.points + 20 }
    }));
    showToast('Post publicado!', 'success');
  };

  const deletePost = (postId: string) => {
    setState(prev => ({
      ...prev,
      communityPosts: prev.communityPosts.filter(p => p.id !== postId)
    }));
    showToast('Post removido.', 'info');
  };

  const addComment = (postId: string, content: string) => {
    const newComment: Comment = {
      id: Date.now().toString(),
      postId,
      author: state.user.name || 'Eu',
      authorId: 'me',
      avatar: state.user.avatar || '👤',
      content,
      timestamp: Date.now(),
      likes: 0,
      isLiked: false,
      replies: []
    };
    setState(prev => ({
      ...prev,
      communityPosts: prev.communityPosts.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [...p.comments, newComment],
            commentsCount: p.commentsCount + 1
          };
        }
        return p;
      })
    }));
    showToast('Comentário enviado!', 'success');
  };

  const deleteComment = (postId: string, commentId: string) => {
    setState(prev => ({
      ...prev,
      communityPosts: prev.communityPosts.map(p => {
        if (p.id === postId) {
          const filterComments = (comments: Comment[]): Comment[] => {
            return comments
              .filter(c => c.id !== commentId)
              .map(c => ({
                ...c,
                replies: filterComments(c.replies || [])
              }));
          };
          const newComments = filterComments(p.comments);
          const countTotal = (comments: Comment[]): number => {
            return comments.reduce((acc, c) => acc + 1 + countTotal(c.replies || []), 0);
          };
          return {
            ...p,
            comments: newComments,
            commentsCount: countTotal(newComments)
          };
        }
        return p;
      })
    }));
    showToast('Comentário removido.', 'info');
  };

  if (!isAuthenticated) return <><ToastSystem toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} /><Login onLogin={handleLogin} /></>;

  if (!state.user.onboardingCompleted) {
    return <Onboarding finish={(userData) => {
          const goal = generateGoal(userData.weight, userData.height, userData.age, userData.gender, userData.activityLevel, userData.sports, userData.goalType, userData.targetWeight, userData.deadline);
          setState(prev => ({ ...prev, user: { ...prev.user, ...userData, onboardingCompleted: true }, goal }));
        }} />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} notifications={state.notifications} user={state.user}>
      <ToastSystem toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
      
      <ProfileModal 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
        user={state.user} 
        currentGoal={state.goal} 
        onSave={updateProfile} 
      />

      {activeTab === Tab.DASHBOARD && <Dashboard state={state} setActiveTab={setActiveTab} addFood={addFood} editFood={editFood} removeFood={removeFood} updateProfile={updateProfile} setReminders={(r) => setState(prev => ({...prev, reminders: r}))} />}
      {activeTab === Tab.CALENDARIO && <CalendarHistory state={state} />}
      {activeTab === Tab.META && <Goals state={state} updateGoal={(g) => setState(prev => ({...prev, goal: g}))} />}
      {activeTab === Tab.ALIMENTACAO && <FoodTracker state={state} addFood={addFood} removeFood={removeFood} />}
      {activeTab === Tab.TREINOS && <WorkoutPlanner state={state} toggleWorkout={toggleWorkout} updateStats={updateStats} />}
      {activeTab === Tab.JEJUM && <FastingTimer state={state} updateFasting={(a, s, m, d) => setState(prev => ({...prev, fasting: {...prev.fasting, isActive: a, startTime: s, mode: m, targetDuration: d || prev.fasting.targetDuration}}))} addWater={(a) => updateDailyStats(new Date().toISOString().split('T')[0], {waterIntake: (state.dailyStats[new Date().toISOString().split('T')[0]]?.waterIntake || 0) + a})} />}
      {activeTab === Tab.RANKING && <Gamification state={state} />}
      {activeTab === Tab.CALORIX && <MemberArea />}
      {activeTab === Tab.COMUNIDADE && (
        <Community 
          state={state} 
          toggleLike={toggleLike} 
          createPost={createPost} 
          deletePost={deletePost}
          addComment={addComment} 
          deleteComment={deleteComment}
          toggleSave={toggleSave} 
          reportPost={(id) => showToast('Denúncia recebida.', 'info')} 
          toggleFollow={toggleFollow} 
          user={state.user}
          onEditProfile={() => setIsProfileModalOpen(true)}
        />
      )}
      {activeTab === Tab.NUTRIONLINE && <NutriChat />}
      {activeTab === Tab.INTEGRACOES && <Integrations state={state} toggleIntegration={toggleIntegration} syncNow={syncNow} />}
      {activeTab === Tab.PERFIL && <ProfileView state={state} updateProfile={updateProfile} />}
    </Layout>
  );
};

export default App;
