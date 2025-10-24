import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'icon' | 'icon-danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  className = '', 
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-main disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles = {
    primary: 'bg-brand-primary text-white hover:bg-blue-800 focus:ring-brand-secondary',
    secondary: 'bg-slate-700 text-text-secondary hover:bg-slate-600 focus:ring-slate-500',
    success: 'bg-accent-success text-white hover:bg-green-600 focus:ring-accent-success',
    warning: 'bg-accent-warning text-black hover:bg-amber-500 focus:ring-accent-warning',
    danger: 'bg-accent-danger text-white hover:bg-red-600 focus:ring-accent-danger',
    icon: 'bg-transparent text-text-muted hover:bg-slate-700 hover:text-text-primary focus:ring-slate-400',
    'icon-danger': 'bg-transparent text-text-muted hover:bg-red-900/50 hover:text-accent-danger focus:ring-red-500',
  };

  const sizeStyles = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const iconSizeStyles = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  }

  const finalSize = variant.includes('icon') ? iconSizeStyles[size] : sizeStyles[size];

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${finalSize} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;