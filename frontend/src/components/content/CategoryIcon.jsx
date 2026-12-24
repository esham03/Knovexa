import {
  Award,
  BookOpen,
  Building2,
  Compass,
  FlaskConical,
  Globe,
  Landmark,
  Leaf,
  Map,
  Orbit,
  Palette,
  Scale,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'

const MAP = {
  Award,
  BookOpen,
  Building2,
  Compass,
  FlaskConical,
  Globe,
  Landmark,
  Leaf,
  Map,
  Orbit,
  Palette,
  Scale,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
}

export function CategoryIcon({ name, className = 'h-5 w-5' }) {
  const Icon = MAP[name] || BookOpen
  return <Icon className={className} aria-hidden="true" />
}
