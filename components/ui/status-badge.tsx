
'use client';

import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'matched' | 'unmatched' | 'pending' | 'high' | 'medium' | 'low';
  children: React.ReactNode;
  className?: string;
}

export function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const statusClasses = {
    matched: 'status-matched',
    unmatched: 'status-unmatched', 
    pending: 'status-pending',
    high: 'match-high',
    medium: 'match-medium',
    low: 'match-low'
  };

  return (
    <span className={cn('status-badge', statusClasses[status], className)}>
      {children}
    </span>
  );
}
