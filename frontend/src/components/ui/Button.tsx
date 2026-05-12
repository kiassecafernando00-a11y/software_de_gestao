import { ButtonHTMLAttributes, forwardRef } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
        // Map variant/size to className
        const variantClass = styles[variant];
        const sizeClass = styles[size];

        return (
            <button
                ref={ref}
                className={`${styles.button} ${variantClass} ${sizeClass} ${className || ''}`}
                {...props}
            />
        );
    }
);
Button.displayName = 'Button';
