"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type NewStatusDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string, color: string) => Promise<void>;
};

const PRESET_COLORS = [
  "#6b7280",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#10b981",
  "#ef4444",
  "#ec4899",
  "#14b8a6",
];

export function NewStatusDialog({ open, onOpenChange, onCreate }: NewStatusDialogProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[1]);
  const [submitting, setSubmitting] = useState(false);

  async function create() {
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreate(name.trim(), color);
      setName("");
      setColor(PRESET_COLORS[1]);
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Create custom status</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="e.g. Blocked, Review, QA"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && create()}
            autoFocus
          />

          <div>
            <p className="mb-2 text-sm text-muted-foreground">Color</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Select color ${c}`}
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 cursor-pointer rounded-full transition-transform hover:scale-110 ${
                    color === c ? "ring-2 ring-ring ring-offset-2 ring-offset-popover" : ""
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <Button onClick={create} disabled={!name.trim() || submitting} className="w-full">
            Create status
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
