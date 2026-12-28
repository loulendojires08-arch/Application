import { AppRoute } from '../types/educonnect';
import { useAuth } from '../contexts/AuthContext';

interface FooterProps {
  onNavigate: (route: AppRoute, anchorId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { isAdmin, isInstructor, logout } = useAuth();

  return (
    <footer className="border-t border-[#E2E8F0] bg-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#E2E8F0]">
          <div className="md:col-span-6">
            <p className="font-display text-xl font-bold text-[#0F172A] mb-2">
              EduConnect
            </p>
            <p className="text-sm text-[#475569] leading-relaxed max-w-sm">
              Plateforme moderne de formation en ligne avec séparation stricte
              des comptes étudiant, formateur et administrateur.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#0F172A] mb-3">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-[#0F172A] cursor-pointer"
                >
                  Catalogue de formations
                </button>
              </li>
              {isAdmin && (
                <>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('admin')}
                      className="hover:text-[#0F172A] cursor-pointer"
                    >
                      Espace administrateur
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('instructor')}
                      className="hover:text-[#0F172A] cursor-pointer"
                    >
                      Espace formateur
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('student')}
                      className="hover:text-[#0F172A] cursor-pointer"
                    >
                      Espace étudiant
                    </button>
                  </li>
                </>
              )}
              {isInstructor && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('instructor')}
                    className="hover:text-[#0F172A] cursor-pointer"
                  >
                    Mes formations
                  </button>
                </li>
              )}
              {!isAdmin && !isInstructor && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('student')}
                    className="hover:text-[#0F172A] cursor-pointer"
                  >
                    Mon espace étudiant
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#0F172A] mb-3">Session</p>
            <button
              type="button"
              onClick={logout}
              className="text-sm text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              Se déconnecter du compte
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#64748B]">
          <p>© {new Date().getFullYear()} EduConnect. Tous droits réservés.</p>
          <p>Compatible ordinateur, tablette et téléphone Android</p>
        </div>
      </div>
    </footer>
  );
}
