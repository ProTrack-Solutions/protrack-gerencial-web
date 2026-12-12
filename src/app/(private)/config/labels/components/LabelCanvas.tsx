import { useRef } from "react";
import { LabelConfig, LabelElement } from "@/interfaces/label.interface";
import { FIELDS, MIN_SIZE, clamp, fitElement, round } from "./labelModel";
import {
  BARCODE_QUIET_ZONE,
  LABEL_FONT,
  SAMPLE_BARS,
  layoutText,
  sampleValue,
} from "./labelRender";

interface Props {
  config: LabelConfig;
  logo: string;
  companyName: string;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (element: LabelElement) => void;
  onRemove: (id: string) => void;
}

type Handle = "nw" | "ne" | "sw" | "se" | "e" | "w";
const HANDLES: Handle[] = ["nw", "ne", "sw", "se", "e", "w"];

interface Drag {
  element: LabelElement;
  handle: Handle | null;
  startX: number;
  startY: number;
}

const SNAP = 0.5;
const snap = (value: number) => Math.round(value / SNAP) * SNAP;

const ANCHOR = { left: "start", center: "middle", right: "end" } as const;
const ASPECT = { left: "xMinYMid", center: "xMidYMid", right: "xMaxYMid" };

const anchorX = (e: LabelElement) =>
  e.align === "left"
    ? e.x
    : e.align === "center"
      ? e.x + e.width / 2
      : e.x + e.width;

/** Etiqueta em tamanho ampliado: cada unidade do SVG é 1 mm */
export function LabelCanvas({
  config,
  logo,
  companyName,
  selectedId,
  onSelect,
  onChange,
  onRemove,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const { paper, elements, border } = config;
  const { label_width: width, label_height: height } = paper;
  const selected = elements.find((e) => e.id === selectedId);
  const handleSize = Math.max(width / 60, height / 30);

  const toMm = (event: React.PointerEvent) => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
  };

  const startDrag = (
    event: React.PointerEvent,
    element: LabelElement,
    handle: Handle | null,
  ) => {
    const point = toMm(event);
    if (!point || event.button !== 0) return;
    event.stopPropagation();
    svgRef.current?.setPointerCapture(event.pointerId);
    dragRef.current = { element, handle, startX: point.x, startY: point.y };
    onSelect(element.id);
  };

  const moveDrag = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    const point = drag && toMm(event);
    if (!drag || !point) return;
    const dx = point.x - drag.startX;
    const dy = point.y - drag.startY;
    // Clique com um tremor da mão não deve deslocar o campo
    if (Math.abs(dx) < SNAP / 2 && Math.abs(dy) < SNAP / 2) return;

    const { element, handle } = drag;
    if (!handle) {
      onChange(
        fitElement(
          { ...element, x: snap(element.x + dx), y: snap(element.y + dy) },
          paper,
        ),
      );
      return;
    }

    let left = element.x;
    let top = element.y;
    let right = element.x + element.width;
    let bottom = element.y + element.height;
    if (handle.includes("w")) left = clamp(snap(left + dx), 0, right - MIN_SIZE);
    if (handle.includes("e")) right = clamp(snap(right + dx), left + MIN_SIZE, width);
    if (handle.includes("n")) top = clamp(snap(top + dy), 0, bottom - MIN_SIZE);
    if (handle.includes("s")) bottom = clamp(snap(bottom + dy), top + MIN_SIZE, height);
    onChange({
      ...element,
      x: round(left),
      y: round(top),
      width: round(right - left),
      height: round(bottom - top),
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const handleKeyDown = (event: React.KeyboardEvent, element: LabelElement) => {
    const step = event.shiftKey ? 2 : 0.5;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      onChange(
        fitElement(
          { ...element, x: element.x + move[0], y: element.y + move[1] },
          paper,
        ),
      );
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      onRemove(element.id);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(element.id);
    }
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto block max-h-[420px] w-full touch-none bg-white shadow-md select-none"
      style={{ aspectRatio: `${width} / ${height}`, maxWidth: `${(420 * width) / height}px` }}
      role="group"
      aria-label="Prévia da etiqueta"
      onPointerDown={() => onSelect(null)}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {border && (
        <rect
          x={0.1}
          y={0.1}
          width={width - 0.2}
          height={height - 0.2}
          fill="none"
          stroke="#b4b4b4"
          strokeWidth={0.2}
        />
      )}

      {elements.map((element) => (
        <g
          key={element.id}
          tabIndex={0}
          role="button"
          aria-label={`${FIELDS[element.type].label}. Use as setas para mover.`}
          aria-pressed={element.id === selectedId}
          className="cursor-move outline-none focus-visible:[&>rect:first-child]:stroke-blue-500"
          onPointerDown={(e) => startDrag(e, element, null)}
          onFocus={() => onSelect(element.id)}
          onKeyDown={(e) => handleKeyDown(e, element)}
        >
          <rect
            x={element.x}
            y={element.y}
            width={element.width}
            height={element.height}
            fill="transparent"
            stroke={element.id === selectedId ? "#2563eb" : "#cbd5e1"}
            strokeWidth={element.id === selectedId ? 1.5 : 1}
            strokeDasharray={element.id === selectedId ? undefined : "3 3"}
            vectorEffect="non-scaling-stroke"
          />
          <ElementContent element={element} logo={logo} companyName={companyName} />
        </g>
      ))}

      {selected &&
        HANDLES.map((handle) => {
          const x = handle.includes("w")
            ? selected.x
            : selected.x + selected.width;
          const y =
            handle.length === 1
              ? selected.y + selected.height / 2
              : handle.includes("n")
                ? selected.y
                : selected.y + selected.height;
          return (
            <rect
              key={handle}
              x={x - handleSize / 2}
              y={y - handleSize / 2}
              width={handleSize}
              height={handleSize}
              rx={handleSize / 5}
              fill="#ffffff"
              stroke="#2563eb"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              style={{
                cursor:
                  handle.length === 1
                    ? "ew-resize"
                    : handle === "nw" || handle === "se"
                      ? "nwse-resize"
                      : "nesw-resize",
              }}
              onPointerDown={(e) => startDrag(e, selected, handle)}
            />
          );
        })}
    </svg>
  );
}

function ElementContent({
  element,
  logo,
  companyName,
}: {
  element: LabelElement;
  logo: string;
  companyName: string;
}) {
  if (element.type === "logo") {
    if (!logo) return null;
    return (
      <image
        href={logo}
        x={element.x}
        y={element.y}
        width={element.width}
        height={element.height}
        opacity={element.opacity || 1}
        preserveAspectRatio={`${ASPECT[element.align]} meet`}
      />
    );
  }

  if (element.type === "barcode") {
    const unit = element.width / (SAMPLE_BARS.length + 2 * BARCODE_QUIET_ZONE);
    return Array.from(SAMPLE_BARS.matchAll(/1+/g), (bar) => (
      <rect
        key={bar.index}
        x={element.x + (bar.index + BARCODE_QUIET_ZONE) * unit}
        y={element.y}
        width={bar[0].length * unit}
        height={element.height}
        fill="#000000"
      />
    ));
  }

  const value = sampleValue(element, companyName);
  if (!value) return null;
  const { fontMm, lines } = layoutText(element, value);
  return lines.map((line, index) => (
    <text
      key={index}
      x={anchorX(element)}
      y={line.baseline}
      fontSize={fontMm}
      fontWeight={element.bold ? 700 : 400}
      textAnchor={ANCHOR[element.align]}
      fill="#000000"
      style={{ fontFamily: LABEL_FONT }}
    >
      {line.text}
    </text>
  ));
}
