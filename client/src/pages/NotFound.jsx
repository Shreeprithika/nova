import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-700"><Compass className="h-8 w-8" /></span>
      <p className="mt-6 font-display text-6xl font-extrabold text-brand-900">404</p>
      <h1 className="mt-2 text-2xl font-bold">This page does not exist</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">The link may be old, or the page may have moved. Try the home page or the course catalogue.</p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link to="/" className="btn btn-primary"><ArrowLeft className="h-4 w-4" /> Back to home</Link>
        <Link to="/courses" className="btn btn-outline">Browse courses</Link>
      </div>
    </div>
  );
}
