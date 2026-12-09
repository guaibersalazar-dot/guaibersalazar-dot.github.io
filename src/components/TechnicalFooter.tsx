interface TechnicalFooterProps {
  onJump: (sectionId: string) => void;
}

const FOOTER_LINKS = [
  { id: 'resumen', label: 'Resumen Ejecutivo' },
  { id: 'varianza', label: 'Varianza Estándar (BD1)' },
  { id: 'ecn', label: 'ECN Ensamblaje' },
  { id: 'torque', label: 'Capacidad Torque (SPC)' },
  { id: 'varianza', label: 'Gráfico Divergente BD1' },
  { id: 'ecn', label: 'Instrumentos de Ingeniería' },
  { id: 'ecn', label: 'Lead Time vs. Días de Retraso' },
  { id: 'torque', label: 'Histograma y Curva Normal' },
] as const;

export function TechnicalFooter({ onJump }: TechnicalFooterProps) {
  const scrollTo = (id: string) => {
    onJump(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#070708] border-t border-[#232426] px-6 md:px-8 py-10 print:hidden">
      <div className="max-w-[1516px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          {FOOTER_LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => scrollTo(link.id)}
              className="text-left text-[#9A9DA3] hover:text-white transition-colors text-sm cursor-pointer whitespace-nowrap"
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
