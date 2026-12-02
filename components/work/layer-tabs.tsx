import { indexPad } from "@/lib/utils";
import { cx } from "class-variance-authority";
import type { Project } from "./index";

type Layer = NonNullable<Project["layers"]>[number];

interface LayerTabsProps {
  layers: Layer[];
  activeLayer: string;
  setActiveLayer: (layer: string) => void;
  className?: string;
}

export default function LayerTabs({
  layers,
  activeLayer,
  setActiveLayer,
  className,
}: LayerTabsProps) {
  const isActive = (layerKey: string) => activeLayer === layerKey;
  return (
    <div className={cx("flex gap-2", className)}>
      {layers.map((layer, index) => (
        <button
          key={layer._key}
          onClick={() => setActiveLayer(layer._key)}
          className={cx(
            "transition-colors flex flex-col flex-1 items-start text-sm",
            isActive(layer._key) ? "text-ink" : "text-ink-muted",
            "border-t-2",
            isActive(layer._key) ? "border-(--tint)" : "border-line",
            "cursor-pointer",
          )}
          aria-pressed={isActive(layer._key)}
        >
          <span className="w-full h-px" />
          <span className="font-mono mt-2">{indexPad(index)}</span>
          <span className="text-left text-pretty block">
            {layer.shortTitle}
          </span>
        </button>
      ))}
    </div>
  );
}
