'use client';

import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
import { Icon } from './Icon';
export { NeoModal } from './Neo';

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

const maxWidthMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  maxWidth = 'md',
  className,
}) => {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgba(28,25,18,0.5)] backdrop-blur-sm data-[state=open]:animate-fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <DialogPrimitive.Content
            className={cn(
              'neo-card relative w-full p-6 text-[var(--ink-900)] outline-none duration-200 data-[state=open]:animate-slide-up data-[state=closed]:animate-out',
              maxWidthMap[maxWidth],
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--neo-dark)]">
              <div className="space-y-1">
                {title && (
                  <DialogPrimitive.Title className="font-serif text-[19px] font-semibold text-[var(--ink-900)]">
                    {title}
                  </DialogPrimitive.Title>
                )}
                {description && (
                  <DialogPrimitive.Description className="text-[13px] leading-relaxed text-[var(--ink-500)]">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              {/* Sized by hand rather than with `.neo-btn` — that recipe carries a
                  40px min-height, which would stretch this 32px control. */}
              <DialogPrimitive.Close className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-700)] transition-colors hover:bg-[var(--paper-200)] hover:text-[var(--ink-900)] active:scale-[0.97]">
                <Icon name="close" className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            </div>

            <div className="py-4 text-[14px] text-[var(--ink-700)]">{children}</div>

            {footer && (
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--neo-dark)]">
                {footer}
              </div>
            )}
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
