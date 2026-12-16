import type { ComponentType } from "react";
import type { IconProps } from "../../icons/types";

interface EmptyStateProps {
  icon: ComponentType<IconProps>;
  message: string;
  style?: "small" | "normal" | "large";
}

const SIZES = {
  small: "size-16",
  normal: "size-24",
  large: "size-32",
};

function EmptyState({
  icon: Icon,
  message,
  style = "normal",
}: EmptyStateProps) {
  const small = style === "small";

  return (
    <div
      role="status"
      className="flex flex-1 flex-col items-center justify-center px-2.5 py-8 text-center"
    >
      <span
        className="text-neutral-600 dark:text-neutral-400"
        aria-hidden="true"
      >
        <Icon className={SIZES[style]} fill={false} />
      </span>
      <p
        className={`m-0 mt-2 max-w-80 ${
          small ? "text-xs" : "text-sm"
        } text-neutral-600 dark:text-neutral-400`}
      >
        {message}
      </p>
    </div>
  );
}

export default EmptyState;
