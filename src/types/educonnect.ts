export type UserRole = 'student' | 'instructor' | 'admin';

export type CourseLevel = 'Débutant' | 'Intermédiaire' | 'Avancé';

export interface UserPublicProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  bio?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  order: number;
  courseCount?: number;
}

/**
 * Structure évolutive prévue pour les prochaines versions :
 * - vidéos et documents pédagogiques (videoUrl, resourceUrls)
 * - quiz et évaluations (quizId, passingScore)
 * - suivi de progression granulaire par leçon
 */
export interface LessonOutline {
  id: string;
  title: string;
  durationMinutes: number;
  type: 'lecture' | 'video' | 'document' | 'quiz';
  plannedMediaReady: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  summary?: string;
  order: number;
  lessonTitles: string[];
  lessons?: LessonOutline[];
}

export interface Course {
  id: string;
  title: string;
  summary: string;
  description?: string;
  categoryId: string;
  categoryName: string;
  instructorId: string;
  instructorName: string;
  level: CourseLevel;
  durationHours: number;
  lessonCount: number;
  published: boolean;
  imageUrl?: string;
  modules?: CourseModule[];
  /** Indique si le cours provient de Cloud Firestore ou du catalogue d'aperçu local */
  source: 'firestore' | 'preview';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  courseTitle: string;
  status: 'active' | 'completed';
  progressPercent: number;
  completedLessonIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

/** Modèle préparé pour la future génération de certificats PDF */
export interface CertificateTemplate {
  id: string;
  enrollmentId: string;
  courseTitle: string;
  studentName: string;
  issuedAt: string | null;
  status: 'upcoming';
}

export type AppRoute =
  | 'home'
  | 'catalog'
  | 'course-detail'
  | 'student'
  | 'instructor'
  | 'admin';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
