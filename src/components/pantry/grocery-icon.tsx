
import type { GroceryCategory } from '@/lib/types';
import {
  Carrot,
  Milk,
  Fish,
  Apple,
  Wheat,
  CookingPot,
  Blend,
  Package,
  CakeSlice,
  LucideProps,
  FC,
} from 'lucide-react';

const categoryIconMap: Record<string, FC<LucideProps>> = {
  'خضروات': Carrot,
  'ألبان وبيض': Milk,
  'لحوم ودواجن': Fish,
  'فواكه': Apple,
  'حبوب ومعكرونة': Wheat,
  'زيوت وخل': CookingPot,
  'بهارات': Blend,
  'مخبوزات': CakeSlice,
  'أخرى': Package,
};

interface GroceryIconProps {
  categoryName: string;
  className?: string;
}

export const GroceryIcon: FC<GroceryIconProps> = ({ categoryName, className }) => {
  const Icon = categoryIconMap[categoryName] || Package;
  return <Icon className={className} />;
};
