import {
  Award,
  Briefcase,
  Car,
  Film,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Package,
  Plane,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Store,
  TrendingUp,
  Users,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Briefcase,
  Award,
  Store,
  TrendingUp,
  Laptop,
  PlusCircle,
  Utensils,
  ShoppingBag,
  Home,
  Zap,
  Car,
  GraduationCap,
  HeartPulse,
  Film,
  Plane,
  Receipt,
  Users,
  Package,
  Wallet,
};

export function CategoryIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Package;
  return <Icon className={className} />;
}
