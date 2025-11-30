import { Category, TransactionType } from './types';
import { Utensils, Plane, ShoppingBag, Home, Stethoscope, DollarSign, Briefcase, LayoutGrid, CircleDashed } from 'lucide-react';

export const CATEGORY_COLORS: Record<string, string> = {
  [Category.FOOD]: '#f59e0b', // Amber
  [Category.TRAVEL]: '#3b82f6', // Blue
  [Category.SHOPPING]: '#ec4899', // Pink
  [Category.RENT]: '#8b5cf6', // Violet
  [Category.MEDICAL]: '#ef4444', // Red
  [Category.OTHER]: '#64748b', // Slate
  [Category.SALARY]: '#10b981', // Emerald
  [Category.INVESTMENT]: '#06b6d4', // Cyan
  [Category.FREELANCE]: '#f97316', // Orange
};

export const CATEGORY_ICONS: Record<string, any> = {
  [Category.FOOD]: Utensils,
  [Category.TRAVEL]: Plane,
  [Category.SHOPPING]: ShoppingBag,
  [Category.RENT]: Home,
  [Category.MEDICAL]: Stethoscope,
  [Category.SALARY]: DollarSign,
  [Category.INVESTMENT]: Briefcase,
  [Category.FREELANCE]: LayoutGrid,
  [Category.OTHER]: CircleDashed,
};
