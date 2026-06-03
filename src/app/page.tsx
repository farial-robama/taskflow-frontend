import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Brain,
  Kanban,
  BarChart3,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Task Prioritization',
    description:
      'Automatically organize tasks based on urgency and importance.',
  },
  {
    icon: Kanban,
    title: 'Kanban Workflow',
    description:
      'Visualize progress with a modern drag-and-drop board.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description:
      'Track productivity and project performance in real time.',
  },
];

export default function HomePage() {
  const currentYear = new Date().getFullYear();

  return (
    <main className="min-h-screen bg-white dark:bg-slate-900">
      {/* Navbar */}
      <nav className="border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <CheckCircle2 size={18} className="text-white" />
            </div>

            <span className="font-bold text-xl text-slate-900 dark:text-white">
              TaskFlow AI
            </span>
          </div>

          {/* Nav Buttons */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              aria-label="Login to your account"
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-600 transition-colors"
            >
              Login
            </Link>

            <Link
              href="/register"
              aria-label="Create a free account"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200 text-white text-sm font-medium"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-sm font-medium">
          🚀 AI-Powered Productivity Platform
        </div>

        <h1 className="mt-6 text-5xl md:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          <span className="block">Manage Tasks Smarter</span>
          <span className="block text-indigo-600 dark:text-indigo-400">
            With AI Assistance
          </span>
        </h1>

        <p className="mt-6 max-w-2xl mx-auto text-lg text-slate-600 dark:text-slate-400">
          Organize projects, collaborate with your team, and boost
          productivity using intelligent task management powered by AI.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            aria-label="Start using TaskFlow AI for free"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200 text-white font-medium"
          >
            Start Free
            <ArrowRight size={18} />
          </Link>

          <Link
            href="/login"
            aria-label="Sign in to your account"
            className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 font-medium text-slate-700 dark:text-slate-300"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            Everything you need
          </h2>

          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Powerful tools designed for modern teams.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center mb-4">
                  <Icon
                    size={24}
                    className="text-indigo-600 dark:text-indigo-400"
                  />
                </div>

                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                  {feature.title}
                </h3>

                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-indigo-600 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white">
            Ready to boost productivity?
          </h2>

          <p className="mt-4 text-indigo-100">
            Join TaskFlow AI and manage projects more efficiently.
          </p>

          <Link
            href="/register"
            aria-label="Create your free TaskFlow account"
            className="inline-flex mt-8 px-6 py-3 rounded-xl bg-white hover:bg-slate-100 transition-colors duration-200 text-indigo-600 font-semibold"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-slate-500 dark:text-slate-400">
          © {currentYear} TaskFlow AI. Built with Next.js,
          TypeScript, Redux Toolkit, Tailwind CSS, and MongoDB.
        </div>
      </footer>
    </main>
  );
}