import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';
import PlannerForm from '@/components/PlannerForm';

export const maxDuration = 60;

export default function PlannerPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/explore" className="underline">← Explore</Link>
        <LangSwitcher />
      </div>
      <h1 className="mb-6 text-3xl font-bold">AI trip planner</h1>
      <PlannerForm />
    </main>
  );
}