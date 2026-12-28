import { Award, BookOpen, CheckSquare, ArrowRight } from 'lucide-react';
import { AppRoute, Course, Enrollment } from '../types/educonnect';
import { useAuth } from '../contexts/AuthContext';

interface StudentSpaceProps {
  courses: Course[];
  enrollments: Enrollment[];
  onNavigate: (route: AppRoute) => void;
  onSelectCourse: (course: Course) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function StudentSpace({
  courses,
  enrollments,
  onNavigate,
  onSelectCourse,
  onOpenAuth,
}: StudentSpaceProps) {
  const { user } = useAuth();

  const completedCount = enrollments.filter((e) => e.status === 'completed').length;
  const averageProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((acc, e) => acc + e.progressPercent, 0) /
            enrollments.length
        )
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-medium text-[#0369A1] mb-2">Espace étudiant</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance mb-3">
          Votre parcours d’apprentissage
        </h1>
        <p className="text-base text-[#475569] leading-relaxed">
          Retrouvez vos inscriptions enregistrées dans Cloud Firestore, suivez
          votre avancement par leçon et préparez vos futures évaluations.
        </p>
      </div>

      {!user && (
        <div className="mb-10 p-6 bg-white border border-[#E2E8F0] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-1">
              Connectez-vous pour enregistrer vos formations
            </h2>
            <p className="text-sm text-[#475569]">
              En mode visiteur, vous pouvez parcourir l’interface de l’espace
              étudiant. La sauvegarde de votre progression nécessite un compte
              Firebase.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Créer un compte
          </button>
        </div>
      )}

      {/* Indicateurs sobres sur une ligne */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <p className="text-xs text-[#64748B] mb-2">Formations inscrites</p>
          <p className="font-display text-3xl font-bold tabular-nums text-[#0F172A]">
            {user ? enrollments.length : 0}
          </p>
          <p className="text-xs text-[#64748B] mt-2">
            {user ? 'Synchronisées avec Firestore' : 'Connexion requise'}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <p className="text-xs text-[#64748B] mb-2">Progression moyenne</p>
          <p className="font-display text-3xl font-bold tabular-nums text-[#0F172A]">
            {user ? `${averageProgress} %` : '—'}
          </p>
          <p className="text-xs text-[#64748B] mt-2">
            Basée sur les leçons validées
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <p className="text-xs text-[#64748B] mb-2">Formations terminées</p>
          <p className="font-display text-3xl font-bold tabular-nums text-[#0F172A]">
            {user ? completedCount : 0}
          </p>
          <p className="text-xs text-[#64748B] mt-2">
            Certificats PDF prévus ultérieurement
          </p>
        </div>
      </div>

      {/* Mes inscriptions */}
      <section className="mb-12">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] mb-6">
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">
            Mes formations en cours
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-sm font-medium text-[#0369A1] hover:text-[#075985] cursor-pointer whitespace-nowrap"
          >
            Parcourir le catalogue
          </button>
        </div>

        {enrollments.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
            <BookOpen className="w-8 h-8 text-[#94A3B8] mx-auto mb-3" strokeWidth={1.5} />
            <h3 className="font-display text-lg font-semibold text-[#0F172A] mb-1">
              Aucune inscription enregistrée
            </h3>
            <p className="text-sm text-[#475569] max-w-md mx-auto mb-6">
              Choisissez une formation publiée dans le catalogue pour démarrer
              votre suivi de progression.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors cursor-pointer"
            >
              Explorer le catalogue
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0] bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            {enrollments.map((enrollment) => {
              const linkedCourse = courses.find((c) => c.id === enrollment.courseId);
              return (
                <div
                  key={enrollment.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1">
                      <span>
                        {enrollment.status === 'completed' ? 'Terminée' : 'En cours'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#0369A1]">
                        {enrollment.progressPercent} %
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#0F172A] truncate">
                      {enrollment.courseTitle}
                    </h3>
                    <div className="mt-3 h-1.5 w-full max-w-sm bg-[#F1F5F9] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0369A1]"
                        style={{ width: `${enrollment.progressPercent}%` }}
                      />
                    </div>
                  </div>
                  {linkedCourse && (
                    <button
                      type="button"
                      onClick={() => onSelectCourse(linkedCourse)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0F172A] border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Reprendre
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modules prévus ultérieurement */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <CheckSquare className="w-5 h-5 text-[#64748B] mb-3" strokeWidth={1.6} />
          <h3 className="font-display text-lg font-semibold text-[#0F172A] mb-1">
            Quiz et évaluations
          </h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            À venir dans la prochaine version : questionnaires à choix multiples,
            correction automatique et historique des résultats.
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <Award className="w-5 h-5 text-[#64748B] mb-3" strokeWidth={1.6} />
          <h3 className="font-display text-lg font-semibold text-[#0F172A] mb-1">
            Certificats de réussite
          </h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            À venir : délivrance automatique d’attestations téléchargeables une
            fois tous les chapitres et quiz validés.
          </p>
        </div>
      </section>
    </div>
  );
}
