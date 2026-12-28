import { useState } from 'react';
import { BookOpen, GraduationCap, Info, Lock } from 'lucide-react';
import { HERO_IMAGE } from '../data/catalog';
import { SelectableAccountType, useAuth } from '../contexts/AuthContext';

export function AuthGate() {
  const { signInWithGoogle, authError, clearAuthError } = useAuth();
  const [accountType, setAccountType] =
    useState<SelectableAccountType>('student');
  const [submitting, setSubmitting] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);

  const handleContinue = async () => {
    setSubmitting(true);
    clearAuthError();
    try {
      await signInWithGoogle(accountType);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <span className="font-display text-xl font-bold tracking-tight text-[#0F172A]">
            EduConnect
          </span>
          <span className="text-xs text-[#64748B]">Connexion requise</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Colonne gauche : choix du type de compte et connexion */}
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#0369A1] mb-2">
              Accès réservé aux membres
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] leading-tight text-balance mb-3">
              Connectez-vous à votre espace EduConnect
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed mb-8">
              Chaque compte est strictement dédié à un seul rôle. Un étudiant
              accède uniquement aux formations et à sa progression ; un
              formateur accède uniquement à la gestion de ses cours.
            </p>

            {/* Choix du type de compte */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-[#0F172A] mb-3">
                Sélectionnez le type de compte
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAccountType('student')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    accountType === 'student'
                      ? 'border-[#0369A1] bg-[#F0F9FF]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'
                  }`}
                >
                  <GraduationCap
                    className={`w-5 h-5 mb-2.5 ${
                      accountType === 'student'
                        ? 'text-[#0369A1]'
                        : 'text-[#64748B]'
                    }`}
                    strokeWidth={1.7}
                  />
                  <p className="font-display text-base font-bold text-[#0F172A]">
                    Compte étudiant
                  </p>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Catalogue, inscriptions aux formations et suivi de
                    progression.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountType('instructor')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    accountType === 'instructor'
                      ? 'border-[#0369A1] bg-[#F0F9FF]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'
                  }`}
                >
                  <BookOpen
                    className={`w-5 h-5 mb-2.5 ${
                      accountType === 'instructor'
                        ? 'text-[#0369A1]'
                        : 'text-[#64748B]'
                    }`}
                    strokeWidth={1.7}
                  />
                  <p className="font-display text-base font-bold text-[#0F172A]">
                    Compte formateur
                  </p>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Création, publication et gestion de vos propres formations.
                  </p>
                </button>
              </div>
            </div>

            {authError && (
              <div className="mb-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleContinue}
              className="w-full min-h-[50px] px-5 py-3 flex items-center justify-center gap-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>
                {submitting
                  ? 'Connexion en cours...'
                  : accountType === 'student'
                    ? 'Continuer en tant qu’étudiant avec Google'
                    : 'Continuer en tant que formateur avec Google'}
              </span>
            </button>

            <div className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-2.5 text-xs text-[#64748B] leading-relaxed">
              <p className="flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#475569]" />
                <span>
                  L’espace <strong>Administrateur</strong> est strictement
                  réservé au propriétaire de la plateforme. Aucun autre compte
                  ne peut y accéder ni modifier ce rôle.
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0369A1]" />
                <span>
                  Pour passer d’un rôle étudiant à formateur, il est nécessaire
                  de créer un second compte Google distinct. Authentification
                  gratuite Firebase Spark (e-mail/mot de passe non activé pour
                  le moment).
                </span>
              </p>
            </div>
          </div>

          {/* Colonne droite : photographie éditoriale */}
          <div className="lg:col-span-5 hidden lg:block">
            <div className="relative h-full min-h-[460px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F1F5F9]">
              {!heroFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Apprenants sur la plateforme EduConnect"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0]" />
              )}
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/45 to-transparent text-white">
                <p className="font-display text-lg font-bold leading-snug mb-1">
                  Un accès adapté à votre rôle
                </p>
                <p className="text-xs text-white/85 leading-relaxed">
                  Interface fluide sur téléphone Android et ordinateur, protégée
                  par Firebase Authentication et Cloud Firestore.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
