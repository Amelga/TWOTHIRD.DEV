
export enum ProgramType {
  DATA_ANALYTICS = 'Data Analytics',
  UX_DESIGN = 'UX Design',
  SOFTWARE_ENGINEERING = 'Software Engineering',
  IT_FUNDAMENTALS = 'Information Technology',
  WORKSHOP = 'Workshop'
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  type: 'video' | 'quiz' | 'lab' | 'reading';
  xp: number;
  completed: boolean;
  videoUrl?: string;
  content?: string;
  quizData?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface BootcampModule {
  id: string;
  title: string;
  description?: string;
  status: 'locked' | 'active' | 'completed';
  xpReward: number;
  milestone?: string;
  isFreePreview?: boolean;
  output?: string;
  lessons: Lesson[];
  progress: number;
  order_index?: number;
}

export interface Bootcamp {
  id: string;
  type: ProgramType;
  title: string;
  description: string;
  format: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  modules: BootcampModule[];
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  badges: Array<{ id: string; name: string; icon: string }>;
  readiness: number;
  scholarshipStatus: 'none' | 'pending' | 'approved';
  unlockedFreeTracks: string[];
}
