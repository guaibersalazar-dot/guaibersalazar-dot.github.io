import { useEffect, useState } from 'react';
import { Check, Download, Menu, RotateCcw, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onExportHtml: () => void;
  onRestoreAll: () => void;
  isStandaloneFile?: boolean;
}

const NAV_ITEMS = [
  { id: 'resumen', label: 'Resumen', target: '#resumen' },
  { id: 'varianza', label: 'Varianza', target: '#varianza' },
  { id: 'ecn', label: 'Ecn', target: '#ecn' },
  { id: 'torque', label: 'Torque', target: '#torque' },
];

export function Navbar({
  activeSection,
  onNavigate,
  onExportHtml,
  onRestoreAll,
  isStandaloneFile = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [justRestored, setJustRestored] = useState(false);

  useEffect(() => {
    if (!justRestored) return;
    const timer = window.setTimeout(() => setJustRestored(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justRestored]);

  const handleRestoreClick = () => {
    onRestoreAll();
    setJustRestored(true);
  };

  const handleNavClick = (item: (typeof NAV_ITEMS)[number]) => {
    setMobileOpen(false);
    onNavigate(item.id);
    const el = document.querySelector(item.target);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="relative z-40 h-[80px] w-full bg-[#070708]/95 backdrop-blur-md border-b border-[#232426] print:hidden">
      <div className="flex justify-between items-center w-full px-6 md:px-8 max-w-[1728px] mx-auto h-full gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#resumen"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            onNavigate('resumen');
          }}
          className="flex items-center gap-2.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff] rounded"
        >
          <span className="w-8 h-8 rounded-full border border-[#9A9DA3] group-hover:border-[#e5e2e3] transition-colors flex items-center justify-center text-[#e5e2e3] font-display text-[17px] font-bold">
            P
          </span>
          <span className="font-display text-[22px] font-bold tracking-tight text-[#e5e2e3] whitespace-nowrap shrink-0">
            rologin
          </span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 h-full" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`text-[14px] font-normal transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff] rounded-sm ${
                  isActive
                    ? 'text-[#bec2ff] border-b-2 border-[#bec2ff]'
                    : 'text-[#c6c5d8] hover:text-[#bec2ff]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Global actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRestoreClick}
            title="Restablecer los datos base de todas las gráficas"
            className="text-[13px] bg-[#0a0a0b] hover:bg-[#1a1b1d] text-[#c6c5d8] hover:text-white border border-[#232426] px-3.5 py-2 rounded transition-colors duration-200 font-medium whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff]"
          >
            {justRestored ? (
              <>
                <Check className="w-4 h-4 text-[#50d8e9]" />
                <span className="text-[#50d8e9]">Restaurado</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5 text-[#ffb689]" />
                <span>Restaurar datos</span>
              </>
            )}
          </button>
          {!isStandaloneFile && (
            <button
              type="button"
              onClick={onExportHtml}
              className="text-[14px] bg-white text-black px-4 py-2 rounded hover:bg-white/90 transition-colors duration-200 font-bold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff]"
            >
              <Download className="w-4 h-4" />
              Descargar HTML
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2.5 text-[#c6c5d8] hover:text-white border border-[#232426] rounded cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#070708] border-b border-[#232426] px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`text-left text-[15px] py-1.5 cursor-pointer ${
                  activeSection === item.id ? 'text-[#bec2ff] font-medium' : 'text-[#c6c5d8]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="pt-3 border-t border-[#232426] flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleRestoreClick();
              }}
              className="w-full text-[14px] bg-[#0a0a0b] hover:bg-[#1a1b1d] text-[#c6c5d8] border border-[#232426] px-4 py-2.5 rounded font-medium cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4 text-[#ffb689]" />
              Restaurar datos
            </button>
            {!isStandaloneFile && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onExportHtml();
                }}
                className="w-full text-[14px] bg-white text-black px-4 py-2.5 rounded font-bold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar HTML
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
