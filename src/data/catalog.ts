import { Category, Course } from '../types/educonnect';

export const HERO_IMAGE = '/src/assets/images/hero_educonnect_campus_1798398106282.jpg';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'developpement',
    name: 'Développement',
    description: 'HTML, CSS, JavaScript, React et architectures web modernes.',
    order: 1,
  },
  {
    id: 'donnees',
    name: 'Données & IA',
    description: 'Analyse de données, visualisation et méthodes statistiques.',
    order: 2,
  },
  {
    id: 'design-ux',
    name: 'Design UX/UI',
    description: 'Interfaces mobiles Android, maquettage et accessibilité.',
    order: 3,
  },
  {
    id: 'gestion',
    name: 'Gestion & Stratégie',
    description: 'Pilotage de projet, marketing numérique et entreprenariat.',
    order: 4,
  },
  {
    id: 'langues',
    name: 'Langues & Communication',
    description: 'Expression écrite, prise de parole et anglais professionnel.',
    order: 5,
  },
  {
    id: 'bureautique',
    name: 'Outils numériques',
    description: 'Productivité, collaboration à distance et cybersécurité de base.',
    order: 6,
  },
];

export const PREVIEW_COURSES: Course[] = [
  {
    id: 'react-interfaces-modernes',
    title: 'Développer des interfaces modernes avec React',
    summary:
      'Concevez des applications web rapides, modulaires et responsives pour ordinateur et téléphone Android.',
    description:
      'Ce parcours couvre les bases indispensables de React : composants fonctionnels, gestion d’état, navigation entre écrans, formulaire accessible et bonnes pratiques pour structurer une application maintenable avant de la connecter à Cloud Firestore.',
    categoryId: 'developpement',
    categoryName: 'Développement',
    instructorId: 'educonnect-equipe',
    instructorName: 'Camille Laurent',
    level: 'Débutant',
    durationHours: 14,
    lessonCount: 18,
    published: true,
    imageUrl: '/src/assets/images/course_dev_web_1798398105056.jpg',
    source: 'preview',
    modules: [
      {
        id: 'mod-1',
        title: '01. Fondamentaux et composants',
        summary: 'Comprendre la syntaxe JSX, les props et la composition d’interface.',
        order: 1,
        lessonTitles: [
          'Installer son environnement de travail',
          'Créer des composants réutilisables',
          'Adapter la mise en page au mobile Android',
        ],
      },
      {
        id: 'mod-2',
        title: '02. État local et interactions',
        summary: 'Rendre chaque écran réactif avec useState et useEffect.',
        order: 2,
        lessonTitles: [
          'Gérer les formulaires et filtres',
          'Synchroniser les vues utilisateur',
          'Préparer les appels vers Firestore',
        ],
      },
    ],
  },
  {
    id: 'analyse-donnees-tableaux',
    title: 'Analyse et visualisation de données',
    summary:
      'Structurez des jeux de données réels et transformez-les en indicateurs lisibles pour la prise de décision.',
    description:
      'Apprenez à nettoyer un jeu de données, choisir les bons graphiques et présenter une synthèse claire. Idéal pour les étudiants, gestionnaires de projet et profils en reconversion.',
    categoryId: 'donnees',
    categoryName: 'Données & IA',
    instructorId: 'educonnect-equipe',
    instructorName: 'Nadia Benali',
    level: 'Intermédiaire',
    durationHours: 18,
    lessonCount: 22,
    published: true,
    imageUrl: '/src/assets/images/course_data_science_1798398105364.jpg',
    source: 'preview',
    modules: [
      {
        id: 'mod-1',
        title: '01. Préparation des données',
        summary: 'Identifier les anomalies, formats dates et valeurs manquantes.',
        order: 1,
        lessonTitles: [
          'Lire et qualifier un tableau source',
          'Nettoyer et normaliser les colonnes',
          'Construire des indicateurs fiables',
        ],
      },
      {
        id: 'mod-2',
        title: '02. Restitution visuelle',
        summary: 'Raconter une analyse avec des graphiques sobres et exacts.',
        order: 2,
        lessonTitles: [
          'Sélectionner la bonne représentation',
          'Rédiger une synthèse exécutive',
          'Partager son tableau de bord',
        ],
      },
    ],
  },
  {
    id: 'design-ux-mobile-android',
    title: 'Design UX/UI orienté mobile Android',
    summary:
      'Concevez des parcours simples, des zones tactiles confortables et une hiérarchie typographique lisible.',
    description:
      'De la recherche utilisateur au prototype interactif, maîtrisez les règles d’ergonomie pour offrir une expérience fluide sur smartphone et petit écran.',
    categoryId: 'design-ux',
    categoryName: 'Design UX/UI',
    instructorId: 'educonnect-equipe',
    instructorName: 'Claire Moreau',
    level: 'Débutant',
    durationHours: 10,
    lessonCount: 14,
    published: true,
    imageUrl: '/src/assets/images/course_design_ux_1798398105775.jpg',
    source: 'preview',
    modules: [
      {
        id: 'mod-1',
        title: '01. Parcours et maquettes',
        summary: 'Structurer l’information et esquisser les écrans essentiels.',
        order: 1,
        lessonTitles: [
          'Comprendre les besoins des apprenants',
          'Dessiner des wireframes basse fidélité',
          'Organiser la navigation tactile',
        ],
      },
      {
        id: 'mod-2',
        title: '02. Contraste et accessibilité',
        summary: 'Vérifier la lisibilité en plein air et les tailles de boutons.',
        order: 2,
        lessonTitles: [
          'Respecter les ratios de contraste WCAG',
          'Dimensionner les zones cliquables',
          'Tester sur appareil Android réel',
        ],
      },
    ],
  },
  {
    id: 'gestion-projet-numerique',
    title: 'Pilotage de projet et stratégie digitale',
    summary:
      'Organisez vos objectifs, animez une équipe et mesurez les résultats d’un lancement produit pas à pas.',
    description:
      'Une méthode pragmatique pour cadrer un besoin, planifier les livrables par étapes et communiquer efficacement avec les parties prenantes.',
    categoryId: 'gestion',
    categoryName: 'Gestion & Stratégie',
    instructorId: 'educonnect-equipe',
    instructorName: 'Thomas Diallo',
    level: 'Intermédiaire',
    durationHours: 12,
    lessonCount: 15,
    published: true,
    imageUrl: '/src/assets/images/course_marketing_business_1798398106001.jpg',
    source: 'preview',
    modules: [
      {
        id: 'mod-1',
        title: '01. Cadrage et feuille de route',
        summary: 'Définir les priorités et éviter la dispersion.',
        order: 1,
        lessonTitles: [
          'Rédiger un cahier des charges clair',
          'Découper un projet en jalons',
          'Estimer le temps et les ressources',
        ],
      },
    ],
  },
  {
    id: 'communication-professionnelle',
    title: 'Communication écrite et expression orale',
    summary:
      'Structurez vos présentations, rédigez des synthèses claires et prenez la parole avec assurance.',
    description:
      'Un module transverse pensé pour aider les étudiants et formateurs à transmettre leurs idées avec précision à l’écrit comme à l’oral.',
    categoryId: 'langues',
    categoryName: 'Langues & Communication',
    instructorId: 'educonnect-equipe',
    instructorName: 'Hélène Marchand',
    level: 'Débutant',
    durationHours: 8,
    lessonCount: 10,
    published: true,
    source: 'preview',
    modules: [
      {
        id: 'mod-1',
        title: '01. Clarté rédactionnelle',
        summary: 'Aller à l’essentiel dans vos comptes rendus et e-mails.',
        order: 1,
        lessonTitles: [
          'Structurer un message en trois temps',
          'Adapter son registre au public',
          'Relire et simplifier ses phrases',
        ],
      },
    ],
  },
  {
    id: 'securite-numerique-essentiels',
    title: 'Hygiène numérique et sécurité des comptes',
    summary:
      'Protégez vos accès, reconnaissez les tentatives d’hameçonnage et gérez vos données personnelles.',
    description:
      'Les réflexes indispensables pour travailler, étudier et administrer une plateforme en ligne sereinement au quotidien.',
    categoryId: 'bureautique',
    categoryName: 'Outils numériques',
    instructorId: 'educonnect-equipe',
    instructorName: 'Marc Lefèvre',
    level: 'Avancé',
    durationHours: 6,
    lessonCount: 9,
    published: true,
    source: 'preview',
    modules: [
      {
        id: 'mod-1',
        title: '01. Authentification et droits d’accès',
        summary: 'Comprendre la gestion des mots de passe et des rôles.',
        order: 1,
        lessonTitles: [
          'Activer la double authentification',
          'Principe du moindre privilège',
          'Sauvegarder ses documents critiques',
        ],
      },
    ],
  },
];

export const PLATFORM_ROADMAP = [
  {
    step: '01',
    title: 'Inscriptions et comptes Firebase',
    status: 'Disponible',
    ready: true,
    detail: 'Connexion Google via Firebase Authentication et profils sécurisés par rôle dans Cloud Firestore.',
  },
  {
    step: '02',
    title: 'Catalogue, catégories et cours formateurs',
    status: 'Disponible',
    ready: true,
    detail: 'Consultation du catalogue, filtrage par catégorie, création et publication de fiches de formation.',
  },
  {
    step: '03',
    title: 'Chapitres, vidéos et documents',
    status: 'Structure prête',
    ready: false,
    detail: 'Architecture de sous-collections /modules prête pour l’hébergement vidéo et PDF ultérieur.',
  },
  {
    step: '04',
    title: 'Quiz, progression et certificats',
    status: 'Prochaine étape',
    ready: false,
    detail: 'Suivi d’avancement réel déjà modélisé sur les inscriptions ; quiz automatisés et certificats à venir.',
  },
];
