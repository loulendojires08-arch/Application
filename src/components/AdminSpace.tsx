import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Database, GraduationCap, Lock, Trash2 } from 'lucide-react';
import { AppRoute, Course, UserPublicProfile, UserRole } from '../types/educonnect';
import { useAuth } from '../contexts/AuthContext';
import {
  deleteCourseRecord,
  fetchAdminCounts,
  fetchAdminUsers,
  fetchAllCoursesForAdmin,
  seedInitialCatalog,
  toggleCoursePublished,
  updateUserRole,
} from '../services/educonnectService';

interface AdminSpaceProps {
  onCoursesChanged: () => Promise<void>;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onNavigate?: (route: AppRoute) => void;
}

export function AdminSpace({
  onCoursesChanged,
  onOpenAuth,
  onNavigate,
}: AdminSpaceProps) {
  const { user, profile, isAdmin } = useAuth();
  const [counts, setCounts] = useState<{
    users: number;
    courses: number;
    enrollments: number;
  } | null>(null);
  const [users, setUsers] = useState<UserPublicProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadAdminData = async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const [c, u, allCourses] = await Promise.all([
        fetchAdminCounts(),
        fetchAdminUsers(),
        fetchAllCoursesForAdmin(),
      ]);
      setCounts(c);
      setUsers(u);
      setCourses(allCourses);
    } catch {
      setMessage('Impossible de charger les données administrateur.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [user?.uid, isAdmin]);

  const handleSeed = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    setMessage(null);
    try {
      await seedInitialCatalog(
        user.uid,
        profile?.displayName || user.displayName || 'Équipe EduConnect'
      );
      setMessage(
        'Le catalogue de départ (6 catégories et 4 formations) a été enregistré dans Cloud Firestore.'
      );
      await loadAdminData();
      await onCoursesChanged();
    } catch {
      setMessage('Échec de l’initialisation du catalogue dans Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  const handleRoleChange = async (targetUid: string, nextRole: UserRole) => {
    setMessage(null);
    try {
      await updateUserRole(targetUid, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, role: nextRole } : u))
      );
      setMessage('Le rôle utilisateur a été mis à jour dans Firestore.');
    } catch {
      setMessage('Impossible de modifier le rôle utilisateur.');
    }
  };

  const handleToggleCourse = async (course: Course) => {
    try {
      await toggleCoursePublished(course.id, !course.published);
      await loadAdminData();
      await onCoursesChanged();
    } catch {
      setMessage('Impossible de modifier la visibilité de cette formation.');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourseRecord(courseId);
      await loadAdminData();
      await onCoursesChanged();
    } catch {
      setMessage('Impossible de supprimer cette formation.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0369A1] mb-2">
            Espace administrateur
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance mb-3">
            Supervision de la plateforme
          </h1>
          <p className="text-base text-[#475569] leading-relaxed">
            Gérez les rôles utilisateurs, la publication des formations et
            l’initialisation du catalogue dans Cloud Firestore (forfait gratuit
            Spark).
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Database className="w-4 h-4" />
            {seeding
              ? 'Initialisation...'
              : 'Initialiser le catalogue dans Firestore'}
          </button>
        )}
      </div>

      {isAdmin && onNavigate && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          <button
            type="button"
            onClick={() => onNavigate('student')}
            className="text-left p-5 bg-white border border-[#E2E8F0] hover:border-[#0369A1] rounded-xl transition-colors flex items-center justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-start gap-3.5">
              <GraduationCap className="w-5 h-5 text-[#0369A1] shrink-0 mt-0.5" strokeWidth={1.7} />
              <div>
                <p className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#0369A1] transition-colors">
                  Espace étudiant
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Consulter le catalogue, les inscriptions et le suivi de progression.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#0369A1] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('instructor')}
            className="text-left p-5 bg-white border border-[#E2E8F0] hover:border-[#0369A1] rounded-xl transition-colors flex items-center justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-start gap-3.5">
              <BookOpen className="w-5 h-5 text-[#0369A1] shrink-0 mt-0.5" strokeWidth={1.7} />
              <div>
                <p className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#0369A1] transition-colors">
                  Espace formateur
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Créer, publier et gérer les formations et chapitres du catalogue.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#0369A1] shrink-0" />
          </button>
        </div>
      )}

      {!isAdmin && (
        <div className="mb-10 p-6 bg-white border border-[#E2E8F0] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#64748B] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-1">
                Accès réservé à l’administrateur
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Les données réelles des utilisateurs, les rôles et les actions
                de modération sont protégés par les règles de sécurité
                Firestore.
              </p>
            </div>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Se connecter
            </button>
          )}
        </div>
      )}

      {message && (
        <div className="mb-6 p-4 bg-[#F0F9FF] border border-[#BAE6FD] rounded-lg text-sm text-[#0F172A]">
          {message}
        </div>
      )}

      {/* Statistiques Firestore */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <p className="text-xs text-[#64748B] mb-2">Comptes inscrits</p>
          <p className="font-display text-3xl font-bold tabular-nums text-[#0F172A]">
            {isAdmin && counts ? counts.users : '—'}
          </p>
          <p className="text-xs text-[#64748B] mt-2">Collection /users</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <p className="text-xs text-[#64748B] mb-2">Formations Firestore</p>
          <p className="font-display text-3xl font-bold tabular-nums text-[#0F172A]">
            {isAdmin && counts ? counts.courses : '—'}
          </p>
          <p className="text-xs text-[#64748B] mt-2">Collection /courses</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <p className="text-xs text-[#64748B] mb-2">Inscriptions actives</p>
          <p className="font-display text-3xl font-bold tabular-nums text-[#0F172A]">
            {isAdmin && counts ? counts.enrollments : '—'}
          </p>
          <p className="text-xs text-[#64748B] mt-2">Collection /enrollments</p>
        </div>
      </div>

      {/* Gestion des rôles */}
      <section className="mb-12">
        <h2 className="font-display text-2xl font-bold text-[#0F172A] pb-4 border-b border-[#E2E8F0] mb-6">
          Comptes et rôles
        </h2>
        {!isAdmin ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-sm text-[#64748B]">
            Connectez-vous avec le compte administrateur pour consulter et gérer
            les rôles des utilisateurs.
          </div>
        ) : loading ? (
          <p className="text-sm text-[#64748B]">Chargement des comptes...</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-[#64748B]">Aucun profil enregistré.</p>
        ) : (
          <div className="overflow-x-auto bg-white border border-[#E2E8F0] rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] text-xs text-[#64748B]">
                <tr>
                  <th className="py-3.5 px-5 font-medium">Nom</th>
                  <th className="py-3.5 px-4 font-medium">Identifiant</th>
                  <th className="py-3.5 px-5 font-medium text-right">Rôle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">
                      {u.displayName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#64748B]">
                      {u.uid.slice(0, 12)}...
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {u.uid === user?.uid ? (
                        <span className="text-xs font-medium text-[#0369A1]">
                          Administrateur (Propriétaire)
                        </span>
                      ) : (
                        <select
                          aria-label={`Rôle de ${u.displayName}`}
                          value={u.role === 'admin' ? 'instructor' : u.role}
                          onChange={(e) =>
                            handleRoleChange(u.uid, e.target.value as UserRole)
                          }
                          className="px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-md text-[#0F172A]"
                        >
                          <option value="student">Étudiant</option>
                          <option value="instructor">Formateur</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modération des formations */}
      <section>
        <h2 className="font-display text-2xl font-bold text-[#0F172A] pb-4 border-b border-[#E2E8F0] mb-6">
          Modération du catalogue Firestore
        </h2>
        {!isAdmin ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-sm text-[#64748B]">
            Les outils de publication et de suppression sont réservés à
            l’administrateur.
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-sm text-[#475569]">
            Aucune formation enregistrée dans Firestore pour le moment. Utilisez
            le bouton « Initialiser le catalogue dans Firestore » ci-dessus pour
            importer les 4 formations et 6 catégories de départ.
          </div>
        ) : (
          <div className="overflow-x-auto bg-white border border-[#E2E8F0] rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] text-xs text-[#64748B]">
                <tr>
                  <th className="py-3.5 px-5 font-medium">Titre</th>
                  <th className="py-3.5 px-4 font-medium">Formateur</th>
                  <th className="py-3.5 px-4 font-medium">Statut</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">
                      {c.title}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569]">{c.instructorName}</td>
                    <td className="py-3.5 px-4 text-[#475569]">
                      {c.published ? 'Publiée' : 'Masquée'}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCourse(c)}
                          className="px-2.5 py-1.5 text-xs font-medium text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-md cursor-pointer"
                        >
                          {c.published ? 'Masquer' : 'Publier'}
                        </button>
                        <button
                          type="button"
                          aria-label={`Supprimer ${c.title}`}
                          onClick={() => handleDeleteCourse(c.id)}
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
