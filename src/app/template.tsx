export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full items-center py-12 motion-safe:transition-[opacity,translate] motion-safe:duration-700 sm:py-20 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0">
      {children}
    </div>
  );
}
