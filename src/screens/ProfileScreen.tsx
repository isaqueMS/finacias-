import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { theme } from '../theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { User, Shield, CreditCard, LogOut, ChevronRight, Settings, Bell } from 'lucide-react-native';
import { FadeInView } from '../components/FadeInView';

export default function ProfileScreen() {
    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.avatarLarge}>
                    <View style={styles.statusDot} />
                </View>
                <Text style={styles.name}>Robert Ross</Text>
                <Text style={styles.email}>ID: 884-291-XX</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>SISTEMA</Text>

                <FadeInView delay={100}>
                    <TouchableOpacity style={styles.option}>
                        <Card style={styles.optionCard}>
                            <View style={styles.row}>
                                <View style={styles.iconContainer}>
                                    <User color={theme.colors.primary} size={20} />
                                </View>
                                <Text style={styles.optionText}>Dados do Usuário</Text>
                                <ChevronRight color={theme.colors.textSecondary} size={18} />
                            </View>
                        </Card>
                    </TouchableOpacity>
                </FadeInView>

                <FadeInView delay={200}>
                    <TouchableOpacity style={styles.option}>
                        <Card style={styles.optionCard}>
                            <View style={styles.row}>
                                <View style={[styles.iconContainer, { borderColor: theme.colors.secondary }]}>
                                    <Shield color={theme.colors.secondary} size={20} />
                                </View>
                                <Text style={styles.optionText}>Segurança da Conta</Text>
                                <ChevronRight color={theme.colors.textSecondary} size={18} />
                            </View>
                        </Card>
                    </TouchableOpacity>
                </FadeInView>

                <FadeInView delay={300}>
                    <TouchableOpacity style={styles.option}>
                        <Card style={styles.optionCard}>
                            <View style={styles.row}>
                                <View style={[styles.iconContainer, { borderColor: theme.colors.success }]}>
                                    <Settings color={theme.colors.success} size={20} />
                                </View>
                                <Text style={styles.optionText}>Configurações de Grupo</Text>
                                <ChevronRight color={theme.colors.textSecondary} size={18} />
                            </View>
                        </Card>
                    </TouchableOpacity>
                </FadeInView>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.logoutButton}>
                    <LogOut color={theme.colors.secondary} size={20} />
                    <Text style={styles.logoutText}>TERMINAR SESSÃO</Text>
                </TouchableOpacity>
                <Text style={styles.version}>v1.0.42-STABLE</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        alignItems: 'center',
        paddingTop: 80,
        paddingBottom: 40,
    },
    avatarLarge: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 2,
        borderColor: theme.colors.primary,
        marginBottom: 15,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    statusDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: theme.colors.success,
        borderWidth: 2,
        borderColor: theme.colors.background,
        marginRight: 5,
        marginBottom: 5,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
        letterSpacing: 1,
    },
    email: {
        fontSize: 10,
        color: theme.colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginTop: 4,
    },
    section: {
        padding: theme.spacing.m,
    },
    sectionTitle: {
        fontSize: 10,
        fontWeight: 'bold',
        color: theme.colors.textSecondary,
        marginBottom: 15,
        marginLeft: 5,
        letterSpacing: 2,
    },
    option: {
        marginBottom: 10,
    },
    optionCard: {
        paddingVertical: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.02)',
    },
    optionText: {
        flex: 1,
        fontSize: 15,
        color: theme.colors.text,
        marginLeft: 15,
        fontWeight: '500',
    },
    footer: {
        padding: 40,
        alignItems: 'center',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 0, 122, 0.1)',
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 0, 122, 0.2)',
    },
    logoutText: {
        color: theme.colors.secondary,
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 10,
        letterSpacing: 1,
    },
    version: {
        color: 'rgba(255,255,255,0.1)',
        fontSize: 9,
        marginTop: 20,
        letterSpacing: 2,
    }
});
