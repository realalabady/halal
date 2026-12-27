import React from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
  /** "accent": orange tile + light pulse (default). "mono": inherits currentColor. */
  tone?: "accent" | "mono";
}

/**
 * شعار حلالي: مربّع منحني (شاشة جوال / وجه ساعة) يقطعه خط نبض، مع تاج جانبي
 * صغير يلمّح للساعة. نفس الشكل في الرأس والتذييل والأيقونة.
 */
const BrandMark: React.FC<BrandMarkProps> = ({
  size = 32,
  className,
  tone = "accent",
}) => {
  const tile = tone === "accent" ? "var(--primary)" : "currentColor";
  const pulse = tone === "accent" ? "var(--on-primary)" : "var(--surface, #fff)";
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="3" width="33" height="34" rx="10.5" fill={tile} />
      <rect x="35.5" y="14" width="2.5" height="7" rx="1.25" fill={tile} />
      <path
        d="M8 21.5h5.5l2.6-6.5 4.2 12 2.9-8 1.8 2.5H29"
        fill="none"
        stroke={pulse}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BrandMark;
