// Wide container for the elevated two-panel auth design (dark side
// panel + white form panel). The reset-password page centres itself
// inside the same container.
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
      {children}
    </div>
  );
}
