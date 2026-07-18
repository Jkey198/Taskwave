"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type DeleteBoardDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boardTitle: string;
  onConfirm: () => Promise<void>;
};

export function DeleteBoardDialog({
  open,
  onOpenChange,
  boardTitle,
  onConfirm,
}: DeleteBoardDialogProps) {
  const [deleting, setDeleting] = useState(false);

  async function confirm() {
    setDeleting(true);
    try {
      await onConfirm();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete board</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Are you sure you want to delete{" "}
          <strong className="text-foreground">{boardTitle}</strong>? This permanently removes
          all its tasks and history and cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={deleting}>
            {deleting ? "Deleting…" : "Delete board"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
