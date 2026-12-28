# EduConnect — Spécification de sécurité Firestore (Phase 0)

## 1. Invariants de données

1. **Isolation PII** : Les adresses e-mail sont stockées uniquement dans `/users/{userId}/private/info` et jamais exposées dans `/users/{userId}`. Seul le propriétaire (`request.auth.uid == userId`) ou un administrateur vérifié peut lire/écrire ce document privé.
2. **Protection RBAC anti-escalade** : Un nouvel utilisateur ne peut créer son profil `/users/{userId}` qu'avec le rôle `'student'`, sauf s'il est administrateur vérifié (`request.auth.token.email == 'loulendojires08@gmail.com' && request.auth.token.email_verified == true` ou présence dans `/admins/{uid}`). Un utilisateur ne peut jamais modifier son propre champ `role`.
3. **Intégrité du catalogue** : Seuls les formateurs vérifiés (rôle `'instructor'`) ou administrateurs peuvent créer des cours dans `/courses/{courseId}`, et un formateur ne peut modifier/supprimer que ses propres formations.
4. **Master Gate des sous-collections** : L'accès aux chapitres (`/courses/{courseId}/modules/{moduleId}`) est subordonné à l'état du document parent `/courses/{courseId}`.
5. **Inscriptions et état terminal** : Une inscription (`/enrollments/{enrollmentId}`) doit référencer une formation existante via `exists()`, appartenir à l'étudiant connecté (`studentId == request.auth.uid`), et devient immuable une fois `status == 'completed'` (sauf correction par un admin).
6. **Bornes volumétriques et temporelles** : Tous les IDs respectent `^[a-zA-Z0-9_\-]+$` ($\le 128$ car.), toutes les chaînes ont un `.size()` borné, les listes sont bornées (`lessonTitles <= 30`, `completedLessonIds <= 100`), et les horodatages `createdAt`/`updatedAt` doivent valoir `request.time`.

## 2. Les 12 charges utiles hostiles (« Dirty Dozen »)

1. Auto-promotion `role: "admin"` à la création de `/users/{uid}`. -> `PERMISSION_DENIED`
2. Modification du champ `role` par un étudiant sur son propre profil. -> `PERMISSION_DENIED`
3. Lecture de `/users/{otherUid}/private/info` par un utilisateur tiers. -> `PERMISSION_DENIED`
4. Shadow update ajoutant `isVerified: true` sur `/courses/{courseId}`. -> `PERMISSION_DENIED`
5. Création d'un cours avec `instructorId` usurpé d'un autre utilisateur. -> `PERMISSION_DENIED`
6. Création d'un cours par un compte avec rôle `'student'`. -> `PERMISSION_DENIED`
7. Spoof d'email admin avec `email_verified: false`. -> `PERMISSION_DENIED`
8. Injection d'un ID de 500 caractères dans `/courses/{courseId}`. -> `PERMISSION_DENIED`
9. Listage de `/enrollments` sans contrainte `where('studentId', '==', uid)`. -> `PERMISSION_DENIED`
10. Création d'une inscription vers un `courseId` inexistant. -> `PERMISSION_DENIED`
11. Modification d'une inscription ayant déjà `status: "completed"` par un étudiant. -> `PERMISSION_DENIED`
12. Injection de `completedLessonIds` avec > 100 éléments ou horodatage client falsifié (`createdAt != request.time`). -> `PERMISSION_DENIED`
