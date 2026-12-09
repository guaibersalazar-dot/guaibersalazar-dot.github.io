import { useEffect, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import type { ModalMode, ResourceModalPayload } from '../types';

interface ActionModalProps {
  mode: ModalMode;
  resourcePayload: ResourceModalPayload | null;
  onClose: () => void;
  onSwitchMode: (mode: ModalMode) => void;
}

export function ActionModal({ mode, resourcePayload, onClose, onSwitchMode }: ActionModalProps) {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [teamSize, setTeamSize] = useState('15–50');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setError(null);
    setSubmitted(false);
  }, [mode, resourcePayload]);

  useEffect(() => {
    if (!mode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, onClose]);

  if (!mode) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#0d0e0f] border border-[#232426] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#232426] bg-[#070708]">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full border border-[#9A9DA3] flex items-center justify-center text-[#e5e2e3] font-display text-xs font-bold">
              R
            </span>
            <span className="font-mono text-[11px] text-[#9A9DA3] uppercase tracking-[0.15em]">
              {mode === 'start-free' && 'Workspace Onboarding'}
              {mode === 'login' && 'Operator Sign In'}
              {mode === 'demo' && 'Schedule Walkthrough'}
              {mode === 'contact' && 'Enterprise Sales'}
              {mode === 'pricing' && 'Plans & Licensing'}
              {mode === 'overview' && 'romer.app/overview'}
              {mode === 'resource' && (resourcePayload?.category ?? 'Technical Brief')}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#9A9DA3] hover:text-white rounded border border-transparent hover:border-[#232426] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {mode === 'pricing' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#e5e2e3] mb-2">
                  Simple, transparent team licensing
                </h3>
                <p className="text-sm text-[#9A9DA3]">
                  Start with your core leadership team and scale across every operating function.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-[#232426] bg-[#070708] rounded-lg p-5 flex flex-col justify-between">
                  <div>
                    <div className="font-mono text-[10px] text-[#50d8e9] uppercase tracking-widest mb-1">
                      Focused Team
                    </div>
                    <div className="font-display text-2xl font-bold text-[#e5e2e3] tabular-nums mb-3">
                      $24 <span className="text-xs font-normal text-[#9A9DA3]">/ operator / mo</span>
                    </div>
                    <ul className="space-y-2 text-xs text-[#9A9DA3]">
                      <li>Unified signal stream & approvals</li>
                      <li>Up to 15 native integrations</li>
                      <li>90-day historical timeline</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchMode('start-free')}
                    className="mt-5 w-full bg-white text-black py-2.5 rounded text-xs font-bold hover:bg-white/90 transition-colors cursor-pointer"
                  >
                    Start 14-day trial
                  </button>
                </div>

                <div className="border border-[#5E6BFF]/40 bg-[#070708] rounded-lg p-5 flex flex-col justify-between">
                  <div>
                    <div className="font-mono text-[10px] text-[#bec2ff] uppercase tracking-widest mb-1">
                      Enterprise Command
                    </div>
                    <div className="font-display text-2xl font-bold text-[#e5e2e3] mb-3">
                      Custom
                    </div>
                    <ul className="space-y-2 text-xs text-[#9A9DA3]">
                      <li>Unlimited decision graphs & workspaces</li>
                      <li>SAML SSO, SOC 2, custom data residency</li>
                      <li>Dedicated solutions engineer</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchMode('contact')}
                    className="mt-5 w-full border border-[#232426] text-[#e5e2e3] py-2.5 rounded text-xs font-medium hover:bg-[#1a1b1d] transition-colors cursor-pointer"
                  >
                    Contact sales
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'overview' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#e5e2e3] mb-2">
                  Live Operating Layer Status
                </h3>
                <p className="text-sm text-[#9A9DA3]">
                  All core ingestion clusters and decision pipelines are operating within target latency thresholds.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 border border-[#232426] bg-[#070708] rounded-lg p-4 font-mono">
                <div>
                  <div className="text-[10px] text-[#9A9DA3] uppercase">Uptime</div>
                  <div className="text-base text-[#50d8e9] tabular-nums mt-1">99.999%</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#9A9DA3] uppercase">Median Sync</div>
                  <div className="text-base text-[#e5e2e3] tabular-nums mt-1">14ms</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#9A9DA3] uppercase">Active Regions</div>
                  <div className="text-base text-[#bec2ff] tabular-nums mt-1">04</div>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onSwitchMode('start-free')}
                  className="bg-white text-black px-5 py-2.5 rounded text-sm font-bold hover:bg-white/90 transition-colors cursor-pointer"
                >
                  Launch workspace
                </button>
              </div>
            </div>
          )}

          {mode === 'resource' && resourcePayload && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#e5e2e3] mb-2">
                  {resourcePayload.title}
                </h3>
                <p className="text-sm text-[#9A9DA3] leading-relaxed">
                  {resourcePayload.summary}
                </p>
              </div>
              <div className="border border-[#232426] bg-[#070708] rounded-lg p-4 space-y-2.5">
                {resourcePayload.specs.map((spec) => (
                  <div key={spec} className="flex items-center gap-2.5 text-xs text-[#e5e2e3]/85 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#50d8e9] shrink-0" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onSwitchMode('demo')}
                  className="border border-[#232426] text-[#e5e2e3] px-4 py-2 rounded text-xs hover:bg-[#1a1b1d] transition-colors cursor-pointer"
                >
                  Request deep dive
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-white text-black px-4 py-2 rounded text-xs font-bold hover:bg-white/90 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {(mode === 'start-free' || mode === 'login' || mode === 'demo' || mode === 'contact') && (
            <>
              {submitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-10 h-10 rounded-full bg-[#50d8e9]/15 border border-[#50d8e9]/40 text-[#50d8e9] flex items-center justify-center mx-auto">
                    <Check className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#e5e2e3]">
                    {mode === 'login'
                      ? 'Sign-in link dispatched'
                      : mode === 'start-free'
                        ? 'Workspace provisioned'
                        : 'Request confirmed'}
                  </h3>
                  <p className="text-sm text-[#9A9DA3] max-w-sm mx-auto">
                    {mode === 'login'
                      ? `We sent a single-use operator link to ${email}.`
                      : `Confirmation sent to ${email}. Your Romer environment is ready for configuration.`}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-2 bg-white text-black px-6 py-2.5 rounded text-sm font-bold hover:bg-white/90 transition-colors cursor-pointer"
                  >
                    Return to overview
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-[#e5e2e3] mb-1.5">
                      {mode === 'start-free' && 'Start your Romer workspace'}
                      {mode === 'login' && 'Log in to Romer'}
                      {mode === 'demo' && 'Book a live walkthrough'}
                      {mode === 'contact' && 'Talk with our team'}
                    </h3>
                    <p className="text-sm text-[#9A9DA3]">
                      {mode === 'login'
                        ? 'Enter your work email to receive an instant operator sign-in link.'
                        : 'Bring signals, approvals, and operating rhythm into one calm view.'}
                    </p>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-[#9A9DA3] uppercase tracking-widest mb-1.5">
                      Work Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-[#070708] border border-[#232426] focus:border-[#bec2ff] focus:outline-none rounded px-3.5 py-2.5 text-sm text-[#e5e2e3] placeholder:text-[#9A9DA3]/40"
                    />
                  </div>

                  {mode !== 'login' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[10px] text-[#9A9DA3] uppercase tracking-widest mb-1.5">
                          Organization
                        </label>
                        <input
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Northline Ops"
                          className="w-full bg-[#070708] border border-[#232426] focus:border-[#bec2ff] focus:outline-none rounded px-3.5 py-2.5 text-sm text-[#e5e2e3] placeholder:text-[#9A9DA3]/40"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] text-[#9A9DA3] uppercase tracking-widest mb-1.5">
                          Team Size
                        </label>
                        <select
                          value={teamSize}
                          onChange={(e) => setTeamSize(e.target.value)}
                          className="w-full bg-[#070708] border border-[#232426] focus:border-[#bec2ff] focus:outline-none rounded px-3.5 py-2.5 text-sm text-[#e5e2e3]"
                        >
                          <option value="1–14">1–14</option>
                          <option value="15–50">15–50</option>
                          <option value="51–250">51–250</option>
                          <option value="250+">250+</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="text-xs text-[#ffb4ab] bg-[#93000a]/25 border border-[#ffb4ab]/30 rounded px-3 py-2">
                      {error}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 gap-4">
                    <button
                      type="button"
                      onClick={() => onSwitchMode(mode === 'login' ? 'start-free' : 'login')}
                      className="text-xs text-[#9A9DA3] hover:text-[#e5e2e3] transition-colors cursor-pointer"
                    >
                      {mode === 'login' ? 'Need a workspace? Start free' : 'Already have an account? Log in'}
                    </button>
                    <button
                      type="submit"
                      className="bg-white text-black px-6 py-2.5 rounded text-sm font-bold hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {mode === 'login'
                        ? 'Send login link'
                        : mode === 'start-free'
                          ? 'Create workspace'
                          : 'Confirm request'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
