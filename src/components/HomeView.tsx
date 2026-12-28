import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AppRoute, Category, Course, Enrollment } from '../types/educonnect';
import { HERO_IMAGE, PLATFORM_ROADMAP } from '../data/catalog';
import { CourseCard } from './CourseCard';
import { useAuth } from '../contexts/AuthContext';

interface HomeViewProps {
  courses: Course[];
  categories: Category[];
  enrollments: Enrollment[];
  hasFirestoreCourses: boolean;
  onNavigate: (route: AppRoute) => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectCourse: (course: Course) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function HomeView({
  courses,
  categories,
  enrollments,
  hasFirestoreCourses,
  onNavigate,
  onSelectCategory,
  onSelectCourse,
}: HomeViewProps) {
  const { isAdmin, isInstructor } = useAuth();
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filtered =
    selectedFilter === 'all'
      ? courses.slice(0, 6)
      : courses.filter((c) => c.categoryId === selectedFilter).slice(0, 6);

  const allSpaces: {
    index: string;
    title: string;
    description: string;
    cta: string;
    route: AppRoute;
  }[] = [
    {
      index: '01.',
      title: 'Espace étudiant',
      description:
        'Explorez les formations, inscrivez-vous en un clic et suivez votre avancement par leçon depuis un téléphone Android ou un ordinateur.',
      cta: 'Ouvrir mon espace étudiant',
      route: 'student',
    },
    {
      index: '02.',
      title: 'Espace formateur',
      description:
        'Créez, organisez et publiez vos fiches de cours dans Cloud Firestore avec une structure évolutive prête pour les vidéos et quiz.',
      cta: 'Ouvrir l’espace formateur',
      route: 'instructor',
    },
    {
      index: '03.',
      title: 'Espace administrateur',
      description:
        'Gérez les rôles utilisateurs, supervisez le catalogue publié et initialisez les données de base de la plateforme en toute sécurité.',
      cta: 'Ouvrir l’espace administrateur',
      route: 'admin',
    },
  ];

  const spaces = isAdmin
    ? allSpaces
    : isInstructor
      ? allSpaces.filter((s) => s.route === 'instructor')
      : allSpaces.filter((s) => s.route === 'student');

  return (
    <div>
      {/* 1. Hero éditorial en deux colonnes équilibrées */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#0369A1] mb-3">
                Plateforme de formation en ligne
              </p>
              <h1
                className="font-display font-bold text-[#0F172A] tracking-tight leading-[1.1] text-balance mb-5"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)' }}
              >
                Apprenez et transmettez sur une plateforme claire et moderne
              </h1>
              <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl mb-8">
                EduConnect réunit étudiants, formateurs et administrateurs dans
                un environnement fluide, rapide sur mobile Android et adossé à
                Firebase Authentication et Cloud Firestore.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      isAdmin ? 'admin' : isInstructor ? 'instructor' : 'student'
                    )
                  }
                  className="min-h-[46px] px-6 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isAdmin
                    ? 'Ouvrir l’espace administrateur'
                    : isInstructor
                      ? 'Gérer mes formations'
                      : 'Accéder à mon espace'}
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-1.5 min-h-[46px] px-3 py-2.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explorer le catalogue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[360px] rounded-xl overflow-hidden bg-[#F1F5F9] border border-[#E2E8F0]">
                {!heroImageFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Étudiants collaborant sur une formation en ligne EduConnect"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-end p-8 bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0]">
                    <p className="font-display text-2xl font-bold text-[#0F172A]">
                      EduConnect
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bandeau de repères pleine largeur sous le split */}
          <div className="mt-12 pt-8 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <p className="font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                3 espaces
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                Étudiant, formateur et administrateur
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {categories.length} catégories
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                Compétences numériques et métiers
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#0F172A]">
                Offre gratuite
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                Firebase Spark sans carte bancaire
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#0F172A]">
                Mobile Android
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                Interface tactile responsive
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Présentation de la plateforme et des trois espaces */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#0369A1] mb-2">
            Présentation de la plateforme
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] text-balance mb-3">
            Une organisation simple autour de trois rôles complémentaires
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            Chaque espace répond à des besoins précis avec des droits d’accès
            contrôlés par les règles de sécurité Cloud Firestore.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-8 lg:gap-12 ${
            spaces.length === 3 ? 'md:grid-cols-3' : 'max-w-xl'
          }`}
        >
          {spaces.map((space) => (
            <div
              key={space.route}
              className="flex flex-col pt-6 border-t border-[#CBD5E1]"
            >
              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                <span className="text-[#0369A1] mr-2 font-mono text-base font-medium">
                  {space.index}
                </span>
                {space.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed mb-6 flex-1">
                {space.description}
              </p>
              <button
                type="button"
                onClick={() => onNavigate(space.route)}
                className="self-start inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#075985] cursor-pointer"
              >
                {space.cta}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Catégories de formations */}
      <section
        id="categories"
        className="bg-white border-y border-[#E2E8F0] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#0369A1] mb-2">
                Catégories
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                Domaines de formation
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] whitespace-nowrap cursor-pointer"
            >
              Tout afficher
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E2E8F0]">
            {categories.map((cat) => {
              const count = courses.filter((c) => c.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="text-left p-6 border-r border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
                >
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <h3 className="font-display text-lg font-semibold text-[#0F172A] group-hover:text-[#0369A1] transition-colors">
                      {cat.name}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-[#64748B] shrink-0">
                      {count} cours
                    </span>
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {cat.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Catalogue de formations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[#0369A1] mb-2">
              Catalogue de formations
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Parcours disponibles
            </h2>
            {!hasFirestoreCourses && (
              <p className="text-xs text-[#64748B] mt-1.5">
                Aperçu local affiché en attendant l’initialisation du catalogue
                dans Cloud Firestore par un administrateur.
              </p>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filtrer par catégorie"
            className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg overflow-x-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedFilter === 'all'}
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFilter === 'all'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Toutes
            </button>
            {categories.slice(0, 4).map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedFilter === cat.id}
                onClick={() => setSelectedFilter(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedFilter === cat.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const enrollment = enrollments.find((e) => e.courseId === course.id);
            return (
              <CourseCard
                key={course.id}
                course={course}
                onSelect={onSelectCourse}
                enrolled={Boolean(enrollment)}
                progressPercent={enrollment?.progressPercent || 0}
              />
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="px-6 py-2.5 text-sm font-semibold text-[#0F172A] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
          >
            Voir tout le catalogue
          </button>
        </div>
      </section>

      {/* 5. État réel de la plateforme et feuille de route */}
      <section className="bg-white border-t border-[#E2E8F0] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-[#0369A1] mb-2">
              Architecture évolutive
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] text-balance mb-3">
              Ce qui est prêt aujourd’hui et ce qui arrive ensuite
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Cette première version repose uniquement sur des services gratuits
              et présente de façon transparente les fonctionnalités actives et
              celles préparées pour les prochaines étapes.
            </p>
          </div>

          <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {PLATFORM_ROADMAP.map((item) => (
              <div
                key={item.step}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <div className="md:col-span-4 flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-[#64748B]">
                    {item.step}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#0F172A]">
                    {item.title}
                  </h3>
                </div>
                <p className="md:col-span-6 text-sm text-[#475569] leading-relaxed">
                  {item.detail}
                </p>
                <div className="md:col-span-2 md:text-right">
                  <span
                    className={`text-xs font-medium ${
                      item.ready ? 'text-[#047857]' : 'text-[#64748B]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
