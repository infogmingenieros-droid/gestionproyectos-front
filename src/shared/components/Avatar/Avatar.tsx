import type { HTMLAttributes } from "react";
import { avatarFor } from "./avatarUtils";
import { initialColor } from "../../../utils/initialColor";

const avatarSizes = {
  xxs: "size-4 text-[8px]",
  xs: "size-5 text-[9px]",
  sm: "size-6 text-xs",
  md: "size-7 text-xs",
  lg: "size-8 text-sm",
  xl: "size-9 text-base",
} as const;

type AvatarSize = keyof typeof avatarSizes;

interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: AvatarSize;
}

export default function Avatar({
  name,
  size = "md",
  className = "",
  ...props
}: AvatarProps) {
  const initials = avatarFor(name);

  return (
    <span
      {...props}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none text-neutral-100 ${initialColor(
        name,
      )} ${avatarSizes[size]} ${className}`}
    >
      <span className="leading-none tracking-normal uppercase flex items-center justify-center">
        {initials}
      </span>
    </span>
  );
}
