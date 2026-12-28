"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@portfolio/ui";
import { m, useMotionValue, useTransform, useSpring } from "framer-motion";
import { useRef } from "react";
import type { Project } from "@portfolio/types";

type ProjectCardProps = { project: Project; className?: string; tall?: boolean };

export function ProjectCard({ project, className, tall }: ProjectCardProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), { stiffness: 200, damping: 20 });

  function onMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top)  / r.height - 0.5);
  }
  function onLeave() { mx.set(0); my.set(0); }

  return (
    <m.a
      ref={ref}
      href={`/case-studies/${project.slug}`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[5px] border border-transparent bg-gradient-to-br from-accent/20 via-accent/5 to-background transition-[border-color,box-shadow] duration-300 hover:border-accent/60 hover:shadow-[0_0_32px_-4px_hsl(var(--accent)/0.35)]",
        className,
      )}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d", willChange: "transform" }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {/* Mobile: image on top, text below. sm+: image fills the card, text overlays it. */}
      <div className="relative aspect-video w-full shrink-0 sm:absolute sm:inset-0 sm:aspect-auto">
      {project.thumbnailUrl || project.coverImageUrl ? (
        <>
          {/* Below lg the 16:9 cover is used; the square thumbnail is desktop-only. */}
          {project.coverImageUrl && (
            <Image
              src={project.coverImageUrl}
              alt={`${project.title}: case study cover image`}
              fill
              className={cn(
                "object-cover transition-transform duration-700 group-hover:scale-108",
                project.thumbnailUrl && "lg:hidden",
              )}
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          )}
          {project.thumbnailUrl && (
            <Image
              src={project.thumbnailUrl}
              alt={`${project.title}: case study thumbnail`}
              fill
              className={cn(
                "transition-transform duration-700 group-hover:scale-108",
                project.coverImageUrl && "hidden lg:block",
                tall ? "object-contain object-top" : "object-cover",
              )}
              sizes="(min-width: 1024px) 50vw, 1px"
            />
          )}
        </>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--panel-foreground) / 0.03) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--panel-foreground) / 0.03) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      )}
      </div>

      <m.span
        className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white"
        whileHover={{ scale: 1.15, rotate: 45 }}
        transition={{ duration: 0.25 }}
      >
        <ArrowUpRight size={16} />
      </m.span>

      <div className="relative z-10 bg-background px-4 py-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-transparent sm:bg-gradient-to-t sm:from-black/95 sm:via-black/80 sm:to-transparent sm:px-5 sm:pb-5 sm:pt-20">
        <p className="text-[15px] font-bold leading-snug text-foreground sm:text-sm sm:leading-tight sm:text-white">{project.title}</p>
        {project.excerpt && (
          <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-foreground/80 sm:line-clamp-2 sm:text-xs sm:leading-normal sm:text-white/85">{project.excerpt}</p>
        )}
      </div>
    </m.a>
  );
}
