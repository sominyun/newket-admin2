import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  type ModalProps,
} from "flowbite-react";
import type { ReactNode } from "react";

export function AppModal({
  title,
  help,
  size,
  action,
  hint,
  onClose,
  children,
}: {
  title: string;
  help?: ReactNode;
  size: ModalProps["size"];
  action?: ReactNode;
  hint?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal show dismissible size={size} onClose={onClose}>
      <ModalHeader className="items-center border-gray-200">
        <span className="flex items-center gap-1">
          {title}
          {help}
        </span>
      </ModalHeader>
      <ModalBody className="space-y-6">{children}</ModalBody>
      {action && (
        <ModalFooter className="flex-wrap gap-3 border-t border-gray-200">
          {action}
          {hint && <p className="text-sm text-gray-500">{hint}</p>}
        </ModalFooter>
      )}
    </Modal>
  );
}
