/** Forma maydoni: label, input va xato matni. */
export function Field({ label, error, hint, ...input }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = input.id ?? input.name;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <input id={id} {...input} aria-invalid={error ? true : undefined}
        className="h-11 rounded-xl border border-line bg-white px-3.5 text-[0.9375rem] outline-none focus:border-accent aria-[invalid=true]:border-[#b4534a]" />
      {error ? <p className="text-sm text-[#9b3d35]">{error}</p> : hint ? <p className="text-sm text-subtle">{hint}</p> : null}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <p role="alert" className="rounded-xl bg-[#f6e9e7] px-4 py-3 text-sm text-[#7d2f28]">{message}</p>;
}

export const primaryButton = "inline-flex h-11 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accent-dark disabled:opacity-60";
