import { Link } from 'react-router-dom';
import {
  DEMO_LANDING_STATS,
  HOW_IT_WORKS_STEPS,
  RWH_BENEFITS,
} from '../data/demoData.js';
import StatCard from '../components/StatCard.jsx';

const PLATFORM_MODULES = [
  {
    title: 'Dashboard',
    desc: 'Monitor harvesting potential, roof summary, water demand, and recent calculations.',
    to: '/dashboard',
    tag: 'Overview',
  },
  {
    title: 'Calculator',
    desc: 'Estimate annual or seasonal rainwater yield by roof area, material, and rainfall.',
    to: '/calculator',
    tag: 'Estimation',
  },
  {
    title: 'Rainfall Analytics',
    desc: 'Visualize monthly rainfall patterns, annual baselines, and collection charts.',
    to: '/analytics',
    tag: 'Charts',
  },
  {
    title: 'Awareness Centre',
    desc: 'Learn system components, filtration steps, maintenance schedules, and FAQs.',
    to: '/awareness',
    tag: 'Education',
  },
];

export default function LandingPage() {
  return (
    <div className="space-y-14">
      {/* Hero Section (Clean SaaS style inspired by Target Layout) */}
      <section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-gradient-to-b from-sky-50/90 via-white to-emerald-50/50 px-6 py-14 sm:px-12 sm:py-20 text-center shadow-xs">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
            <span>JALRAKSHA</span>
            <span>·</span>
            <span>VTU 1BCP308 Community Project (Topic 53)</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Every Drop Counts,{' '}
            <span className="text-emerald-800">Every Roof</span>{' '}
            <span className="text-sky-600">Matters.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Estimate your rooftop rainwater harvesting potential and discover smarter ways to
            conserve water. Built for households, campuses, and local communities.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-800 text-white font-semibold text-sm shadow-sm hover:bg-emerald-900 transition-colors"
            >
              Explore Calculator
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50 transition-colors"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Rainwater Harvesting Introduction + 4-Module Overview */}
      <section className="space-y-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-emerald-950">
            Smart Rooftop Rainwater Harvesting
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Urban and semi-urban rooftops receive thousands of liters of clean rainwater every
            monsoon that often drains away unused. JALRAKSHA provides an easy-to-use digital
            toolkit to evaluate rooftop feasibility, size storage tanks, and promote
            sustainable water management aligned with SDG 6 and SDG 13.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLATFORM_MODULES.map((mod) => (
            <Link
              key={mod.to}
              to={mod.to}
              className="group bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                  {mod.tag}
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-emerald-800">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {mod.desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center text-xs font-semibold text-emerald-800">
                Open {mod.title} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How the System Works */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h2 className="text-xl font-bold text-emerald-950">How JALRAKSHA Works</h2>
          <p className="text-sm text-slate-600">
            Four simple steps from rooftop measurement to actionable water conservation.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-2"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-white text-xs font-bold">
                {item.step}
              </span>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Feasibility Benchmark (Demo Data) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-emerald-950">
              Sample Feasibility Benchmark
            </h2>
            <p className="text-sm text-slate-600">
              Illustrative residential scenario demonstrating rooftop harvesting potential.
            </p>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            Demonstration Data (Sample Reference)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEMO_LANDING_STATS.map((stat, index) => (
            <StatCard
              key={stat.id}
              title={stat.label}
              value={stat.value}
              subtitle={stat.detail}
              accent={index % 2 === 0 ? 'emerald' : 'sky'}
              badge="Demo"
            />
          ))}
        </div>
      </section>

      {/* Benefits of Rainwater Harvesting */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-emerald-950">
            Benefits of Rainwater Harvesting
          </h2>
          <p className="text-sm text-slate-600">
            Environmental, economic, and community advantages of capturing rooftop runoff.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RWH_BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-start gap-4"
            >
              <div className="h-9 w-9 shrink-0 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center font-bold text-sm">
                ✓
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">{benefit.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{benefit.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
