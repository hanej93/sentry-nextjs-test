// src/components/ui/TestButton.tsx
// 재사용 가능한 테스트 버튼 컴포넌트 (loading 상태 내장)

"use client";

import { useState } from "react";

type ButtonVariant = "red" | "orange" | "blue" | "green" | "purple" | "gray";

interface TestButtonProps {
  label: string;
  description?: string;
  onClick: () => Promise<void> | void;
  variant?: ButtonVariant;
  disabled?: boolean;
}

// 버튼 색상 변형 매핑
const variantClasses: Record<ButtonVariant, string> = {
  red: "bg-red-700 hover:bg-red-600 border-red-600",
  orange: "bg-orange-700 hover:bg-orange-600 border-orange-600",
  blue: "bg-blue-700 hover:bg-blue-600 border-blue-600",
  green: "bg-green-700 hover:bg-green-600 border-green-600",
  purple: "bg-purple-700 hover:bg-purple-600 border-purple-600",
  gray: "bg-gray-700 hover:bg-gray-600 border-gray-600",
};

export default function TestButton({
  label,
  description,
  onClick,
  variant = "blue",
  disabled = false,
}: TestButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (isLoading || disabled) return;
    setIsLoading(true);
    try {
      await onClick();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isLoading}
      title={description}
      className={`
        relative px-4 py-2.5 rounded-lg border text-sm font-medium
        text-white transition-all duration-150 text-left
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
      `}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          실행 중...
        </span>
      ) : (
        label
      )}
      {description && !isLoading && (
        <span className="block text-xs text-white/60 mt-0.5 font-normal">
          {description}
        </span>
      )}
    </button>
  );
}
