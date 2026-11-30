"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bookmark, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { T, useT } from "@magic-translate/react";
import NextLink from "@/components/LocalizedLink";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ToastAction } from "@/components/ui/toast";
import type { Chart } from "@/domain/chart";
import { toast } from "@/hooks/use-toast";
import { GA } from "@/services/google-analytics";
import {
  countSavedChords,
  type EditingSavedChord,
  FREE_SAVED_CHORDS_LIMIT,
  getEditingSavedChord,
  markPendingSave,
  replaceSavedChord,
  saveChord,
  SavedChordMissingError,
  SavedChordsLimitError,
  setEditingSavedChord,
  takePendingSave,
} from "@/services/saved-chords";
import { SubscriptionType } from "@/types";
import { useLocalizedRouter } from "@/utils/use-localized-router";
import { useSubscription } from "@/utils/useSubscription";
import { useUser } from "@/utils/useUser";
import { ChordNameDialog } from "./ChordNameDialog";

const LimitDialog = ({
  open,
  onOpenChange,
  source,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  source: string;
}) => {
  const t = useT();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Your free chord slots are full")}</DialogTitle>
          <DialogDescription>
            {/* Keep in sync with FREE_SAVED_CHORDS_LIMIT */}
            <T>
              Free accounts can save up to 3 chords. Go Pro to save as many as
              you like, or delete a chord in My chords to make room.
            </T>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <NextLink
            href="/my-chords"
            className={buttonVariants({ variant: "outline" })}
          >
            <T>Open My chords</T>
          </NextLink>
          <NextLink
            href="/pricing"
            className={buttonVariants()}
            onClick={() =>
              GA()?.("event", "saved_chords_limit_upgrade", { source })
            }
          >
            <T>Go Pro</T>
          </NextLink>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ReplaceDialog = ({
  editing,
  onClose,
  onReplace,
  onSaveAsNew,
}: {
  editing: EditingSavedChord | null;
  onClose(): void;
  onReplace(): Promise<void>;
  onSaveAsNew(): void;
}) => {
  const t = useT();
  const [replacing, setReplacing] = useState(false);
  const [error, setError] = useState(false);

  const replace = async () => {
    setReplacing(true);
    setError(false);
    try {
      await onReplace();
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setReplacing(false);
    }
  };

  return (
    <Dialog open={!!editing} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Replace the saved chord?")}</DialogTitle>
          <DialogDescription>
            <T>You opened</T>{" "}
            <span className="font-medium text-foreground">{editing?.name}</span>{" "}
            <T>
              from My chords. Replace it with your changes, or keep it and save
              a new chord.
            </T>
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p className="text-sm text-destructive">
            <T>Something went wrong. Please try again.</T>
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onSaveAsNew} disabled={replacing}>
            <T>Save as new chord</T>
          </Button>
          <Button onClick={replace} disabled={replacing}>
            {replacing && <Loader2 className="animate-spin" />}
            <T>Replace</T>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface Props {
  chart: Chart;
  /** Offer to replace the saved chord the editor was opened with. */
  replaceable?: boolean;
}

/** How a save started, sent with the analytics events. */
type SaveFlow = "new" | "save_as_new" | "after_signin";

export const SaveChord = ({ chart, replaceable = false }: Props) => {
  const source = replaceable ? "editor" : "chord_page";
  const t = useT();
  const router = useLocalizedRouter();
  const queryClient = useQueryClient();
  const { user, isLoading } = useUser();
  const subscription = useSubscription();
  const [nameOpen, setNameOpen] = useState(false);
  const [limitOpen, setLimitOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [editing, setEditing] = useState<EditingSavedChord | null>(null);
  const flow = useRef<SaveFlow>("new");

  const showLimit = useCallback(() => {
    GA()?.("event", "saved_chords_limit_reached", {
      source,
      flow: flow.current,
    });
    setLimitOpen(true);
  }, [source]);

  const openSave = useCallback(
    async (saveFlow: SaveFlow) => {
      flow.current = saveFlow;
      if (subscription !== SubscriptionType.PRO) {
        setChecking(true);
        try {
          if ((await countSavedChords()) >= FREE_SAVED_CHORDS_LIMIT) {
            showLimit();
            return;
          }
        } catch (err) {
          // The insert enforces the limit anyway, so carry on.
          console.error(err);
        } finally {
          setChecking(false);
        }
      }
      setNameOpen(true);
    },
    [subscription, showLimit],
  );

  // Back from signing in for a save: pick up where the visitor left off.
  useEffect(() => {
    if (user && subscription && takePendingSave()) {
      void Promise.resolve().then(() => openSave("after_signin"));
    }
  }, [user, subscription, openSave]);

  const onClick = () => {
    GA()?.("event", "save_chord_click", { signed_in: !!user, source });
    if (!user) {
      markPendingSave();
      router.push(`/signin?next=${encodeURIComponent("/")}`);
      return;
    }
    const opened = replaceable ? getEditingSavedChord() : null;
    if (opened) {
      GA()?.("event", "replace_prompt_shown");
      setEditing(opened);
      return;
    }
    openSave("new");
  };

  const showDone = (title: string, description: string) =>
    toast({
      title,
      description,
      action: (
        <ToastAction
          altText={t("Open My chords")}
          onClick={() => router.push("/my-chords")}
        >
          <T>Open My chords</T>
        </ToastAction>
      ),
    });

  const saveAsNew = () => {
    setEditing(null);
    openSave("save_as_new");
  };

  const onReplace = async () => {
    if (!editing) return;
    try {
      await replaceSavedChord(editing.id, chart);
    } catch (err) {
      if (err instanceof SavedChordMissingError) {
        // Deleted since it was opened, so there is nothing left to replace.
        setEditingSavedChord(null);
        saveAsNew();
        return;
      }
      throw err;
    }
    GA()?.("event", "replace_saved_chord");
    setEditing(null);
    queryClient.invalidateQueries(["saved-chords"]);
    showDone(t("Updated in My chords"), editing.name);
  };

  const onSubmit = async (name: string) => {
    try {
      const id = await saveChord(name, chart);
      if (replaceable) setEditingSavedChord({ id, name: name.trim() });
    } catch (err) {
      if (err instanceof SavedChordsLimitError) {
        setNameOpen(false);
        showLimit();
        return;
      }
      throw err;
    }
    GA()?.("event", "save_chord", { source, flow: flow.current });
    setNameOpen(false);
    queryClient.invalidateQueries(["saved-chords"]);
    showDone(t("Saved to My chords"), name.trim());
  };

  return (
    <div className="mt-8" id="save">
      <h2 className="mb-3 font-heading text-2xl font-semibold tracking-tight">
        <T>Save</T>
      </h2>
      <Button
        variant="outline"
        onClick={onClick}
        disabled={isLoading || checking}
      >
        {checking ? <Loader2 className="animate-spin" /> : <Bookmark />}
        <T>Save to my chords</T>
      </Button>
      <ChordNameDialog
        open={nameOpen}
        onOpenChange={setNameOpen}
        title={t("Save to my chords")}
        initialName={chart.settings.title || t("Unnamed chord")}
        submitLabel={t("Save")}
        onSubmit={onSubmit}
      />
      <ReplaceDialog
        editing={editing}
        onClose={() => setEditing(null)}
        onReplace={onReplace}
        onSaveAsNew={saveAsNew}
      />
      <LimitDialog
        open={limitOpen}
        onOpenChange={setLimitOpen}
        source={source}
      />
    </div>
  );
};
