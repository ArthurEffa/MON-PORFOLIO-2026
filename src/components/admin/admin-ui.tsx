import { useId, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { translateText } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import type { Copy } from "@/lib/copy";
import type { ErrorComponentProps } from "@tanstack/react-router";

export function AdminPageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="admin-page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

export function AdminError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="admin-state-card" role="alert">
      <h2>Cette section n’a pas pu être chargée</h2>
      <p>{error instanceof Error ? error.message : "Une erreur est survenue."}</p>
      <Button onClick={() => { void router.invalidate(); reset(); }}>Réessayer</Button>
    </div>
  );
}

export function AdminNotFound() {
  return (
    <div className="admin-state-card">
      <h2>Section introuvable</h2>
      <p>Choisissez un module dans la navigation de l’administration.</p>
    </div>
  );
}

export function TextField({ label, value, onChange, type = "text", required = false, placeholder }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "url" | "email" | "tel";
  required?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <label className="admin-field" htmlFor={id}>
      <span>{label}{required && " *"}</span>
      <Input id={id} type={type} value={value} required={required} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function BilingualField({ label, value, onChange, textarea = false, required = false }: {
  label: string;
  value: Copy;
  onChange: (value: Copy) => void;
  textarea?: boolean;
  required?: boolean;
}) {
  const id = useId();
  const translate = useServerFn(translateText);
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (text: string) => translate({ data: { text } }),
    onSuccess: (result) => {
      setError(null);
      onChange({ ...value, en: result.text });
    },
    onError: (cause) => setError(cause instanceof Error ? cause.message : "Traduction indisponible."),
  });
  const Field = textarea ? Textarea : Input;
  return (
    <div className="admin-bilingual">
      <div className="admin-bilingual-heading">
        <span>{label}{required && " *"}</span>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={!value.fr.trim() || mutation.isPending}
          onClick={() => mutation.mutate(value.fr)}
        >
          {mutation.isPending ? "Proposition…" : "Proposer la traduction"}
        </Button>
      </div>
      <div className="admin-bilingual-grid">
        <label htmlFor={`${id}-fr`}>
          <small>Français</small>
          <Field id={`${id}-fr`} value={value.fr} required={required} onChange={(event) => onChange({ ...value, fr: event.target.value })} />
        </label>
        <label htmlFor={`${id}-en`}>
          <small>Anglais, à relire</small>
          <Field id={`${id}-en`} value={value.en} onChange={(event) => onChange({ ...value, en: event.target.value })} />
        </label>
      </div>
      {error && <p className="admin-form-error" role="alert">{error}</p>}
    </div>
  );
}

export function ConfirmDelete({ label, onConfirm, pending = false }: { label: string; onConfirm: () => void; pending?: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label} disabled={pending}>
          <Trash2 size={15} />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer ce contenu ?</AlertDialogTitle>
          <AlertDialogDescription>Cette action est définitive. Le contenu ne sera plus visible sur le portfolio.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction className={buttonVariants({ variant: "destructive" })} onClick={onConfirm}>Supprimer</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function AdminList<T extends { id: string; published?: boolean }>({ items, selectedId, onSelect, onMove, onDelete, getTitle, getSubtitle, busy = false }: {
  items: T[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: "up" | "down") => void;
  onDelete: (id: string) => void;
  getTitle: (item: T) => string;
  getSubtitle?: (item: T) => string;
  busy?: boolean;
}) {
  return (
    <div className="admin-list">
      {items.map((item, index) => (
        <div className={selectedId === item.id ? "admin-list-row is-selected" : "admin-list-row"} key={item.id}>
          <button type="button" className="admin-list-select" aria-current={selectedId === item.id ? "true" : undefined} onClick={() => onSelect(item.id)}>
            <strong>{getTitle(item)}</strong>
            <small>{getSubtitle?.(item) ?? (item.published === false ? "Brouillon" : "Publié")}</small>
          </button>
          <div className="admin-list-actions">
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Monter" disabled={busy || index === 0} onClick={() => onMove(item.id, "up")}><ArrowUp size={14} /></Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Descendre" disabled={busy || index === items.length - 1} onClick={() => onMove(item.id, "down")}><ArrowDown size={14} /></Button>
            <ConfirmDelete label={`Supprimer ${getTitle(item)}`} onConfirm={() => onDelete(item.id)} pending={busy} />
          </div>
        </div>
      ))}
      {items.length === 0 && <p className="admin-empty">Aucun contenu pour le moment.</p>}
    </div>
  );
}

export function useAdminRefresh() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    void router.invalidate();
  };
}

export function mutationMessage(error: unknown) {
  return error instanceof Error ? error.message : "L’opération n’a pas abouti.";
}
