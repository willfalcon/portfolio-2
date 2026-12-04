"use client";

import { useEffect, useState } from "react";
import LayerTabs from "./layer-tabs";
import WorkLayer, { getStageVars } from "./work-layer";
import { indexPad } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { cx } from "class-variance-authority";
import { useWorkMode, WorkMode } from "./mode-context";
import type { Project } from "./index";

interface WorkItemProps extends Project {
  index: number;
  eager: boolean;
}

export function WorkItem({
  title,
  lead,
  link,
  stack,
  year,
  layers,
  tint,
  index,
  screenshotOrientation = "landscape",
  eager,
}: WorkItemProps) {
  const [activeLayer, setActiveLayer] = useState(layers[0]._key);
  const [expanded, setExpanded] = useState(false);
  const activeIndex = layers.findIndex((layer) => layer._key === activeLayer);
  const { mode } = useWorkMode();
  const isStackMode = mode === WorkMode.Stack;
  const portrait = screenshotOrientation === "portrait";

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  return (
    <div
      className="pb-18 border-b border-line pt-16 @container"
      style={{ "--tint": `var(--color-tint-${tint})` } as React.CSSProperties}
    >
      <div className="md:flex items-center gap-2 space-y-3">
        <div className="shrink">
          <span className="font-mono text-sm text-(--tint) mr-4">
            {indexPad(index)}
          </span>
          <h3 className="inline font-display text-4xl md:text-5xl tracking-tight text-pretty">
            {title}
          </h3>
        </div>
        <div className="flex-1 flex gap-2 md:justify-end">
          {stack?.map((tech, index) => (
            <span
              key={tech}
              className="font-mono text-sm text-ink-muted whitespace-nowrap"
            >
              {tech}
              {index < stack.length - 1 && " • "}
            </span>
          ))}
          <span className="font-mono text-sm text-ink-muted whitespace-nowrap">
            - {year}
          </span>
        </div>
      </div>
      <p className="text-lg mt-4 mb-8 text-ink-muted leading-relaxed">{lead}</p>

      <div
        className={cx(
          "bg-surface rounded-3xl mb-4 overflow-hidden",
          // Tall enough for whichever layout needs more room.
          "h-(--stage-h) md:h-(--md-stage-h)",
        )}
        style={getStageVars(layers, portrait)}
        // Clicking the empty stage around the modal closes it. The layer
        // wrapper ignores pointer events, so those clicks land here.
        onClick={(e) => e.target === e.currentTarget && setExpanded(false)}
      >
        <div
          className={cx(
            "relative h-full w-full perspective-[1800px] transform-3d transition-transform pointer-events-none",
            // The modal lies flat, so the stage drops its tilt.
            isStackMode &&
              !expanded &&
              "rotate-x-55 -rotate-z-36 translate-x-[-3%] translate-y-[-4%]",
          )}
        >
          {layers.map((layer, index) => {
            const isActive = layer._key === activeLayer;
            return (
              <WorkLayer
                key={layer._key}
                {...layer}
                index={index}
                activeIndex={activeIndex}
                active={isActive}
                expanded={expanded}
                onClick={() =>
                  isActive
                    ? setExpanded(!expanded)
                    : setActiveLayer(layer._key)
                }
                eager={eager && index === 0}
                aspect={screenshotOrientation}
              />
            );
          })}
        </div>
      </div>

      <div className="md:flex gap-8 space-y-4 md:space-y-0">
        <LayerTabs
          layers={layers}
          activeLayer={activeLayer}
          setActiveLayer={setActiveLayer}
          className="shrink-0 flex-3/5"
        />
        <div className="flex-2/5 space-y-3">
          <div className="grid">
            {layers?.map((layer) => {
              const isActive = layer._key === activeLayer;
              return (
                <p
                  key={layer._key}
                  aria-hidden={!isActive}
                  className={cx(
                    "col-start-1 row-start-1 text-ink-muted",
                    !isActive && "invisible",
                  )}
                >
                  {layer.description}
                </p>
              );
            })}
          </div>
          {link && (
            <a
              href={link}
              className="flex items-center gap-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit the site
              <ArrowRight className="size-4 text-(--tint)" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
