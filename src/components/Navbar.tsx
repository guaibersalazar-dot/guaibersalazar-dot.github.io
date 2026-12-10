import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'resumen', label: 'Resumen', target: '#resumen' },
  { id: 'varianza', label: 'Varianza', target: '#varianza' },
  { id: 'ecn', label: 'Ecn', target: '#ecn' },
  { id: 'torque', label: 'Torque', target: '#torque' },
];

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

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
          className="flex items-center gap-0.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff] rounded"
        >
          <span className="w-7 h-7 rounded-full border border-[#9A9DA3] group-hover:border-[#e5e2e3] transition-colors flex items-center justify-center text-[#e5e2e3] font-display text-[18px] leading-none font-bold">
            P
          </span>
          <span className="font-display text-[22px] leading-none font-bold tracking-tight text-[#e5e2e3] whitespace-nowrap shrink-0">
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
        </div>
      )}
    </header>
  );
}
