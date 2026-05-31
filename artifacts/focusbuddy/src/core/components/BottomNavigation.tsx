import React from 'react';
import { Link, useLocation } from 'wouter';
import { TreePine, Users, CalendarDays, UserRound } from 'lucide-react';

export function BottomNavigation() {
  const [location] = useLocation();

  const navItems = [
    { href: '/',        icon: TreePine,     label: 'Oasis'   },
    { href: '/shared',  icon: Users,        label: 'Shared'  },
    { href: '/garden',  icon: CalendarDays, label: 'Garden'  },
    { href: '/profile', icon: UserRound,    label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-[72px] soft-card mx-auto max-w-[480px] sm:max-w-none sm:rounded-none sm:border-x-0 sm:border-b-0 sm:border-t flex items-center justify-around px-4 z-50 rounded-t-[24px]">
      {navItems.map((item) => {
        const isActive = location === item.href;
        const Icon = item.icon;
        return (
          <Link 
            key={item.href} 
            href={item.href}
            className={`flex flex-col items-center justify-center w-16 h-16 transition-colors duration-200 ${isActive ? 'text-[#A8B5A2]' : 'text-[#8C7A6B]'}`}
            data-testid={`nav-${item.label.toLowerCase()}`}
          >
            <Icon size={24} className={isActive ? 'fill-[#E8EDE5]/50' : ''} />
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
