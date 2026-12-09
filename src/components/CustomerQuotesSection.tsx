export function CustomerQuotesSection() {
  return (
    <section
      id="customers"
      className="px-6 md:px-8 border-t border-[#232426] flex items-center bg-[#050505] py-24 lg:py-40"
    >
      <div className="max-w-[1516px] w-full mx-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Quote */}
        <div className="lg:col-span-3 bg-[#D1EBEB] rounded-2xl p-8 sm:p-10 flex flex-col justify-between min-h-[340px] lg:h-[480px]">
          <p className="font-display text-[24px] sm:text-[32px] leading-[1.2] tracking-[-0.04em] font-medium text-black max-w-2xl">
            &ldquo;Romer finally gave our leadership team a unified lens. The signal-to-noise ratio is exactly what we needed to operate faster.&rdquo;
          </p>
          <div className="pt-8">
            <div className="font-bold text-black text-[16px]">Mara Chen</div>
            <div className="text-black/70 text-[14px]">COO, Northline</div>
          </div>
        </div>

        {/* Right Quote */}
        <div className="lg:col-span-2 bg-[#C4FF44] rounded-2xl p-8 sm:p-10 flex flex-col justify-between min-h-[300px] lg:h-[480px]">
          <p className="font-display text-[22px] sm:text-[24px] leading-[1.2] tracking-[-0.04em] font-medium text-black">
            &ldquo;It replaced three separate dashboards and endless status meetings.&rdquo;
          </p>
          <div className="pt-8">
            <div className="font-bold text-black text-[16px]">Ivo Patel</div>
            <div className="text-black/70 text-[14px]">VP Operations, Meridian</div>
          </div>
        </div>
      </div>
    </section>
  );
}
