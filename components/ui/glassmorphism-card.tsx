
'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassmorphismCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

export function GlassmorphismCard({ 
  children, 
  className, 
  hover = false,
  padding = 'md'
}: GlassmorphismCardProps) {
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  return (
    <div 
      className={cn(
        'glass-card rounded-xl',
        paddingClasses[padding],
        hover && 'glass-card-hover cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}
