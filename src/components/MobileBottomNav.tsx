'use client';

import React, { useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LiquidNavbar, NimbusIcons, type LiquidNavItem } from './LiquidNavbar';

interface MobileBottomNavProps {
  selectedTurfId: string;
  upcomingCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  selectedTurfId,
  upcomingCount,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const items: (LiquidNavItem & { href: string })[] = useMemo(
    () => [
      {
        label: 'Explore',
        href: '/',
        icon: NimbusIcons.globe,
        fx: 'spin',
      },
      {
        label: 'Arenas',
        href: `/arenas/${selectedTurfId}`,
        icon: NimbusIcons.stadium,
        fx: 'glow',
      },
      {
        label: 'Bookings',
        href: '/my-bookings',
        icon: NimbusIcons.ticket,
        fx: 'drop',
      },
      {
        label: 'Clubs',
        href: '/favorites-clubs',
        icon: NimbusIcons.shield,
        fx: 'wave',
      },
    ],
    [selectedTurfId, upcomingCount]
  );

  const activeIndex = useMemo(() => {
    if (pathname.startsWith('/arenas') || pathname.startsWith('/slot-booking')) return 1;
    if (pathname.startsWith('/my-bookings')) return 2;
    if (pathname.startsWith('/favorites-clubs')) return 3;
    return 0;
  }, [pathname]);

  return (
    <div className="lg:hidden fixed bottom-3 left-2 right-2 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-[420px]">
        <LiquidNavbar
          items={items}
          active={activeIndex}
          tone="light"
          compact={false}
          onChange={(idx) => {
            const target = items[idx];
            if (target?.href) {
              router.push(target.href);
            }
          }}
        />
      </div>
    </div>
  );
};
