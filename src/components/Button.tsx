import React from 'react';
import { TouchableOpacity, Text, StyleSheet, TouchableOpacityProps, View } from 'react-native';
import { theme } from '../theme';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    fullWidth?: boolean;
}

export const Button = ({ title, variant = 'primary', fullWidth, style, ...props }: ButtonProps) => {
    const getButtonStyle = () => {
        switch (variant) {
            case 'secondary': return [styles.button, styles.secondary];
            case 'outline': return [styles.button, styles.outline];
            case 'ghost': return [styles.button, styles.ghost];
            default: return [styles.button, styles.primary];
        }
    };

    const getTextStyle = () => {
        switch (variant) {
            case 'outline': return [styles.text, { color: theme.colors.primary }];
            case 'ghost': return [styles.text, { color: theme.colors.textSecondary }];
            default: return styles.text;
        }
    };

    return (
        <TouchableOpacity
            style={[
                getButtonStyle(),
                fullWidth && { width: '100%' },
                style
            ]}
            activeOpacity={0.7}
            {...props}
        >
            <Text style={getTextStyle()}>{title}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingVertical: theme.spacing.m,
        paddingHorizontal: theme.spacing.xl,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primary: {
        backgroundColor: theme.colors.primary,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    secondary: {
        backgroundColor: theme.colors.secondary,
        shadowColor: theme.colors.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: theme.colors.primary,
    },
    ghost: {
        backgroundColor: 'transparent',
    },
    text: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000000', // Absolute black contrast for neon
    },
});
