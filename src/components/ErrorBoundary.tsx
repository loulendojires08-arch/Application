import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('EduConnect ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#0F172A] mb-3">
              Impossible d’afficher cette vue
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed mb-6">
              Un incident technique s’est produit lors du chargement des données.
              Vous pouvez recharger la page pour revenir à l’accueil.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors cursor-pointer"
            >
              Recharger EduConnect
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
