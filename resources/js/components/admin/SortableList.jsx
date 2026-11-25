import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Rows you drag up and down by their handle, with the mouse, a finger, or
 * the keyboard (focus the handle, Space to lift, arrows to move, Space to
 * drop). `onChange` gets the whole new order, never a single move.
 */
export function SortableList({ items, getId, onChange, renderItem, label = 'item', className, disabled = false }) {
    const sensors = useSensors(
        // A small threshold, so a click on the handle is not a drag.
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );
    const ids = items.map((item, i) => String(getId(item, i)));

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={({ active, over }) => {
                if (!over || active.id === over.id) return;
                onChange(arrayMove(items, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
            }}
            accessibility={{
                screenReaderInstructions: { draggable: `To move a ${label}, press Space, move it with the arrow keys, and press Space again to drop it.` },
            }}
        >
            <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={disabled}>
                <ul className={cn('flex flex-col gap-2', className)}>
                    {items.map((item, i) => (
                        <SortableRow key={ids[i]} id={ids[i]} label={label} position={i + 1} disabled={disabled}>
                            {(handle) => renderItem(item, i, handle)}
                        </SortableRow>
                    ))}
                </ul>
            </SortableContext>
        </DndContext>
    );
}

function SortableRow({ id, label, position, disabled, children }) {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
    const handle = (
        <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Drag to move ${label} ${position}`}
            disabled={disabled}
            className="flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
        >
            <GripVertical className="h-4 w-4" />
        </button>
    );
    return (
        <li
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            className={cn('relative', isDragging && 'z-10 opacity-90 shadow-lg')}
        >
            {children(handle)}
        </li>
    );
}
