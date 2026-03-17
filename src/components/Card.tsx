import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { theme } from '../theme';

interface CardProps extends ViewProps {
    children: React.ReactNode;
    variant?: 'glass' | 'outline';
}

export const Card = ({ children, style, variant = 'glass', ...props }: CardProps) => {
    return (
        <View
            style={[
                styles.card,
                variant === 'outline' ? styles.outline : styles.glass,
                style
            ]}
            {...props}
        >
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        overflow: 'hidden',
    },
    glass: {
        backgroundColor: 'rgba(10, 10, 10, 0.7)', // Semi-transparent for glass effect
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)', // Subtle white border
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
});
