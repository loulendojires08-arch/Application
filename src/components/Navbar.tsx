import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AppRoute } from '../types/educonnect';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute, anchorId?: string) => void;
}

export function Navbar({ route, onNavigate }: NavbarProps) {
  const { isAdmin, isInstructor, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
      active
        ? 'text-[#0F172A] border-[#0369A1]'
        : 'text-[#475569] border-transparent hover:text-[#0F172A]'
    }`;

  const links: { label: string; route: AppRoute; anchorId?: string; active: boolean }[] =
    isAdmin
      ? [
          { label: 'Accueil', route: 'home', active: route === 'home' },
          {
            label: 'Catalogue',
            route: 'catalog',
            active: route === 'catalog' || route === 'course-detail',
          },
          {
            label: 'Formateur',
            route: 'instructor',
            active: route === 'instructor',
          },
          { label: 'Admin', route: 'admin', active: route === 'admin' },
        ]
      : isInstructor
        ? [
            {
              label: 'Mes formations',
              route: 'instructor',
              active: route === 'instructor',
            },
            {
              label: 'Catalogue',
              route: 'catalog',
              active: route === 'catalog' || route === 'course-detail',
            },
            {
              label: 'Catégories',
              route: 'home',
              anchorId: 'categories',
              active: false,
            },
          ]
        : [
            { label: 'Accueil', route: 'home', active: route === 'home' },
            {
              label: 'Catalogue',
              route: 'catalog',
              active: route === 'catalog' || route === 'course-detail',
            },
            {
              label: 'Catégories',
              route: 'home',
              anchorId: 'categories',
              active: false,
            },
            {
              label: 'Mon espace',
              route: 'student',
              active: route === 'student',
            },
          ];

  const brandTarget: AppRoute = isAdmin
    ? 'admin'
    : isInstructor
      ? 'instructor'
      : 'home';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1 : Brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            onNavigate(brandTarget);
          }}
          className="font-display text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0369A1]"
        >
          EduConnect
        </button>

        {/* Zone 2 : Liens filtrés strictement selon le rôle du compte */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6"
        >
          {links.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.route, item.anchorId)}
              className={navLinkClass(item.active)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3 : Action de déconnexion + menu mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={logout}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0F172A] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
          <button
            type="button"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile filtré par rôle */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4">
          <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
            {links.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate(item.route, item.anchorId);
                }}
                className="w-full text-left px-3 py-3 text-base font-medium text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate('student');
                }}
                className="w-full text-left px-3 py-3 text-base font-medium text-[#475569] hover:bg-[#F8FAFC] rounded-lg cursor-pointer"
              >
                Vue étudiant
              </button>
            )}
            <div className="pt-3 mt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#0F172A] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
