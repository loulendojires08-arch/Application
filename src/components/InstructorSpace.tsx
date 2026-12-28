import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, Lock } from 'lucide-react';
import { Category, Course, CourseLevel } from '../types/educonnect';
import { useAuth } from '../contexts/AuthContext';
import {
  createCourseRecord,
  deleteCourseRecord,
  fetchInstructorCourses,
  toggleCoursePublished,
} from '../services/educonnectService';

interface InstructorSpaceProps {
  categories: Category[];
  onCoursesChanged: () => Promise<void>;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function InstructorSpace({
  categories,
  onCoursesChanged,
  onOpenAuth,
}: InstructorSpaceProps) {
  const { user, profile, isInstructor, isAdmin } = useAuth();
  const canManageCourses = isInstructor || isAdmin;
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'developpement');
  const [level, setLevel] = useState<CourseLevel>('Débutant');
  const [durationHours, setDurationHours] = useState('8');
  const [lessonCount, setLessonCount] = useState('12');
  const [published, setPublished] = useState(true);

  const loadCourses = async () => {
    if (!user || !canManageCourses) {
      setMyCourses([]);
      return;
    }
    setLoading(true);
    try {
      const list = await fetchInstructorCourses(user.uid);
      setMyCourses(list);
    } catch {
      setMessage('Impossible de charger vos formations depuis Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [user?.uid, canManageCourses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !canManageCourses) return;
    if (title.trim().length < 3 || summary.trim().length < 10) {
      setMessage(
        'Le titre doit contenir au moins 3 caractères et le résumé au moins 10.'
      );
      return;
    }
    setSubmitting(true);
    setMessage(null);
    const chosenCat =
      categories.find((c) => c.id === categoryId) || categories[0];

    try {
      await createCourseRecord({
        title,
        summary,
        description,
        categoryId: chosenCat?.id || 'developpement',
        categoryName: chosenCat?.name || 'Développement',
        instructorId: user.uid,
        instructorName: profile?.displayName || user.displayName || 'Formateur',
        level,
        durationHours: Number(durationHours) || 1,
        lessonCount: Number(lessonCount) || 0,
        published,
      });
      setTitle('');
      setSummary('');
      setDescription('');
      setFormOpen(false);
      setMessage('Formation enregistrée dans Cloud Firestore.');
      await loadCourses();
      await onCoursesChanged();
    } catch {
      setMessage('Échec de la création de la formation dans Firestore.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (course: Course) => {
    try {
      await toggleCoursePublished(course.id, !course.published);
      await loadCourses();
      await onCoursesChanged();
    } catch {
      setMessage('Impossible de modifier le statut de publication.');
    }
  };

  const handleDelete = async (courseId: string) => {
    try {
      await deleteCourseRecord(courseId);
      await loadCourses();
      await onCoursesChanged();
    } catch {
      setMessage('Impossible de supprimer cette formation.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0369A1] mb-2">Espace formateur</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance mb-3">
            Créez et pilotez vos formations
          </h1>
          <p className="text-base text-[#475569] leading-relaxed">
            Publiez de nouvelles fiches dans le catalogue Cloud Firestore et
            préparez la structure des chapitres. L’ajout de vidéos et de PDF
            arrivera dans une version ultérieure.
          </p>
        </div>

        {canManageCourses && (
          <button
            type="button"
            onClick={() => setFormOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {formOpen ? 'Fermer le formulaire' : 'Nouvelle formation'}
          </button>
        )}
      </div>

      {!user && (
        <div className="mb-10 p-6 bg-white border border-[#E2E8F0] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#64748B] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-1">
                Aperçu en lecture seule
              </h2>
              <p className="text-sm text-[#475569]">
                Connectez-vous avec un compte disposant du rôle Formateur ou
                Administrateur pour créer et publier de vraies formations dans
                Firestore.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Se connecter
          </button>
        </div>
      )}

      {user && !canManageCourses && (
        <div className="mb-10 p-6 bg-white border border-[#E2E8F0] rounded-xl flex items-start gap-3">
          <Lock className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-1">
              Autorisation formateur requise
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Votre compte possède actuellement le rôle <strong>Étudiant</strong>.
              Pour éviter toute élévation de privilèges non autorisée, seul un
              administrateur peut vous attribuer le rôle Formateur depuis
              l’espace administrateur.
            </p>
          </div>
        </div>
      )}

      {message && (
        <div className="mb-6 p-4 bg-[#F0F9FF] border border-[#BAE6FD] rounded-lg text-sm text-[#0F172A]">
          {message}
        </div>
      )}

      {canManageCourses && formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8"
        >
          <h2 className="font-display text-xl font-bold text-[#0F172A] mb-6">
            Ajouter une formation au catalogue
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label
                htmlFor="course-title"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Titre de la formation
              </label>
              <input
                id="course-title"
                type="text"
                required
                minLength={3}
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Introduction à HTML, CSS et JavaScript"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="course-summary"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Résumé court (visible dans le catalogue)
              </label>
              <input
                id="course-summary"
                type="text"
                required
                minLength={10}
                maxLength={280}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Décrivez l’objectif principal en une ou deux phrases."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="course-desc"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Présentation détaillée (optionnelle)
              </label>
              <textarea
                id="course-desc"
                rows={4}
                maxLength={2500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Public cible, prérequis et compétences visées..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
              />
            </div>

            <div>
              <label
                htmlFor="course-cat"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Catégorie
              </label>
              <select
                id="course-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="course-level"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Niveau
              </label>
              <select
                id="course-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as CourseLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
              >
                <option value="Débutant">Débutant</option>
                <option value="Intermédiaire">Intermédiaire</option>
                <option value="Avancé">Avancé</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="course-duration"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Durée estimée (heures)
              </label>
              <input
                id="course-duration"
                type="number"
                min={1}
                max={500}
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
              />
            </div>

            <div>
              <label
                htmlFor="course-lessons"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Nombre de leçons prévues
              </label>
              <input
                id="course-lessons"
                type="number"
                min={0}
                max={500}
                value={lessonCount}
                onChange={(e) => setLessonCount(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1]"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2.5 pt-1">
              <input
                id="course-published"
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 accent-[#0369A1]"
              />
              <label htmlFor="course-published" className="text-sm text-[#475569]">
                Publier immédiatement dans le catalogue public
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Enregistrement...' : 'Enregistrer dans Firestore'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-5 py-2.5 text-sm font-medium text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Liste des formations du formateur */}
      <section>
        <div className="pb-4 border-b border-[#E2E8F0] mb-6 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">
            Mes formations créées
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#64748B]">
            {myCourses.length} élément{myCourses.length > 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-[#64748B]">Chargement des formations...</p>
        ) : myCourses.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
            <p className="text-sm text-[#475569]">
              {canManageCourses
                ? 'Vous n’avez pas encore créé de formation dans Cloud Firestore.'
                : 'Les formations créées par un formateur autorisé apparaîtront ici.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white border border-[#E2E8F0] rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] text-xs text-[#64748B]">
                <tr>
                  <th className="py-3.5 px-5 font-medium">Formation</th>
                  <th className="py-3.5 px-4 font-medium">Catégorie</th>
                  <th className="py-3.5 px-4 font-medium">Durée</th>
                  <th className="py-3.5 px-4 font-medium">Statut</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {myCourses.map((course) => (
                  <tr key={course.id}>
                    <td className="py-4 px-5 font-medium text-[#0F172A]">
                      {course.title}
                    </td>
                    <td className="py-4 px-4 text-[#475569]">{course.categoryName}</td>
                    <td className="py-4 px-4 font-mono tabular-nums text-[#475569]">
                      {course.durationHours} h
                    </td>
                    <td className="py-4 px-4 text-[#475569]">
                      {course.published ? 'Publiée' : 'Brouillon'}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggle(course)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-md cursor-pointer"
                        >
                          {course.published ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              Masquer
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              Publier
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={`Supprimer ${course.title}`}
                          onClick={() => handleDelete(course.id)}
                          className="inline-flex items-center justify-center w-8 h-8 text-[#991B1B] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
