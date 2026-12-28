import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle, FileText, Lock, PlayCircle, Award } from 'lucide-react';
import { Course, CourseModule, Enrollment } from '../types/educonnect';
import { fetchCourseModules, updateEnrollmentProgress } from '../services/educonnectService';
import { useAuth } from '../contexts/AuthContext';

interface CourseDetailViewProps {
  course: Course;
  enrollment?: Enrollment;
  onBack: () => void;
  onEnroll: (course: Course) => Promise<void>;
  onEnrollmentUpdated: (
    enrollmentId: string,
    completedLessonIds: string[],
    progressPercent: number,
    status: 'active' | 'completed'
  ) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function CourseDetailView({
  course,
  enrollment,
  onBack,
  onEnroll,
  onEnrollmentUpdated,
  onOpenAuth,
}: CourseDetailViewProps) {
  const { user, isInstructor } = useAuth();
  const [modules, setModules] = useState<CourseModule[]>(course.modules || []);
  const [loadingModules, setLoadingModules] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [savingLesson, setSavingLesson] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (course.source !== 'firestore') {
      setModules(course.modules || []);
      return;
    }
    let mounted = true;
    setLoadingModules(true);
    fetchCourseModules(course.id)
      .then((res) => {
        if (mounted) setModules(res);
      })
      .catch(() => {
        if (mounted) setModules([]);
      })
      .finally(() => {
        if (mounted) setLoadingModules(false);
      });
    return () => {
      mounted = false;
    };
  }, [course]);

  const handleEnrollClick = async () => {
    setFeedback(null);
    if (!user) {
      onOpenAuth('signup');
      return;
    }
    if (course.source !== 'firestore') {
      setFeedback(
        'Cette fiche fait partie du catalogue d’aperçu local. Connectez-vous en administrateur pour initialiser le catalogue dans Cloud Firestore et activer les inscriptions.'
      );
      return;
    }
    setEnrolling(true);
    try {
      await onEnroll(course);
      setFeedback('Inscription enregistrée dans votre espace étudiant.');
    } catch {
      setFeedback('Impossible d’enregistrer votre inscription pour le moment.');
    } finally {
      setEnrolling(false);
    }
  };

  const toggleLessonComplete = async (lessonKey: string) => {
    if (!enrollment || enrollment.status === 'completed') return;
    setSavingLesson(lessonKey);
    setFeedback(null);
    const current = new Set(enrollment.completedLessonIds);
    if (current.has(lessonKey)) {
      current.delete(lessonKey);
    } else {
      current.add(lessonKey);
    }
    const nextIds = Array.from(current);
    const total = Math.max(
      course.lessonCount || 1,
      modules.reduce((acc, m) => acc + m.lessonTitles.length, 0) || 1
    );
    try {
      const updated = await updateEnrollmentProgress({
        enrollmentId: enrollment.id,
        completedLessonIds: nextIds,
        totalLessons: total,
      });
      onEnrollmentUpdated(
        enrollment.id,
        nextIds,
        updated.progressPercent,
        updated.status
      );
    } catch {
      setFeedback('La progression n’a pas pu être sauvegardée.');
    } finally {
      setSavingLesson(null);
    }
  };

  const displayModules =
    modules.length > 0
      ? modules
      : [
          {
            id: 'mod-apercu',
            title: '01. Programme en préparation',
            summary:
              'La structure des chapitres est prête dans Cloud Firestore (/courses/{id}/modules).',
            order: 1,
            lessonTitles: ['Introduction et objectifs pédagogiques'],
          },
        ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour au catalogue
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Colonne principale */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] mb-3">
            <span className="font-medium text-[#0369A1]">{course.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{course.level}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{course.durationHours} h</span>
            <span aria-hidden="true">·</span>
            <span>
              {course.source === 'firestore' ? 'Synchronisé Firestore' : 'Aperçu local'}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] leading-tight text-balance mb-4">
            {course.title}
          </h1>

          <p className="text-base sm:text-lg text-[#475569] leading-relaxed mb-8 max-w-2xl">
            {course.description || course.summary}
          </p>

          {course.imageUrl && !imageFailed && (
            <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#F1F5F9] border border-[#E2E8F0] mb-10">
              <img
                src={course.imageUrl}
                alt={course.title}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Chapitres et leçons */}
          <section className="mb-12">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#E2E8F0] mb-6">
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                Chapitres et leçons
              </h2>
              <span className="text-xs font-mono tabular-nums text-[#64748B]">
                {course.lessonCount} leçons prévues
              </span>
            </div>

            {loadingModules ? (
              <p className="text-sm text-[#64748B]">Chargement des chapitres...</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] border-b border-[#E2E8F0]">
                {displayModules.map((mod) => (
                  <div key={mod.id} className="py-5">
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {mod.title}
                    </h3>
                    {mod.summary && (
                      <p className="text-sm text-[#475569] mt-1 mb-4">{mod.summary}</p>
                    )}
                    <ul className="space-y-2">
                      {mod.lessonTitles.map((title, idx) => {
                        const lessonKey = `${mod.id}_${idx}`;
                        const done = Boolean(
                          enrollment?.completedLessonIds.includes(lessonKey)
                        );
                        const canCheck =
                          Boolean(enrollment) &&
                          course.source === 'firestore' &&
                          enrollment?.status !== 'completed';
                        return (
                          <li
                            key={lessonKey}
                            className="flex items-center justify-between gap-3 py-2 text-sm"
                          >
                            <button
                              type="button"
                              disabled={!canCheck || savingLesson === lessonKey}
                              onClick={() => toggleLessonComplete(lessonKey)}
                              className={`flex items-center gap-3 text-left flex-1 ${
                                canCheck
                                  ? 'cursor-pointer hover:text-[#0369A1]'
                                  : 'cursor-default'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-[#94A3B8] shrink-0" />
                              )}
                              <span
                                className={
                                  done ? 'text-[#0F172A] font-medium' : 'text-[#475569]'
                                }
                              >
                                {title}
                              </span>
                            </button>
                            <span className="text-xs text-[#64748B] whitespace-nowrap shrink-0">
                              {done ? 'Terminée' : 'À venir'}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Modules pédagogiques prévus pour les prochaines versions */}
          <section>
            <h2 className="font-display text-xl font-bold text-[#0F172A] mb-4">
              Ressources pédagogiques prévues
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl">
                <PlayCircle className="w-5 h-5 text-[#64748B] mb-3" strokeWidth={1.6} />
                <h3 className="text-sm font-semibold text-[#0F172A] mb-1">
                  Vidéos de cours
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Lecteur vidéo prévu dans une prochaine version (non actif pour l’instant).
                </p>
              </div>
              <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl">
                <FileText className="w-5 h-5 text-[#64748B] mb-3" strokeWidth={1.6} />
                <h3 className="text-sm font-semibold text-[#0F172A] mb-1">
                  Documents PDF & Quiz
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Fiches téléchargeables et évaluations automatisées à venir.
                </p>
              </div>
              <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl">
                <Award className="w-5 h-5 text-[#64748B] mb-3" strokeWidth={1.6} />
                <h3 className="text-sm font-semibold text-[#0F172A] mb-1">
                  Certificat de réussite
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Génération de certificat prévue après validation des quiz.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Panneau d'action latéral */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-white border border-[#E2E8F0] rounded-xl p-6">
          <p className="text-xs text-[#64748B] mb-1">Formateur</p>
          <p className="text-base font-semibold text-[#0F172A] mb-5">
            {course.instructorName}
          </p>

          <dl className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] text-sm mb-6">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">Niveau</dt>
              <dd className="font-medium text-[#0F172A]">{course.level}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">Durée estimée</dt>
              <dd className="font-mono tabular-nums text-[#0F172A]">
                {course.durationHours} heures
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">Leçons</dt>
              <dd className="font-mono tabular-nums text-[#0F172A]">
                {course.lessonCount}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">Tarif</dt>
              <dd className="font-medium text-[#047857]">Gratuit</dd>
            </div>
          </dl>

          {enrollment ? (
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[#0F172A]">
                  {enrollment.status === 'completed'
                    ? 'Formation terminée'
                    : 'Inscription active'}
                </span>
                <span className="font-mono tabular-nums text-[#0369A1]">
                  {enrollment.progressPercent} %
                </span>
              </div>
              <div className="h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-[#0369A1] transition-all duration-200"
                  style={{ width: `${enrollment.progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Cochez les leçons ci-contre pour sauvegarder votre progression
                dans Cloud Firestore.
              </p>
            </div>
          ) : isInstructor ? (
            <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] leading-relaxed">
              Vous êtes connecté en tant que <strong>Formateur</strong>. Pour
              vous inscrire à une formation et suivre une progression, ouvrez un
              compte étudiant distinct.
            </div>
          ) : (
            <button
              type="button"
              disabled={enrolling}
              onClick={handleEnrollClick}
              className="w-full min-h-[46px] px-4 py-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {!user
                ? 'Se connecter pour s’inscrire'
                : enrolling
                  ? 'Inscription en cours...'
                  : course.source === 'firestore'
                    ? 'S’inscrire gratuitement'
                    : 'Aperçu uniquement (non synchronisé)'}
            </button>
          )}

          {course.source !== 'firestore' && (
            <p className="mt-3 text-xs text-[#64748B] flex items-start gap-2 leading-relaxed">
              <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Cette fiche est affichée à titre de démonstration tant que le
                catalogue n’a pas été initialisé dans Firestore.
              </span>
            </p>
          )}

          {feedback && (
            <p className="mt-4 text-xs text-[#0F172A] bg-[#F0F9FF] border border-[#BAE6FD] rounded-lg p-3 leading-relaxed">
              {feedback}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
