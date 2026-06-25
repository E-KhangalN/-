import React from "react";
import { ShagaiSide } from "../types";

interface ShagaiVisualProps {
  side: ShagaiSide;
  size?: number;
  className?: string;
  glow?: boolean;
}

export const ShagaiVisual: React.FC<ShagaiVisualProps> = ({
  side,
  size = 80,
  className = "",
  glow = false,
}) => {
  // Traditional colors
  const goldColor = "#D4AF37"; // Metallic gold
  const goldLight = "#F3E5AB"; // Golden silk
  const bronzeColor = "#CD7F32"; // Soft bronze

  const renderSVGContent = () => {
    switch (side) {
      case "mori": // Horse (Морь)
        return (
          <g>
            {/* Styled outline representation of a horse profile */}
            <path
              d="M 25 75 Q 32 50 25 35 Q 22 25 35 25 C 40 25 45 18 50 15 C 52 22 45 28 48 35 Q 52 42 62 45 Q 75 48 70 60 Q 65 65 72 75"
              fill="none"
              stroke={goldColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 28 45 C 32 40 40 40 45 42 M 35 32 C 40 28 45 32 48 30"
              fill="none"
              stroke={goldLight}
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Mane & Details */}
            <circle cx="42" cy="22" r="2" fill={goldLight} />
            <path
              d="M 25 75 L 75 75"
              stroke={bronzeColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Small nomadic symbol (Argal) or star */}
            <path
              d="M 50 55 L 50 65 M 45 60 L 55 60"
              stroke={goldColor}
              strokeWidth="1.5"
            />
          </g>
        );
      case "khoni": // Sheep (Хонь)
        return (
          <g>
            {/* Curved spiral horns and fluffy body profile */}
            <path
              d="M 30 50 Q 25 35 40 30 Q 55 25 65 35 Q 75 45 60 55 Q 50 62 45 55 Q 35 48 30 50"
              fill="none"
              stroke={goldColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Horn spiral */}
            <path
              d="M 55 35 C 50 30 45 35 45 40 C 45 45 52 48 58 42 C 62 38 60 30 52 30"
              fill="none"
              stroke={goldLight}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="48" cy="40" r="2" fill={goldLight} />
            <path
              d="M 25 75 L 75 75"
              stroke={bronzeColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Decorative cloud pattern (Үүлэн хээ) */}
            <path
              d="M 35 62 Q 40 58 45 62 Q 50 66 55 62"
              fill="none"
              stroke={goldColor}
              strokeWidth="1.5"
            />
          </g>
        );
      case "temee": // Camel (Тэмээ)
        return (
          <g>
            {/* Double humps and curved long neck */}
            <path
              d="M 25 75 C 28 65 32 50 30 40 C 28 30 35 25 38 32 C 40 42 46 45 52 42 C 58 40 62 48 68 45 Q 75 42 70 60 L 72 75"
              fill="none"
              stroke={goldColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Hump detailing */}
            <path
              d="M 42 35 Q 46 32 48 38 M 58 35 Q 62 32 64 38"
              fill="none"
              stroke={goldLight}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="34" cy="30" r="2" fill={goldLight} />
            <path
              d="M 25 75 L 75 75"
              stroke={bronzeColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        );
      case "yamaa": // Goat (Ямаа)
        return (
          <g>
            {/* Straight sharp horns and light build */}
            <path
              d="M 25 75 L 35 55 Q 30 40 40 32 C 45 25 50 15 52 10 Q 55 22 45 35 Q 48 45 62 48 Q 72 50 68 62 L 72 75"
              fill="none"
              stroke={goldColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Long Horn ridges */}
            <path
              d="M 45 25 Q 42 20 40 15 M 48 20 Q 45 15 42 10"
              fill="none"
              stroke={goldLight}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="45" cy="35" r="2" fill={goldLight} />
            <path
              d="M 25 75 L 75 75"
              stroke={bronzeColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${
        glow ? "shadow-lg shadow-amber-500/20" : ""
      } ${className}`}
      style={{
        width: size,
        height: size,
        background: "radial-gradient(circle, #2a2015 0%, #150f0a 100%)",
        border: `2px solid ${glow ? goldColor : "#3d2e1f"}`,
        boxShadow: glow ? `0 0 15px rgba(212, 175, 55, 0.4)` : "none",
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-5/6 h-5/6"
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderSVGContent()}
      </svg>
      
      {/* Traditional label at bottom */}
      <div
        className="absolute bottom-1 text-[10px] font-mono tracking-wider font-semibold uppercase"
        style={{ color: goldLight }}
      >
        {side === "mori" && "Морь / Horse"}
        {side === "khoni" && "Хонь / Sheep"}
        {side === "temee" && "Тэмээ / Camel"}
        {side === "yamaa" && "Ямаа / Goat"}
      </div>
    </div>
  );
};
