import React from 'react';
import { Flame, LogIn, ShieldCheck, BarChart3, Users2, ArrowRight, Sparkles } from 'lucide-react';

interface IU00LandingProps {
  onStartAuth: () => void;
}

export const IU00_Landing: React.FC<IU00LandingProps> = ({ onStartAuth }) => {
  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-10 relative overflow-hidden">
      {/* Background ambient glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl w-full text-center relative z-10 flex flex-col items-center">
        {/* Brand Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          <span>Marketplace B2B / B2C para Marcas y Creadores</span>
        </div>

        {/* Central Logo */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-purple-600 flex items-center justify-center mb-6 shadow-2xl shadow-brand-500/30 transform hover:scale-105 transition-transform duration-300">
          <Flame className="w-12 h-12 sm:w-14 sm:h-14 text-white" />
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
          NEXORA
        </h1>
        <p className="mt-3 text-lg sm:text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-indigo-300 to-purple-300 max-w-xl">
          El Marketplace Mobile-First de Creadores y Marcas Verificadas
        </p>

        {/* What is Nexora Description */}
        <p className="mt-5 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          Nexora es la plataforma digital que conecta directamente a empresas y marcas con nano y micro
          influenciadores de contenido en Colombia y Latinoamérica. Garantizamos colaboraciones seguras,
          acuerdos comerciales transparentes y métricas de audiencia reales auditadas desde las APIs oficiales,
          sin intermediarios opacos ni métricas infladas.
        </p>

        {/* 3 Core Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-8 w-full max-w-2xl text-left">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-2">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Métricas Verificadas</h3>
            <p className="text-xs text-slate-400 mt-1">Estadísticas reales de engagement y alcance desde APIs sociales.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-2">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Acuerdos Seguros</h3>
            <p className="text-xs text-slate-400 mt-1">Hitos claros, entregables trazables y protección mutua de pagos.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2">
              <Users2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Conexión Directa</h3>
            <p className="text-xs text-slate-400 mt-1">Emparejamiento inteligente entre marcas locales y creadores auténticos.</p>
          </div>
        </div>

        {/* Bottom Call to Action */}
        <div className="mt-10 flex flex-col items-center gap-3 w-full max-w-sm">
          <button
            onClick={onStartAuth}
            className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-extrabold text-base shadow-xl shadow-brand-500/25 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer min-h-touch"
          >
            <LogIn className="w-5 h-5" />
            <span>Iniciar Sesión en Nexora</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
          <p className="text-xs text-slate-400">
            ¿No tienes cuenta? Regístrate gratis o prueba los accesos demo en un clic.
          </p>
        </div>
      </div>
    </div>
  );
};
