import React from 'react';
import {
  Utensils,
  Home,
  Car,
  ShoppingBag,
  Zap,
  HeartPulse,
  Film,
  GraduationCap,
  Tag,
  Briefcase,
  Laptop,
  TrendingUp,
  Building2,
  Gift,
  Wallet
} from 'lucide-react';

const ICON_MAP = {
  Utensils,
  Home,
  Car,
  ShoppingBag,
  Zap,
  HeartPulse,
  Film,
  GraduationCap,
  Tag,
  Briefcase,
  Laptop,
  TrendingUp,
  Building2,
  Gift,
  Wallet
};

export const CategoryIcon = ({ name, size = 16, color = 'currentColor' }) => {
  const IconComp = ICON_MAP[name] || Tag;
  return <IconComp size={size} color={color} />;
};
