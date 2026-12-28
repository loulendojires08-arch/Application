import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  Category,
  Course,
  CourseLevel,
  CourseModule,
  Enrollment,
  ID_PATTERN,
  UserPublicProfile,
  UserRole,
} from '../types/educonnect';
import { INITIAL_CATEGORIES, PREVIEW_COURSES } from '../data/catalog';

function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  if (!cleaned || !ID_PATTERN.test(cleaned)) {
    return `${fallbackPrefix}-${Date.now()}`;
  }
  return cleaned;
}

export async function ensureUserDocuments(params: {
  uid: string;
  displayName: string;
  email: string;
  emailVerified: boolean;
  photoURL?: string | null;
  requestedRole?: 'student' | 'instructor';
}): Promise<UserPublicProfile> {
  const userPath = `users/${params.uid}`;
  const privatePath = `users/${params.uid}/private/info`;

  try {
    const userRef = doc(db, 'users', params.uid);
    const snap = await getDoc(userRef);

    const isOwnerAdmin =
      params.emailVerified && params.email === BOOTSTRAPPED_ADMIN_EMAIL;

    if (snap.exists()) {
      const data = snap.data() as UserPublicProfile;
      return {
        uid: data.uid,
        displayName: data.displayName,
        photoURL: data.photoURL,
        role: isOwnerAdmin ? 'admin' : data.role,
        bio: data.bio,
      };
    }

    const initialRole: UserRole = isOwnerAdmin
      ? 'admin'
      : params.requestedRole === 'instructor'
        ? 'instructor'
        : 'student';

    const safeName = (params.displayName || 'Utilisateur EduConnect')
      .trim()
      .slice(0, 100);
    const safePhoto = params.photoURL ? params.photoURL.slice(0, 500) : '';

    const publicPayload: Record<string, unknown> = {
      uid: params.uid,
      displayName: safeName,
      role: initialRole,
      bio: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (safePhoto) {
      publicPayload.photoURL = safePhoto;
    }

    await setDoc(userRef, publicPayload);

    if (params.emailVerified && params.email) {
      const privateRef = doc(db, 'users', params.uid, 'private', 'info');
      await setDoc(privateRef, {
        uid: params.uid,
        email: params.email.slice(0, 200),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      uid: params.uid,
      displayName: safeName,
      photoURL: safePhoto || undefined,
      role: initialRole,
      bio: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} | ${privatePath}`);
  }
}

export async function fetchPublishedCourses(): Promise<Course[]> {
  try {
    const q = query(
      collection(db, 'courses'),
      where('published', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        summary: String(data.summary || ''),
        description: data.description ? String(data.description) : undefined,
        categoryId: String(data.categoryId || 'developpement'),
        categoryName: String(data.categoryName || 'Général'),
        instructorId: String(data.instructorId || ''),
        instructorName: String(data.instructorName || 'Formateur'),
        level: (data.level as CourseLevel) || 'Débutant',
        durationHours: Number(data.durationHours) || 1,
        lessonCount: Number(data.lessonCount) || 0,
        published: Boolean(data.published),
        imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
        source: 'firestore',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function fetchInstructorCourses(instructorId: string): Promise<Course[]> {
  try {
    const q = query(
      collection(db, 'courses'),
      where('instructorId', '==', instructorId),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        summary: String(data.summary || ''),
        description: data.description ? String(data.description) : undefined,
        categoryId: String(data.categoryId || 'developpement'),
        categoryName: String(data.categoryName || 'Général'),
        instructorId: String(data.instructorId || ''),
        instructorName: String(data.instructorName || 'Formateur'),
        level: (data.level as CourseLevel) || 'Débutant',
        durationHours: Number(data.durationHours) || 1,
        lessonCount: Number(data.lessonCount) || 0,
        published: Boolean(data.published),
        imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
        source: 'firestore',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function fetchAllCoursesForAdmin(): Promise<Course[]> {
  try {
    const q = query(collection(db, 'courses'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        summary: String(data.summary || ''),
        description: data.description ? String(data.description) : undefined,
        categoryId: String(data.categoryId || 'developpement'),
        categoryName: String(data.categoryName || 'Général'),
        instructorId: String(data.instructorId || ''),
        instructorName: String(data.instructorName || 'Formateur'),
        level: (data.level as CourseLevel) || 'Débutant',
        durationHours: Number(data.durationHours) || 1,
        lessonCount: Number(data.lessonCount) || 0,
        published: Boolean(data.published),
        imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
        source: 'firestore',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, 'categories'), limit(20));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        description: data.description ? String(data.description) : '',
        order: Number(data.order) || 0,
      };
    });
    return items.sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchCourseModules(courseId: string): Promise<CourseModule[]> {
  const path = `courses/${courseId}/modules`;
  try {
    const q = query(collection(db, 'courses', courseId, 'modules'), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          summary: data.summary ? String(data.summary) : '',
          order: Number(data.order) || 0,
          lessonTitles: Array.isArray(data.lessonTitles)
            ? data.lessonTitles.map(String)
            : [],
        };
      })
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCourseRecord(input: {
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
}): Promise<string> {
  const courseId = `${sanitizeId(input.title, 'cours')}-${Math.floor(Date.now() % 100000)}`;
  const path = `courses/${courseId}`;
  try {
    const payload: Record<string, unknown> = {
      title: input.title.trim().slice(0, 140),
      summary: input.summary.trim().slice(0, 280),
      description: (input.description || '').trim().slice(0, 2500),
      categoryId: sanitizeId(input.categoryId, 'cat').slice(0, 64),
      categoryName: input.categoryName.trim().slice(0, 80),
      instructorId: input.instructorId,
      instructorName: input.instructorName.trim().slice(0, 100),
      level: input.level,
      durationHours: Math.max(1, Math.min(500, Number(input.durationHours) || 1)),
      lessonCount: Math.max(0, Math.min(500, Math.round(Number(input.lessonCount) || 0))),
      published: input.published,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'courses', courseId), payload);
    return courseId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleCoursePublished(
  courseId: string,
  published: boolean
): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await updateDoc(doc(db, 'courses', courseId), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCourseRecord(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function enrollInCourse(params: {
  studentId: string;
  courseId: string;
  courseTitle: string;
}): Promise<Enrollment> {
  const enrollmentId = `${params.studentId}_${params.courseId}`.slice(0, 128);
  const path = `enrollments/${enrollmentId}`;
  try {
    await setDoc(doc(db, 'enrollments', enrollmentId), {
      studentId: params.studentId,
      courseId: params.courseId,
      courseTitle: params.courseTitle.trim().slice(0, 140),
      status: 'active',
      progressPercent: 0,
      completedLessonIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: enrollmentId,
      studentId: params.studentId,
      courseId: params.courseId,
      courseTitle: params.courseTitle.trim().slice(0, 140),
      status: 'active',
      progressPercent: 0,
      completedLessonIds: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchStudentEnrollments(studentId: string): Promise<Enrollment[]> {
  try {
    const q = query(
      collection(db, 'enrollments'),
      where('studentId', '==', studentId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        studentId: String(data.studentId || ''),
        courseId: String(data.courseId || ''),
        courseTitle: String(data.courseTitle || ''),
        status: data.status === 'completed' ? 'completed' : 'active',
        progressPercent: Number(data.progressPercent) || 0,
        completedLessonIds: Array.isArray(data.completedLessonIds)
          ? data.completedLessonIds.map(String)
          : [],
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enrollments');
  }
}

export async function updateEnrollmentProgress(params: {
  enrollmentId: string;
  completedLessonIds: string[];
  totalLessons: number;
}): Promise<{ progressPercent: number; status: 'active' | 'completed' }> {
  const path = `enrollments/${params.enrollmentId}`;
  const unique = Array.from(new Set(params.completedLessonIds)).slice(0, 100);
  const safeTotal = Math.max(1, params.totalLessons);
  const progressPercent = Math.min(100, Math.round((unique.length / safeTotal) * 100));
  const status: 'active' | 'completed' = progressPercent >= 100 ? 'completed' : 'active';

  try {
    await updateDoc(doc(db, 'enrollments', params.enrollmentId), {
      completedLessonIds: unique,
      progressPercent,
      status,
      updatedAt: serverTimestamp(),
    });
    return { progressPercent, status };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAdminUsers(): Promise<UserPublicProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || 'Utilisateur'),
        photoURL: data.photoURL ? String(data.photoURL) : undefined,
        role: (data.role as UserRole) || 'student',
        bio: data.bio ? String(data.bio) : '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateUserRole(uid: string, role: UserRole): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAdminCounts(): Promise<{
  users: number;
  courses: number;
  enrollments: number;
}> {
  try {
    const [u, c, e] = await Promise.all([
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'courses')),
      getCountFromServer(collection(db, 'enrollments')),
    ]);
    return {
      users: u.data().count,
      courses: c.data().count,
      enrollments: e.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'counts');
  }
}

/**
 * Action explicite réservée à l'administrateur pour initialiser le catalogue de départ
 * dans Cloud Firestore (6 catégories + 4 formations = 10 documents max).
 */
export async function seedInitialCatalog(adminUid: string, adminName: string): Promise<void> {
  try {
    const batch = writeBatch(db);

    for (const cat of INITIAL_CATEGORIES.slice(0, 6)) {
      batch.set(doc(db, 'categories', cat.id), {
        id: cat.id,
        name: cat.name,
        description: (cat.description || '').slice(0, 300),
        order: cat.order,
        updatedAt: serverTimestamp(),
      });
    }

    for (const course of PREVIEW_COURSES.slice(0, 4)) {
      const payload: Record<string, unknown> = {
        title: course.title.slice(0, 140),
        summary: course.summary.slice(0, 280),
        description: (course.description || '').slice(0, 2500),
        categoryId: course.categoryId,
        categoryName: course.categoryName,
        instructorId: adminUid,
        instructorName: adminName.slice(0, 100),
        level: course.level,
        durationHours: course.durationHours,
        lessonCount: course.lessonCount,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (course.imageUrl) {
        payload.imageUrl = course.imageUrl;
      }
      batch.set(doc(db, 'courses', course.id), payload);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-catalog');
  }
}
