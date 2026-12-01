"use client";

type Props = {
  action: (formData: FormData) => Promise<void>;
  id: number;
  label: string;
  confirmText: string;
};

/** A delete button that asks for confirmation before submitting. */
export function ConfirmDelete({ action, id, label, confirmText }: Props) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn-danger">
        {label}
      </button>
    </form>
  );
}
