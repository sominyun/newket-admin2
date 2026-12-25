import { Tooltip } from "flowbite-react";
import { HiOutlineQuestionMarkCircle } from "react-icons/hi";

export function HelpTip({ guide, text }: { guide: string; text: string }) {
  return (
    <Tooltip
      content={
        <div className="w-64 space-y-1 font-normal">
          <p>{text}</p>
          <p className="text-xs text-gray-300">
            누르면 사용설명서가 새 탭으로 열립니다.
          </p>
        </div>
      }
    >
      <a
        href={`/guide#${guide}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`도움말: ${text}`}
        className="hover:text-primary-600 block text-gray-400"
      >
        <HiOutlineQuestionMarkCircle className="h-5 w-5" />
      </a>
    </Tooltip>
  );
}
