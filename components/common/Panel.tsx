import type { ReactNode } from "react";
import { HiOutlineX } from "react-icons/hi";

export function Panel({
  title,
  help,
  onClose,
  children,
}: {
  title: string;
  help?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 border-t border-gray-200 pt-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-1 pt-1">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          {help}
        </div>
        <button
          type="button"
          aria-label="닫기"
          className="shrink-0 rounded-lg p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-900"
          onClick={onClose}
        >
          <HiOutlineX className="h-5 w-5" />
        </button>
      </div>
      {children}
    </section>
  );
}
