import React from "react";

export const LogoMark = ({ size = 28, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="8" className="fill-[#0A0A0A] dark:fill-[#F3F4F6]" />
    <path
      d="M7.5 22.5 L13 17 L17 20 L23.5 13.5"
      className="stroke-[#FFFFFF] dark:stroke-[#0A0A0A]"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18 12.5 H24.5 V19"
      className="stroke-[#FACC15] dark:stroke-[#CA8A04]"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Logo = ({ size = 28, className = "" }: { size?: number; className?: string }) => (
  <span className={`flex items-center gap-2 ${className}`}>
    <LogoMark size={size} />
    <span className="text-xl font-semibold font-ibm-plex-mono tracking-tight text-black">
      levrix
    </span>
  </span>
);

export default Logo;
