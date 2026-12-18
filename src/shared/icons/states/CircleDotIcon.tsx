import type { IconProps } from "../types";

function CircleDotIcon({ className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <circle cx="12" cy="12" r="10" />
      <path
        d="M 12 12 L 12 5.5 A 6.5 6.5 0 0 1 17.63 15.25 Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export default CircleDotIcon;
