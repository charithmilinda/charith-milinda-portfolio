"use client";

import { useState, useTransition, type ReactNode } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@/lib/dnd";
import { CSS } from "@dnd-kit/utilities";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/form";
import { cn } from "@/lib/utils";

/**
 * A list you can reorder by dragging (or with the keyboard: Tab to a handle, Space, arrow keys, Space).
 * Press "Save order" to store the new order.
 */
export function SortableList<T extends { id: string }>({
  items,
  render,
  onSave,
  emptyText,
}: {
  items: T[];
  render: (item: T, index: number) => ReactNode;
  onSave: (ids: string[]) => Promise<{ ok?: string; error?: string }>;
  emptyText: string;
}) {
  const [order, setOrder] = useState(items);
  const [baseline, setBaseline] = useState(items);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  // When the page reloads with fresh data, start from it.
  if (items !== baseline) {
    setBaseline(items);
    setOrder(items);
  }
  const changed = order.some((item, i) => item.id !== items[i]?.id);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    setOrder((list) => arrayMove(list, list.findIndex((i) => i.id === active.id), list.findIndex((i) => i.id === over.id)));
    setMessage(null);
  }

  if (!items.length) return <p className="border border-line bg-panel px-5 py-8 text-center text-muted">{emptyText}</p>;

  return (
    <div className="flex flex-col gap-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd} modifiers={[restrictToVerticalAxis]}>
        <SortableContext items={order.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <ol className="flex flex-col gap-2">
            {order.map((item, i) => (
              <Row key={item.id} id={item.id} index={i}>
                {render(item, i)}
              </Row>
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      <div className="flex gap-3">
        <Button
          variant="primary"
          disabled={!changed || pending}
          onClick={() =>
            startTransition(async () => {
              const r = await onSave(order.map((i) => i.id));
              setMessage(r.error ? { tone: "error", text: r.error } : { tone: "ok", text: r.ok ?? "Saved." });
            })
          }
        >
          {pending ? "Saving…" : "Save order"}
        </Button>
        {changed ? (
          <Button variant="ghost" onClick={() => setOrder(items)}>
            Undo changes
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function Row({ id, index, children }: { id: string; index: number; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-3 border border-line bg-panel py-2 pr-4 pl-2", isDragging && "relative z-10 border-accent shadow-xl")}
    >
      <button type="button" {...attributes} {...listeners} aria-label={`Drag to reorder item ${index + 1}`} className="flex size-10 cursor-grab touch-none items-center justify-center text-muted hover:text-ink active:cursor-grabbing">
        <AdminIcon name="drag" className="size-5" strokeWidth={3} />
      </button>
      <span className="w-7 text-sm text-faint">{String(index + 1).padStart(2, "0")}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}
