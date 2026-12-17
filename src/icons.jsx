import {
  Home, UtensilsCrossed, Car, Gamepad2, HeartPulse, GraduationCap, Briefcase, Laptop, TrendingUp,
  ShoppingBag, Plane, Gift, PiggyBank, Wallet, Dog, Shirt, Smartphone, Zap, Coffee, Baby, Target, Shield,
} from 'lucide-react'

export const ICONS = {
  home: Home, food: UtensilsCrossed, car: Car, game: Gamepad2, health: HeartPulse, edu: GraduationCap,
  work: Briefcase, laptop: Laptop, invest: TrendingUp, shop: ShoppingBag, plane: Plane, gift: Gift,
  piggy: PiggyBank, wallet: Wallet, pet: Dog, shirt: Shirt, phone: Smartphone, energy: Zap,
  coffee: Coffee, baby: Baby, target: Target, shield: Shield,
}
export const Icon = ({ name, size = 16, ...p }) => {
  const C = ICONS[name] || Wallet
  return <C size={size} {...p} />
}

export const COLORS = ['#f97316', '#ef4444', '#ec4899', '#a855f7', '#6366f1', '#3b82f6', '#0ea5e9', '#14b8a6', '#22c55e', '#84cc16', '#eab308', '#78716c']
