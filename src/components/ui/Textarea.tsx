import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...rest }, ref) => {
    const taId = id || `ta-${Math.random().toString(36).slice(2)}`;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={taId} className="block text-sm font-medium text-navy-800">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={taId}
          className={cn(
            'w-full px-3 py-2 rounded-lg border bg-white text-navy-900 placeholder-slate-400 text-sm',
            'focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400 transition-all resize-y min-h-[80px]',
            error ? 'border-red-400' : 'border-slate-300',
            className
          )}
          {...rest}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';