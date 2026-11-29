import { useRef, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
import { Button } from "./ui/button";
import { compressPhoto } from "../lib/portfolio";
import { toast } from "sonner";

export function Editable({
  value,
  editing,
  onChange,
  className = "",
  label,
}: {
  value: string;
  editing: boolean;
  onChange: (value: string) => void;
  className?: string;
  label: string;
}) {
  return (
    <span
      className={`editable ${className}`}
      contentEditable={editing}
      suppressContentEditableWarning
      aria-label={editing ? `Edit ${label}` : undefined}
      role={editing ? "textbox" : undefined}
      onBlur={(e) => {
        if (editing) onChange(e.currentTarget.innerText);
      }}
    >
      {value}
    </span>
  );
}
export function ImageUpload({
  onChange,
  children,
  className = "",
}: {
  onChange: (url: string) => void;
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={className}
        onClick={() => ref.current?.click()}
      >
        <Upload />
        {children ?? "Upload photo"}
      </Button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            onChange(await compressPhoto(file));
            toast.success("Photo added. Save your changes to keep it.");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not upload this image.");
          }
          e.target.value = "";
        }}
      />
    </>
  );
}
export function ItemControls({
  onDelete,
  onMove,
  first,
  last,
}: {
  onDelete: () => void;
  onMove: (direction: number) => void;
  first: boolean;
  last: boolean;
}) {
  return (
    <div className="item-controls">
      <Button
        variant="ghost"
        size="icon"
        title="Move up"
        aria-label="Move up"
        disabled={first}
        onClick={() => onMove(-1)}
      >
        <ArrowUp />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Move down"
        aria-label="Move down"
        disabled={last}
        onClick={() => onMove(1)}
      >
        <ArrowDown />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Delete item"
        aria-label="Delete item"
        onClick={onDelete}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
