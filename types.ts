
export interface Goal {
  currentWeight: number;
  targetWeight: number;
  days: number;
  type: GoalType;
  startDate: string;
  dailyCalories: number;
  dailyWater: number; // ml
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface Micronutrients {
  vitaminC: number;
  iron: number;
  calcium: number;
  potassium: number;
  magnesium: number;
}

export type PrepMethod = 'cru' | 'cozido' | 'grelhado' | 'assado' | 'frito' | 'refogado';
export type DataSource = 'TACO' | 'TBCA' | 'USDA' | 'AI_ADAPTIVE';

export interface HouseholdMeasure {
  unit: string;
  grams: number;
  label: string; // Ex: "1 colher de sopa"
}

export interface FoodItem {
  id: string;
  name: string;
  technicalName?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sodium?: number;
  portion: string; 
  portionWeight?: number; // em gramas
  prepMethod?: PrepMethod;
  source?: DataSource;
  aiConfidence?: number; // Layer 3: %
  feeling: 'satisfeita' | 'nao_satisfez' | 'mal' | 'arrependida';
  date: string;
  mealType: 'cafe' | 'almoco' | 'jantar' | 'lanche';
  timestamp: number;
  micronutrients?: Micronutrients;
  visualTags?: string[];
}

export interface DatabaseFood {
  id: string;
  namePopular: string;
  nameScientific?: string;
  category: string;
  prepMethod: PrepMethod;
  source: DataSource;
  kcal100g: number;
  carb100g: number;
  prot100g: number;
  fat100g: number;
  fiber100g: number;
  sodium100g: number;
  householdMeasures: HouseholdMeasure[];
  visualTags: string[];
  synonyms: string[];
}

export interface WorkoutDay {
  id: string;
  dayName: string;
  focus: 'quadriceps' | 'posterior' | 'gluteos' | 'inferiores' | 'superiores' | 'cardio' | 'descanso';
  completed: boolean;
  exercises: { name: string; sets: number; reps: string }[];
}

export interface DailyStats {
  date: string;
  steps: number;
  caloriesBurned: number;
  waterIntake: number; // ml
  fastingHours: number;
  mood?: 'happy' | 'neutral' | 'sad';
  micronutrients?: Micronutrients;
  totalFiber?: number;
  totalSodium?: number;
  notifiedGoals?: {
    calories: boolean;
    protein: boolean;
    water: boolean;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Comment {
  id: string;
  postId: string;
  author: string;
  authorId?: string; // Novo campo para rastreamento
  avatar: string;
  content: string;
  timestamp: number;
  likes: number;
  isLiked: boolean;
  replies: Comment[];
}

export interface Post {
  id: string;
  author: string;
  authorId?: string;
  avatar: string;
  content: string;
  image?: string;
  video?: string;
  likes: number;
  commentsCount: number;
  comments: Comment[];
  timestamp: number;
  isLiked: boolean;
  isSaved: boolean;
  category?: string;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'mention' | 'follow' | 'system' | 'achievement';
  message: string;
  timestamp: number;
  read: boolean;
  fromUser?: string;
}

export interface FastingState {
  isActive: boolean;
  startTime: number | null;
  targetDuration: number;
  mode: 'rabbit' | 'fox' | 'lion' | 'custom';
  history: { date: string; duration: number; completed: boolean }[];
}

export interface Reminder {
  id: string;
  title: string;
  time: string;
  active: boolean;
  type: 'water' | 'meal' | 'workout';
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  dateUnlocked?: number;
  color: string;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatar: string;
  points: number;
  rank: number;
  isCurrentUser: boolean;
}

export type UnitSystem = 'metric' | 'imperial';
export type Gender = 'male' | 'female' | 'prefer_not_to_say';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type GoalType = 'lose_weight' | 'gain_muscle' | 'define' | 'condition' | 'maintain' | 'reduce_measurements' | 'healthy_lifestyle';
export type HealthCondition = 'hypertension' | 'diabetes' | 'joints' | 'heart' | 'none' | 'other';
export type Allergy = 'lactose' | 'gluten' | 'peanuts' | 'eggs' | 'seafood' | 'none' | 'other';
export type DietStyle = 'normal' | 'vegetarian' | 'vegan' | 'low_carb' | 'high_protein' | 'flexible';
export type SleepDuration = 'less_5' | '5_6' | '6_7' | '7_8' | 'more_8';
export type SleepQuality = 'bad' | 'average' | 'good';
export type DisciplineLevel = 'low' | 'medium' | 'high';
export type MotivationType = 'quotes' | 'videos' | 'workouts' | 'recipes' | 'reminders';

export interface User {
  name: string;
  email?: string;
  password?: string;
  age: number;
  gender: Gender;
  weight: number;
  height: number;
  unitSystem: UnitSystem;
  activityLevel: ActivityLevel;
  sports: boolean;
  sportsType?: string;
  otherSport?: string;
  goalType: GoalType;
  targetWeight?: number;
  deadline?: number;
  conditions: HealthCondition[];
  allergies: Allergy[];
  otherCondition?: string;
  otherAllergy?: string;
  dietStyle: DietStyle;
  dietPreferences?: string[];
  waterConsumption: 'low' | 'medium' | 'high';
  alcoholConsumption: 'never' | 'sometimes' | 'frequent';
  sleepHours: SleepDuration;
  sleepQuality: SleepQuality;
  discipline: DisciplineLevel;
  motivation: MotivationType[];
  likesNotifications: boolean;
  onboardingCompleted: boolean;
  allowLocalStorage: boolean;
  autoPersonalization: boolean;
  avatar?: string;
  points: number;
  level: number;
  badges: Badge[];
  lastLogin: number;
  following: string[];
}

export interface AppState {
  user: User;
  goal: Goal | null;
  foodLog: FoodItem[];
  workoutPlan: WorkoutDay[];
  dailyStats: Record<string, DailyStats>;
  fasting: FastingState;
  communityPosts: Post[];
  notifications: Notification[];
  reminders: Reminder[];
  settings: {
    notifications: boolean;
    unitSystem: UnitSystem;
  };
  integrations: {
    googleFit: boolean;
    appleHealth: boolean;
    fitbit: boolean;
    samsungHealth: boolean;
    garmin: boolean;
    strava: boolean;
    xiaomi: boolean;
    appleWatch: boolean;
    lastSync?: number;
  };
}

export enum Tab {
  DASHBOARD = 'Dashboard',
  META = 'Meta',
  ALIMENTACAO = 'Alimentação',
  TREINOS = 'Treinos',
  CALORIX = 'Calorix',
  NUTRIONLINE = 'NutriOnline',
  JEJUM = 'Jejum',
  COMUNIDADE = 'Comunidade',
  PERFIL = 'Perfil',
  LOJA = 'Loja',
  ONBOARDING = 'Onboarding',
  RANKING = 'Conquistas',
  CALENDARIO = 'Calendário',
  INTEGRACOES = 'Integrações'
}
