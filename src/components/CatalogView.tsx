import { useState } from 'react';
import { Search } from 'lucide-react';
import { Category, Course, CourseLevel, Enrollment } from '../types/educonnect';
import { CourseCard } from './CourseCard';

interface CatalogViewProps {
  courses: Course[];
  categories: Category[];
  enrollments: Enrollment[];
  initialCategoryId: string;
  hasFirestoreCourses: boolean;
  onSelectCourse: (course: Course) => void;
}

export function CatalogView({
  courses,
  categories,
  enrollments,
  initialCategoryId,
  hasFirestoreCourses,
  onSelectCourse,
}: CatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId || 'all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | CourseLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCourses = courses.filter((course) => {
    const matchCategory =
      selectedCategory === 'all' || course.categoryId === selectedCategory;
    const matchLevel = selectedLevel === 'all' || course.level === selectedLevel;
    const matchQuery =
      !normalizedQuery ||
      course.title.toLowerCase().includes(normalizedQuery) ||
      course.summary.toLowerCase().includes(normalizedQuery) ||
      course.categoryName.toLowerCase().includes(normalizedQuery) ||
      course.instructorName.toLowerCase().includes(normalizedQuery);
    return matchCategory && matchLevel && matchQuery;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-medium text-[#0369A1] mb-2">Catalogue</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] mb-3">
          Toutes les formations
        </h1>
        <p className="text-base text-[#475569] leading-relaxed">
          Filtrez par domaine, niveau ou mot-clé pour trouver le parcours qui
          correspond à vos objectifs.
        </p>
        {!hasFirestoreCourses && (
          <p className="text-xs text-[#64748B] mt-2">
            Catalogue d’aperçu affiché tant que les données n’ont pas été
            initialisées dans Cloud Firestore.
          </p>
        )}
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une formation, une catégorie ou un formateur..."
              aria-label="Rechercher une formation"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1] focus:bg-white"
            />
          </div>
          <div className="md:col-span-4">
            <select
              aria-label="Filtrer par niveau"
              value={selectedLevel}
              onChange={(e) =>
                setSelectedLevel(e.target.value as 'all' | CourseLevel)
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
            >
              <option value="all">Tous les niveaux</option>
              <option value="Débutant">Débutant</option>
              <option value="Intermédiaire">Intermédiaire</option>
              <option value="Avancé">Avancé</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#0369A1] text-white'
                : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Toutes ({courses.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#0369A1] text-white'
                  : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-[#64748B] mb-5 tabular-nums">
        {filteredCourses.length} formation{filteredCourses.length > 1 ? 's' : ''}{' '}
        affichée{filteredCourses.length > 1 ? 's' : ''}
      </p>

      {filteredCourses.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
          <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-2">
            Aucune formation ne correspond à votre recherche
          </h2>
          <p className="text-sm text-[#475569] mb-5">
            Essayez d’effacer vos filtres ou d’utiliser un autre mot-clé.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedLevel('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-sm font-semibold text-[#0F172A] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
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
      )}
    </div>
  );
}
