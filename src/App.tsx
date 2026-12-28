import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthGate } from './components/AuthGate';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { CourseDetailView } from './components/CourseDetailView';
import { SpaceTabs } from './components/SpaceTabs';
import { StudentSpace } from './components/StudentSpace';
import { InstructorSpace } from './components/InstructorSpace';
import { AdminSpace } from './components/AdminSpace';
import { INITIAL_CATEGORIES, PREVIEW_COURSES } from './data/catalog';
import {
  enrollInCourse,
  fetchCategories,
  fetchPublishedCourses,
  fetchStudentEnrollments,
} from './services/educonnectService';
import { AppRoute, Category, Course, Enrollment } from './types/educonnect';

function EduConnectShell() {
  const {
    user,
    profile,
    authReady,
    isAdmin,
    isInstructor,
    isStudent,
    roleNotice,
    clearRoleNotice,
  } = useAuth();

  const [route, setRoute] = useState<AppRoute>('home');
  const [catalogCategory, setCatalogCategory] = useState<string>('all');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [firestoreCourses, setFirestoreCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const loadCatalog = useCallback(async () => {
    if (!user) return;
    try {
      const [liveCourses, liveCategories] = await Promise.all([
        fetchPublishedCourses(),
        fetchCategories(),
      ]);
      setFirestoreCourses(liveCourses);
      if (liveCategories.length > 0) {
        setCategories(liveCategories);
      }
    } catch {
      // Conserve le catalogue d'aperçu si la base n'est pas encore initialisée.
    }
  }, [user]);

  useEffect(() => {
    if (!authReady || !user) return;
    loadCatalog();
  }, [authReady, user, loadCatalog]);

  // Charge les inscriptions uniquement pour les comptes étudiant ou administrateur
  useEffect(() => {
    if (!authReady || !user || isInstructor) {
      setEnrollments([]);
      return;
    }
    let mounted = true;
    fetchStudentEnrollments(user.uid)
      .then((list) => {
        if (mounted) setEnrollments(list);
      })
      .catch(() => {
        if (mounted) setEnrollments([]);
      });
    return () => {
      mounted = false;
    };
  }, [authReady, user?.uid, isInstructor]);

  // Verrouillage strict de la route selon le rôle du compte connecté
  useEffect(() => {
    if (!authReady || !user || !profile) return;
    if (isStudent && (route === 'instructor' || route === 'admin')) {
      setRoute('student');
    } else if (isInstructor && (route === 'student' || route === 'admin')) {
      setRoute('instructor');
    }
  }, [authReady, user, profile, isStudent, isInstructor, route]);

  // Destination initiale adaptée au rôle dès la connexion
  useEffect(() => {
    if (!authReady || !user || !profile) return;
    if (isAdmin) {
      setRoute((prev) => (prev === 'home' ? 'admin' : prev));
    } else if (isInstructor) {
      setRoute((prev) =>
        prev === 'home' || prev === 'student' || prev === 'admin'
          ? 'instructor'
          : prev
      );
    }
  }, [authReady, user?.uid, profile?.role, isAdmin, isInstructor]);

  // Écran de chargement pendant la vérification Firebase Auth
  if (!authReady || (user && !profile)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="text-center">
          <p className="font-display text-2xl font-bold text-[#0F172A] mb-2">
            EduConnect
          </p>
          <p className="text-sm text-[#64748B]">Vérification de votre compte...</p>
        </div>
      </div>
    );
  }

  // Portail d'authentification obligatoire avant d'accéder à l'application
  if (!user) {
    return <AuthGate />;
  }

  const displayedCourses =
    firestoreCourses.length > 0 ? firestoreCourses : PREVIEW_COURSES;

  const canAccessRoute = (nextRoute: AppRoute): AppRoute => {
    if (isAdmin) return nextRoute;
    if (isInstructor) {
      if (nextRoute === 'student' || nextRoute === 'admin') return 'instructor';
      return nextRoute;
    }
    if (nextRoute === 'instructor' || nextRoute === 'admin') return 'student';
    return nextRoute;
  };

  const handleNavigate = (nextRoute: AppRoute, anchorId?: string) => {
    const safeRoute = canAccessRoute(nextRoute);
    setRoute(safeRoute);
    if (anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setRoute('course-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (categoryId: string) => {
    setCatalogCategory(categoryId);
    setRoute('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnroll = async (course: Course) => {
    if (!user || isInstructor) return;
    const created = await enrollInCourse({
      studentId: user.uid,
      courseId: course.id,
      courseTitle: course.title,
    });
    setEnrollments((prev) => [
      created,
      ...prev.filter((item) => item.id !== created.id),
    ]);
  };

  const handleEnrollmentUpdated = (
    enrollmentId: string,
    completedLessonIds: string[],
    progressPercent: number,
    status: 'active' | 'completed'
  ) => {
    setEnrollments((prev) =>
      prev.map((item) =>
        item.id === enrollmentId
          ? { ...item, completedLessonIds, progressPercent, status }
          : item
      )
    );
  };

  const safeRoute = canAccessRoute(route);
  const isSpaceRoute =
    safeRoute === 'student' ||
    safeRoute === 'instructor' ||
    safeRoute === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar route={safeRoute} onNavigate={handleNavigate} />

      {roleNotice && (
        <div className="bg-[#FFFBEB] border-b border-[#FDE68A]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-start justify-between gap-4 text-sm text-[#92400E]">
            <p className="leading-relaxed">{roleNotice}</p>
            <button
              type="button"
              aria-label="Fermer l’avertissement"
              onClick={clearRoleNotice}
              className="p-1 text-[#92400E] hover:bg-[#FEF3C7] rounded cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {isSpaceRoute && (
        <SpaceTabs
          active={safeRoute}
          onChange={(r) => handleNavigate(r)}
        />
      )}

      <main className="flex-1">
        {safeRoute === 'home' && (
          <HomeView
            courses={displayedCourses}
            categories={categories}
            enrollments={enrollments}
            hasFirestoreCourses={firestoreCourses.length > 0}
            onNavigate={handleNavigate}
            onSelectCategory={handleSelectCategory}
            onSelectCourse={handleSelectCourse}
            onOpenAuth={() => {}}
          />
        )}

        {safeRoute === 'catalog' && (
          <CatalogView
            key={catalogCategory}
            courses={displayedCourses}
            categories={categories}
            enrollments={enrollments}
            initialCategoryId={catalogCategory}
            hasFirestoreCourses={firestoreCourses.length > 0}
            onSelectCourse={handleSelectCourse}
          />
        )}

        {safeRoute === 'course-detail' && selectedCourse && (
          <CourseDetailView
            course={selectedCourse}
            enrollment={enrollments.find(
              (e) => e.courseId === selectedCourse.id
            )}
            onBack={() => handleNavigate('catalog')}
            onEnroll={handleEnroll}
            onEnrollmentUpdated={handleEnrollmentUpdated}
            onOpenAuth={() => {}}
          />
        )}

        {safeRoute === 'student' && !isInstructor && (
          <StudentSpace
            courses={displayedCourses}
            enrollments={enrollments}
            onNavigate={handleNavigate}
            onSelectCourse={handleSelectCourse}
            onOpenAuth={() => {}}
          />
        )}

        {safeRoute === 'instructor' && (isInstructor || isAdmin) && (
          <InstructorSpace
            categories={categories}
            onCoursesChanged={loadCatalog}
            onOpenAuth={() => {}}
          />
        )}

        {safeRoute === 'admin' && isAdmin && (
          <AdminSpace
            onCoursesChanged={loadCatalog}
            onOpenAuth={() => {}}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <EduConnectShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
