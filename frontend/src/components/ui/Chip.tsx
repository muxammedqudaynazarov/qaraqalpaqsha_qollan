export function Chip({ children, mono = false }: { children: React.ReactNode; mono?: boolean }) {
  return (
    <span className={`inline-flex rounded-md bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-dark ${mono ? "font-mono" : ""}`}>
      {children}
    </span>
  );
}
