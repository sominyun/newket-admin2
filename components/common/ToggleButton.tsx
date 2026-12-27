import { Button, type ButtonProps } from "flowbite-react";

export function ToggleButton({
  selected,
  ...props
}: ButtonProps & { selected: boolean }) {
  return (
    <Button
      type="button"
      color="light"
      aria-pressed={selected}
      className={`whitespace-nowrap max-sm:px-3 ${
        selected
          ? "border-primary-600 bg-primary-50 text-primary-700 hover:bg-primary-50 z-10 border-l not-first:-ml-px"
          : ""
      }`}
      {...props}
    />
  );
}
