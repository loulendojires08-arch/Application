import { useEffect, useState } from 'react';
import { X, Info } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'signup';
  onClose: () => void;
}

export function AuthModal({ isOpen, initialMode, onClose }: AuthModalProps) {
  const { signInWithGoogle, authError, clearAuthError, user } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (isOpen && user) {
      onClose();
    }
  }, [isOpen, user, onClose]);

  if (!isOpen) return null;

  const handleGoogleAuth = async () => {
    setSubmitting(true);
    clearAuthError();
    try {
      await signInWithGoogle();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-bold text-[#0F172A]"
            >
              {mode === 'login' ? 'Connexion' : 'Inscription'}
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              {mode === 'login'
                ? 'Accédez à votre espace EduConnect.'
                : 'Créez gratuitement votre compte étudiant.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sélecteur segmenté Connexion / Inscription */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] rounded-lg mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Inscription
          </button>
        </div>

        {authError && (
          <div className="mb-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
            {authError}
          </div>
        )}

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleAuth}
          className="w-full min-h-[48px] px-4 py-3 flex items-center justify-center gap-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          <span>
            {submitting
              ? 'Connexion en cours...'
              : mode === 'login'
                ? 'Continuer avec Google'
                : 'S’inscrire avec Google'}
          </span>
        </button>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex items-start gap-3">
          <Info className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
          <p className="text-xs text-[#475569] leading-relaxed">
            La connexion Google est activée via Firebase Authentication (offre
            gratuite Spark). L’inscription par e-mail et mot de passe n’est pas
            encore activée : elle peut être ajoutée ultérieurement dans la
            console Firebase.
          </p>
        </div>

        <p className="text-xs text-[#64748B] mt-4 leading-relaxed">
          Tout nouveau compte reçoit automatiquement le rôle Étudiant. Un
          administrateur peut attribuer le rôle Formateur depuis son espace.
        </p>
      </div>
    </div>
  );
}
