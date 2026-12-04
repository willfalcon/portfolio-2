"use client";

import { cx } from "class-variance-authority";
import Image, { type ImageLoader } from "next/image";
import { useState } from "react";

import { useWorkMode, WorkMode } from "./mode-context";
import { indexPad } from "@/lib/utils";
import type { Project } from "./index";
import { urlFor } from "@/sanity/lib/image";

type Layer = NonNullable<Project["layers"]>[number];

interface WorkLayerProps extends Layer {
  index: number;
  activeIndex: number;
  active: boolean;
  // The stage is showing its active layer as a modal.
  expanded: boolean;
  onClick: () => void;
  aspect?: "portrait" | "landscape";
  eager?: boolean;
}

interface Position {
  left: string;
  top: string;
  width: string;
  transform?: string;
}

function toVars(mobile: Position, desktop: Position = mobile) {
  return {
    "--left": mobile.left,
    "--top": mobile.top,
    "--w": mobile.width,
    "--tf": mobile.transform ?? "none",
    "--md-left": desktop.left,
    "--md-top": desktop.top,
    "--md-w": desktop.width,
    "--md-tf": desktop.transform ?? "none",
  } as React.CSSProperties;
}

// Grid cards are sized as a percentage of the stage width, so their heights
// are too. cqw resolves against the WorkItem's @container, which spans the
// stage, letting CSS do the math at any width with no measuring.
const PAD = "24px";
const ROW_GAP = "12px";
const LANDSCAPE_W = 46;
const PORTRAIT_W = 30;
const PORTRAIT_MD_W = 18;

// Stack card widths, as [phones, wider].
const STACK_W = { landscape: [70, 46], portrait: [40, 18] };
const GAP = 60;
const ACTIVE_LIFT = GAP * 1.5;
const ACTIVE_SCALE = 1.05;
// Must match the stage tilt in WorkItem (rotate-x-55 -rotate-z-36).
const TILT_X = (55 * Math.PI) / 180;
const TILT_Z = (36 * Math.PI) / 180;

// On-screen height of the tilted stack: the tallest card's footprint after
// the stage rotation, plus the vertical spread from the layers' depth. Never
// shorter than the stage was when every card had the same shape.
function stackHeight(
  maxRatio: number,
  cardW: number,
  layerCount: number,
  min: string,
) {
  const cardH = maxRatio * cardW;
  const card =
    Math.cos(TILT_X) *
    (Math.sin(TILT_Z) * cardW + Math.cos(TILT_Z) * cardH) *
    ACTIVE_SCALE;
  const depth =
    Math.sin(TILT_X) * (ACTIVE_LIFT + Math.max(0, layerCount - 2) * GAP);
  // Math.sin/cos can differ in the last digits between the server and the
  // browser, so round to keep the style attribute identical for hydration.
  const round = (n: number) => n.toFixed(2);
  return `max(${min}, calc(${PAD} * 2 + ${round(card)}cqw + ${round(depth)}px))`;
}

export function layerRatio({ width, height }: Layer, portrait: boolean) {
  if (width && height) return height / width;
  return portrait ? 19.5 / 9 : 10 / 16;
}

// Stage height and row tops for the 2x2 grid (and the single portrait row on
// wider screens). Each row is as tall as its tallest card.
export function getStageVars(layers: Layer[], portrait: boolean) {
  const ratios = layers.map((layer) => layerRatio(layer, portrait));
  const cardW = portrait ? PORTRAIT_W : LANDSCAPE_W;
  const rowH = (row: number) =>
    Math.max(0, ...ratios.filter((_, i) => Math.floor((i % 4) / 2) === row)) *
    cardW;
  const row1 = rowH(0);
  const row2 = rowH(1);
  const gridH = row2
    ? `calc(${PAD} * 2 + ${ROW_GAP} + ${row1 + row2}cqw)`
    : `calc(${PAD} * 2 + ${row1}cqw)`;
  const mdGridH = portrait
    ? `calc(${PAD} * 2 + ${Math.max(...ratios) * PORTRAIT_MD_W}cqw)`
    : gridH;
  const maxRatio = Math.max(...ratios);
  const [stackW, stackMdW] = STACK_W[portrait ? "portrait" : "landscape"];
  // Wide cards leave empty space in a full-height stage on phones.
  const stackH = stackHeight(
    maxRatio,
    stackW,
    layers.length,
    portrait ? "520px" : "400px",
  );
  const mdStackH = stackHeight(maxRatio, stackMdW, layers.length, "520px");
  // The grid is centered on the stage, which may be taller to fit the stack.
  const gridTop = `(50% - ${gridH} / 2 + ${PAD})`;
  return {
    "--row-1": `calc${gridTop}`,
    "--row-1-h": `${row1}cqw`,
    "--row-2": `calc(${gridTop} + ${ROW_GAP} + ${row1}cqw)`,
    "--row-2-h": `${row2}cqw`,
    // One height for both modes, so the stage doesn't move when switching.
    "--stage-h": `max(${gridH}, ${stackH})`,
    "--md-stage-h": `max(${mdGridH}, ${mdStackH})`,
  } as React.CSSProperties;
}

function getGridPosition(index: number, ratio: number, portrait: boolean) {
  const i = index % 4;
  const row = i < 2 ? 1 : 2;
  // Center shorter cards within their row.
  const rowTop = (cardW: number) =>
    `calc(var(--row-${row}) + (var(--row-${row}-h) - ${ratio * cardW}cqw) / 2)`;
  if (portrait) {
    // Phones: 2x2, 30% wide with equal margins. Wider: one row of four.
    const desktop = ["5.5%", "29.5%", "53.5%", "77.5%"];
    return toVars(
      {
        left: i % 2 === 0 ? "17%" : "53%",
        top: rowTop(PORTRAIT_W),
        width: `${PORTRAIT_W}%`,
      },
      {
        left: desktop[i],
        top: "50%",
        width: `${PORTRAIT_MD_W}%`,
        transform: "translateY(-50%)",
      },
    );
  }
  const left = i % 2 === 0 ? "2.5%" : "51.5%";
  return toVars({ left, top: rowTop(LANDSCAPE_W), width: `${LANDSCAPE_W}%` });
}

// The modal layer fills the stage, inset by the same padding as the grid, and
// is limited by whichever of the stage's width or height runs out first. Same
// transform functions as the stack so the change interpolates smoothly, with
// a hair of depth to sit above the other layers.
function getExpandedPosition(ratio: number) {
  const r = ratio.toFixed(4);
  const position = (stageH: string): Position => {
    const w = `min(100% - ${PAD} * 2, (${stageH} - ${PAD} * 2) / ${r})`;
    return {
      left: `calc((100% - ${w}) / 2)`,
      top: "50%",
      width: w,
      transform: "translateY(-50%) translateZ(1px) scale(1)",
    };
  };
  return toVars(position("var(--stage-h)"), position("var(--md-stage-h)"));
}

function getStackPosition(
  index: number,
  activeIndex: number,
  portrait: boolean = false,
) {
  // Inactive layers keep their relative order, evenly spaced below z=0;
  // the active layer floats above them by slightly more than one gap.
  const rank = index < activeIndex ? index : index - 1;
  const z = index === activeIndex ? ACTIVE_LIFT : -rank * GAP;
  const active = index === activeIndex;
  // Cards are centered on the stage, so taller ones spill evenly both ways.
  const transform = `translateY(-50%) translateZ(${z}px) scale(${active ? ACTIVE_SCALE : 1})`;
  const [w, mdW] = STACK_W[portrait ? "portrait" : "landscape"];
  return toVars(
    { left: `${(100 - w) / 2}%`, top: "50%", width: `${w}%`, transform },
    { left: `${(100 - mdW) / 2}%`, top: "50%", width: `${mdW}%`, transform },
  );
}

function sanityLoader(image: NonNullable<Layer["image"]>): ImageLoader {
  return ({ width, quality }) =>
    urlFor(image)
      .width(width)
      .quality(quality ?? 75)
      .auto("format")
      .fit("max")
      .url();
}

// A modal-sized copy of the screenshot, laid over the card's own image and
// faded in once it has loaded. Swapping the card image's sizes instead makes
// it flash while the new source loads.
function HiResImage({
  image,
  portrait,
  className,
}: {
  image: NonNullable<Layer["image"]>;
  portrait: boolean;
  className: string;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Image
      src={urlFor(image).url()}
      loader={sanityLoader(image)}
      alt=""
      aria-hidden
      fill
      className={cx(
        "select-none object-cover transition-opacity",
        loaded ? "opacity-100" : "opacity-0",
        className,
      )}
      draggable={false}
      sizes={
        portrait
          ? "(min-width: 768px) 320px, 60vw"
          : "(min-width: 1024px) 850px, (min-width: 768px) 625px, calc(100vw - 80px)"
      }
      onLoad={() => setLoaded(true)}
    />
  );
}

export default function WorkLayer({
  index,
  activeIndex,
  active,
  expanded,
  onClick,
  aspect = "landscape",
  eager = false,
  ...layer
}: WorkLayerProps) {
  const { image, lqip, title } = layer;
  const { mode } = useWorkMode();
  const stack = mode === WorkMode.Stack;
  const portrait = aspect === "portrait";
  const ratio = layerRatio(layer, portrait);
  const modal = expanded && active;
  // Small cards on phones drop the title and tighten padding and corners.
  // Wide cards in stack mode and the modal are big enough for the full style.
  const compact = (portrait || !stack) && !modal;
  const corners = compact ? "rounded-lg md:rounded-2xl" : "rounded-2xl";
  return (
    <div
      className={cx(
        "transition-all",
        "absolute border",
        corners,
        "left-(--left) top-(--top) w-(--w) transform-(--tf)",
        "md:left-(--md-left) md:top-(--md-top) md:w-(--md-w) md:transform-(--md-tf)",
        active ? `border-(--tint)` : "border-surface",
        expanded && !active
          ? "opacity-0"
          : "pointer-events-auto cursor-pointer",
      )}
      style={
        modal
          ? getExpandedPosition(ratio)
          : stack
            ? getStackPosition(index, activeIndex, portrait)
            : getGridPosition(index, ratio, portrait)
      }
      onClick={onClick}
    >
      {image?.asset && (
        <Image
          src={urlFor(image).url()}
          loader={sanityLoader(image)}
          placeholder={lqip ? "blur" : "empty"}
          blurDataURL={lqip ?? undefined}
          alt={image.alt || ""}
          className={cx("w-full select-none block", corners)}
          draggable={false}
          width={layer.width ?? 1600}
          height={layer.height ?? Math.round(1600 * ratio)}
          sizes={
            portrait
              ? "(min-width: 1024px) 165px, (min-width: 768px) 125px, 40vw"
              : "(min-width: 1024px) 420px, (min-width: 768px) 310px, 70vw"
          }
          loading={eager ? "eager" : undefined}
        />
      )}
      {/* Loaded as soon as the layer is active, so it's usually ready
          before the second click opens the modal. */}
      {image?.asset && active && (
        <HiResImage image={image} portrait={portrait} className={corners} />
      )}
      <div
        className={cx(
          "absolute w-full bottom-0 left-0 bg-surface/90 flex items-center justify-between",
          compact
            ? "px-2 py-1.5 md:px-4 md:py-2 rounded-b-lg md:rounded-b-2xl"
            : "px-4 py-2 rounded-b-2xl",
        )}
      >
        <span className="font-mono text-ink-muted text-xs">
          {indexPad(index)}{" "}
          <span className={cx(compact && "hidden md:inline")}>{title}</span>
        </span>
        <span
          className={cx(
            "block size-2 rounded-full",
            active ? `bg-(--tint)` : "bg-ink-subtle",
          )}
        />
      </div>
    </div>
  );
}
