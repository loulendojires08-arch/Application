import { LogOut } from 'lucide-react';
import { AppRoute } from '../types/educonnect';
import { useAuth } from '../contexts/AuthContext';

interface SpaceTabsProps {
  active: 'student' | 'instructor' | 'admin';
  onChange: (route: AppRoute) => void;
}

export function SpaceTabs({ active, onChange }: SpaceTabsProps) {
  const { user, profile, isAdmin, logout } = useAuth();

  const roleLabel = isAdmin
    ? 'Administrateur (Propriétaire)'
    : profile?.role === 'instructor'
      ? 'Formateur'
      : 'Étudiant';

  const adminTabs: { id: 'student' | 'instructor' | 'admin'; label: string }[] = [
    { id: 'admin', label: 'Espace administrateur' },
    { id: 'instructor', label: 'Espace formateur' },
    { id: 'student', label: 'Espace étudiant' },
  ];

  return (
    <div className="border-b border-[#E2E8F0] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {isAdmin ? (
          <div
            role="tablist"
            aria-label="Changer de vue administrateur"
            className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg overflow-x-auto max-w-full"
          >
            {adminTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active === tab.id}
                onClick={() => onChange(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active === tab.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-sm text-[#475569]">
            <span className="font-semibold text-[#0F172A]">
              {active === 'instructor' ? 'Espace formateur' : 'Espace étudiant'}
            </span>
            <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
              ·
            </span>
            <span>Accès réservé à votre type de compte</span>
          </div>
        )}

        <div className="flex items-center justify-between md:justify-end gap-4 text-sm">
          <div className="text-left md:text-right min-w-0">
            <p className="font-medium text-[#0F172A] truncate">
              {profile?.displayName || user?.displayName || 'Utilisateur'}
            </p>
            <p className="text-xs text-[#64748B]">Rôle : {roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
}
