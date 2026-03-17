import React from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, Dimensions } from 'react-native';
import { theme } from '../theme';
import { Button } from '../components/Button';
import { useGoogleAuth } from '../services/authService';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LoginScreen({ navigation }: any) {
    const { request, promptAsync } = useGoogleAuth();
    return (
        <View style={styles.container}>
            {/* Background HUD Decor */}
            <View style={styles.hudContainer}>
                <Svg height="300" width={SCREEN_WIDTH} viewBox={`0 0 ${SCREEN_WIDTH} 300`}>
                    <Path
                        d={`M 0 50 L ${SCREEN_WIDTH * 0.3} 50 L ${SCREEN_WIDTH * 0.4} 80 L ${SCREEN_WIDTH * 0.6} 80 L ${SCREEN_WIDTH * 0.7} 50 L ${SCREEN_WIDTH} 50`}
                        fill="none"
                        stroke={theme.colors.primary}
                        strokeWidth="1"
                        opacity="0.3"
                    />
                    <Path
                        d={`M 20 200 L 80 200 L 100 220 L 300 220`}
                        fill="none"
                        stroke={theme.colors.secondary}
                        strokeWidth="1"
                        opacity="0.2"
                    />
                </Svg>
            </View>

            <View style={styles.content}>
                <View style={styles.logoContainer}>
                    <View style={styles.logoOuter}>
                        <View style={styles.logoInner}>
                            <Text style={styles.logoSymbol}>$</Text>
                        </View>
                    </View>
                    <Text style={styles.logoText}>NEON<Text style={styles.logoTextBold}>FINANCE</Text></Text>
                    <Text style={styles.tagline}>SISTEMA DE GESTÃO QUANTUM</Text>
                </View>

                <View style={styles.formContainer}>
                    <Text style={styles.welcome}>Acesso Autorizado?</Text>
                    <Text style={styles.instruction}>SINCRONIZE SUA IDENTIDADE GOOGLE</Text>

                    <Button
                        title="ENTRAR COM GOOGLE"
                        onPress={() => promptAsync()}
                        disabled={!request}
                        fullWidth
                        style={styles.loginBtn}
                    />

                    <TouchableOpacity style={styles.guestLink}>
                        <Text style={styles.guestText}>MODO VISITANTE (OFFLINE)</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerNote}>PROTOCOLO SEGURO AES-256 ATIVADO</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    hudContainer: {
        position: 'absolute',
        top: 50,
        width: '100%',
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        padding: theme.spacing.xl,
        paddingTop: 120,
    },
    logoContainer: {
        alignItems: 'center',
    },
    logoOuter: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        borderStyle: 'dashed',
    },
    logoInner: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(0, 210, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: theme.colors.primary,
    },
    logoSymbol: {
        color: theme.colors.primary,
        fontSize: 32,
        fontWeight: 'bold',
    },
    logoText: {
        color: theme.colors.text,
        fontSize: 28,
        letterSpacing: 4,
    },
    logoTextBold: {
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    tagline: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        letterSpacing: 2,
        marginTop: 8,
    },
    formContainer: {
        width: '100%',
    },
    welcome: {
        color: theme.colors.text,
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    instruction: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        textAlign: 'center',
        letterSpacing: 1,
        marginBottom: 40,
    },
    loginBtn: {
        height: 60,
    },
    guestLink: {
        marginTop: 20,
        alignItems: 'center',
    },
    guestText: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        letterSpacing: 1,
        textDecorationLine: 'underline',
    },
    footer: {
        alignItems: 'center',
        paddingBottom: 20,
    },
    footerNote: {
        color: 'rgba(0, 255, 148, 0.4)',
        fontSize: 9,
        letterSpacing: 1,
    }
});
