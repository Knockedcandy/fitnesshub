export default function PageHeader({ eyebrow, title, description }) {
  return <div className="page-header mb-8"><p className="app-eyebrow">{eyebrow}</p><h1 className="mt-3 text-[clamp(2rem,3.5vw,2.75rem)] font-extrabold tracking-tight">{title}</h1><p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-300">{description}</p></div>;
}
