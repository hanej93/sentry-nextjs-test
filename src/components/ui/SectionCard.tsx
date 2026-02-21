// src/components/ui/SectionCard.tsx
// 각 기능 카테고리를 감싸는 카드 레이아웃 컴포넌트

interface SectionCardProps {
  title: string;
  description: string;
  icon: string;
  children: React.ReactNode;
}

export default function SectionCard({
  title,
  description,
  icon,
  children,
}: SectionCardProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-start gap-3 mb-4">
        <span className="text-2xl">{icon}</span>
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="text-gray-400 text-sm">{description}</p>
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
