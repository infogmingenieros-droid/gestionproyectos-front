export type ControlSize = "lg" | "base" | "sm" | "xs";

export const CONTROL_SIZES: Record<ControlSize, string> = {
  lg: "px-4 py-2 text-base",
  base: "px-3 py-1.5 text-sm",
  sm: "px-2.5 py-1.5 text-xs",
  xs: "px-2.5 py-1 text-xs",
};
