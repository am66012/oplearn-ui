import { memo, useRef } from "react";
import { cn } from "@/lib/utils";
import road from "@/assets/illustrations/road.svg?raw";
import team from "@/assets/illustrations/team.svg?raw";
import graduation from "@/assets/illustrations/graduation.svg?raw";

/**
 * unDraw illustrations (free to use, no attribution required — https://undraw.co/license).
 * Inlined so the accent color follows the active theme pack: unDraw's default purple (#6c63ff)
 * becomes the primary token and its pink (#ff6584) the secondary token.
 *
 * Hover: the illustration tilts and shifts toward the pointer, and the accent-colored shapes
 * shift a little further than the rest — a cheap layered/parallax effect (CSS in index.css,
 * driven by --mx / --my set here, so React never re-renders on mouse move).
 */
const recolor = (svg) =>
  svg
    .replace(/fill="#6c63ff"/gi, 'class="illu-primary"')
    .replace(/fill="#ff6584"/gi, 'class="illu-secondary"')
    .replace(/<svg /, '<svg preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" ')
    .replace(/ width="[\d.]+" height="[\d.]+"/, ' width="100%" height="100%"');

const SOURCES = { road: recolor(road), team: recolor(team), graduation: recolor(graduation) };

export const Illustration = memo(function Illustration({ name, className, label, float = false, interactive = true }) {
  const ref = useRef(null);

  const onMove = (e) => {
    if (!interactive || e.pointerType === "touch" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    // -1 … 1 from the center of the illustration
    const mx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const my = ((e.clientY - r.top) / r.height) * 2 - 1;
    ref.current.style.setProperty("--mx", mx.toFixed(3));
    ref.current.style.setProperty("--my", my.toFixed(3));
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--mx", "0");
    ref.current?.style.setProperty("--my", "0");
  };

  return (
    <div className={cn(float && "illu-float", className)}>
      <div
        ref={ref}
        className={cn("illustration [&_svg]:h-auto [&_svg]:w-full", interactive && "illu-interactive")}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        role={label ? "img" : undefined}
        aria-label={label}
        data-testid={`illustration-${name}`}
        // trusted, bundled SVG files (checked: no scripts or event handlers)
        dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
      />
    </div>
  );
});
