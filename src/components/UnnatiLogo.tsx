import React from "react";

interface UnnatiLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function UnnatiLogo({ className = "", showText = true, size = "md" }: UnnatiLogoProps) {
  // Height sizing
  const hClass = {
    sm: "h-8 md:h-9",
    md: "h-14 md:h-16",
    lg: "h-20 md:h-24"
  }[size];

  const logoUrl = "https://unnatidevelopment.in/wp-content/uploads/2019/12/hdlogo-1-300x77.png";

  if (!showText) {
    // Elegant frame crop to show ONLY the circular emblem on the left
    return (
      <div 
        className={`relative overflow-hidden rounded-full aspect-square ${hClass} ${className}`}
        id="unnati-emblem-cropped"
      >
        <img
          src={logoUrl}
          alt="Unnati Emblem"
          referrerPolicy="no-referrer"
          className="absolute left-0 top-0 h-full w-auto max-w-none object-contain"
          style={{ transform: "scale(1.08)", transformOrigin: "left center" }}
        />
      </div>
    );
  }

  // Render the full corporate logo (includes the text elements side by side)
  return (
    <div className={`flex items-center select-none ${className}`} id="unnati-full-logo">
      <img
        src={logoUrl}
        alt="Unnati Development & Training Centre"
        referrerPolicy="no-referrer"
        className={`${hClass} w-auto object-contain`}
      />
    </div>
  );
}
