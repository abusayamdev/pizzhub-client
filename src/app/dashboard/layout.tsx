// Shared dashboard shell. The sidebar arrives in the next task;
// the nested role layouts below already guard access by role.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      {children}
    </div>
  );
}
