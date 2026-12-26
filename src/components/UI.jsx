import { useEffect } from 'react';
import {
  AlertCircleIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
  XIcon,
} from './Icons';

const BUTTON_VARIANTS = {
  primary: 'bg-ink text-canvas hover:opacity-85',
  secondary:
    'bg-transparent text-ink border border-hairline hover:bg-surface hover:border-hairline-strong',
  accent: 'bg-accent text-white hover:bg-accent-hover',
  graphitePrimary: 'bg-graphite-ink text-white hover:bg-neutral-800',
  graphiteSecondary:
    'bg-white text-graphite-secondary border border-neutral-200 hover:bg-neutral-50 hover:text-graphite-ink',
  danger: 'bg-white text-red-600 border border-red-200 hover:bg-red-50',
  dangerSolid: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-ink-secondary hover:text-ink hover:bg-surface',
};

const BUTTON_SIZES = {
  sm: 'h-9 px-3 text-xs rounded-[4px]',
  md: 'min-h-[44px] h-11 px-4 text-sm rounded-[6px]',
  lg: 'min-h-[44px] h-11 px-5 text-sm rounded-[6px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-[background-color,border-color,color,transform] duration-150 ease-editorial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed ${
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary
      } ${BUTTON_SIZES[size] || BUTTON_SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

const BADGE_VARIANTS = {
  neutral: 'bg-neutral-100 text-graphite-secondary',
  paper: 'bg-paper-raised text-paper-secondary',
  primary: 'bg-primary-50 text-primary-700',
  danger: 'bg-red-50 text-red-700',
};

export function Badge({ variant = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-xs font-medium ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = 'Search',
  ariaLabel = 'Search',
  theme = 'paper',
  className = '',
  id,
}) {
  const inputClass = theme === 'graphite' ? 'admin-input' : 'tn-input';
  const mutedText = theme === 'graphite' ? 'text-graphite-muted hover:text-graphite-ink' : 'text-paper-muted hover:text-paper-ink';

  return (
    <div className={`relative ${className}`}>
      <span
        className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${
          theme === 'graphite' ? 'text-graphite-muted' : 'text-paper-muted'
        }`}
      >
        <SearchIcon className="w-4 h-4" />
      </span>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={`${inputClass} pl-10 pr-9`}
      />
      {value && (
        <button
          type="button"
          onClick={() => (onClear ? onClear() : onChange(''))}
          className={`absolute inset-y-0 right-0 pr-3 flex items-center transition-colors duration-150 ${mutedText}`}
          aria-label="Clear search"
        >
          <XIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  theme = 'paper',
  className = '',
}) {
  const isGraphite = theme === 'graphite';
  return (
    <div
      className={`text-center py-12 px-6 rounded-[6px] border ${
        isGraphite
          ? 'bg-white border-neutral-200'
          : 'bg-surface/40 border-hairline'
      } ${className}`}
    >
      {icon && (
        <div
          className={`w-10 h-10 rounded-[6px] flex items-center justify-center mx-auto mb-4 ${
            isGraphite
              ? 'bg-neutral-100 text-graphite-secondary'
              : 'bg-surface text-ink-secondary'
          }`}
        >
          {icon}
        </div>
      )}
      <h3
        className={`font-serif font-semibold text-xl mb-1.5 ${
          isGraphite ? 'text-graphite-ink' : 'text-ink'
        }`}
      >
        {title}
      </h3>
      {description && (
        <p
          className={`text-sm max-w-md mx-auto leading-relaxed ${
            isGraphite ? 'text-graphite-secondary' : 'text-ink-secondary'
          }`}
        >
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Notice({ tone = 'info', className = '', children }) {
  const styles =
    tone === 'error'
      ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200'
      : tone === 'success'
      ? 'border-hairline-strong bg-surface text-ink'
      : 'border-hairline bg-surface text-ink-secondary';

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-[6px] border px-4 py-3 text-sm ${styles} ${className}`}
    >
      {tone === 'error' ? (
        <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
      ) : tone === 'success' ? (
        <CheckIcon className="w-4 h-4 shrink-0 mt-0.5" />
      ) : null}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function Toast({ message, tone = 'success', onClose }) {
  useEffect(() => {
    if (!message || !onClose) return undefined;
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        role="status"
        className={`flex items-center gap-2.5 rounded-[8px] border px-4 py-3 text-sm shadow-elevated bg-white ${
          tone === 'error'
            ? 'border-red-200 text-red-700'
            : 'border-primary-200 text-primary-800'
        }`}
      >
        {tone === 'error' ? (
          <AlertCircleIcon className="w-4 h-4 shrink-0" />
        ) : (
          <CheckIcon className="w-4 h-4 shrink-0" />
        )}
        <span className="font-medium">{message}</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-2 text-neutral-400 hover:text-neutral-700"
            aria-label="Dismiss notification"
          >
            <XIcon className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-neutral-950/35 backdrop-blur-[1px]"
        onClick={() => !loading && onCancel?.()}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="relative z-10 w-full max-w-md rounded-[12px] bg-white border border-neutral-200 shadow-elevated p-6"
      >
        <h2
          id="confirm-modal-title"
          className="font-serif font-medium text-xl text-graphite-ink"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-sm text-graphite-secondary leading-relaxed">
            {description}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <Button
            variant="graphiteSecondary"
            size="md"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant="dangerSolid"
            size="md"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Working…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  theme = 'paper',
  className = '',
}) {
  if (!totalPages || totalPages <= 1) return null;

  const isGraphite = theme === 'graphite';
  const baseBtn = isGraphite
    ? 'border-neutral-200 bg-white text-graphite-secondary hover:bg-neutral-50 hover:text-graphite-ink'
    : 'border-hairline bg-transparent text-ink-secondary hover:border-hairline-strong hover:text-ink';
  const activeBtn = isGraphite
    ? 'border-graphite-ink bg-graphite-ink text-white'
    : 'border-ink bg-ink text-canvas';

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= page - 1 && i <= page + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-between gap-2 sm:gap-4 ${className}`}
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] h-11 px-3 rounded-[6px] border text-xs font-medium transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${baseBtn}`}
      >
        <ChevronLeftIcon className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Previous</span>
      </button>

      <div className="flex items-center gap-1.5">
        {pages.map((p, idx) =>
          p === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-xs text-ink-muted select-none"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] h-11 px-2.5 rounded-[6px] border font-mono text-xs font-medium tabular-nums transition-colors duration-150 ${
                p === page ? activeBtn : baseBtn
              }`}
            >
              {p}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] h-11 px-3 rounded-[6px] border text-xs font-medium transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${baseBtn}`}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRightIcon className="w-3.5 h-3.5" />
      </button>
    </nav>
  );
}
