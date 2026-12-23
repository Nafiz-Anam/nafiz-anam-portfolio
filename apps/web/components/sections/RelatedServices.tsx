import Link from "next/link";
import { SERVICE_PAGES } from "@/lib/service-pages";

export function RelatedServices({ currentSlug }: { currentSlug: string }) {
  const others = SERVICE_PAGES.filter((s) => s.slug !== currentSlug).slice(0, 3);
  if (others.length === 0) return null;

  return (
    <section className="bg-panel bg-texture-lines-panel px-6 py-20 text-panel-foreground lg:px-16">
      <div className="mx-auto max-w-[1800px]">
        <div className="mb-10 flex items-end justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
              Other Services
            </p>
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              More Ways I Can{" "}
              <span className="font-serif italic text-accent">Help</span>
            </h2>
          </div>
          <Link
            prefetch={false}
            href="/services"
            className="hidden text-[11px] font-bold uppercase tracking-[0.14em] text-accent/60 transition-colors hover:text-accent sm:block"
          >
            All services →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {others.map((s) => (
            <Link
              key={s.slug}
              prefetch={false}
              href={`/services/${s.slug}`}
              className="group flex flex-col gap-3 rounded-[5px] border border-panel-foreground/[0.08] bg-panel p-7 transition-[border-color,background-color] duration-250 hover:border-accent/50 hover:bg-panel-foreground/[0.04]"
            >
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-accent/70">
                {s.tagline}
              </p>
              <p className="text-[16px] font-bold leading-snug tracking-tight text-panel-foreground transition-colors group-hover:text-accent">
                {s.headline}{" "}
                <span className="font-serif italic">{s.headlineAccent}</span>
              </p>
              <span className="mt-auto pt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-accent/50 transition-all group-hover:text-accent">
                Learn more →
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex justify-center sm:hidden">
          <Link
            prefetch={false}
            href="/services"
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent/60 hover:text-accent"
          >
            View all services →
          </Link>
        </div>
      </div>
    </section>
  );
}
