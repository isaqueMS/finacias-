import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { theme } from '../theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import Svg, { Circle, Rect, Path, G, Line } from 'react-native-svg';
import { LayoutDashboard, ReceiptText, Users, PlusCircle, TrendingUp, AlertCircle } from 'lucide-react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { FadeInView } from '../components/FadeInView';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DashboardScreen({ navigation }: any) {
    const { transactions, getTransactionsByCategory, accounts, getTotalBalance } = useFinanceStore();
    const dynamicData = getTransactionsByCategory('1M');

    const totalBalance = getTotalBalance();
    const totalExpense = dynamicData.reduce((acc, curr) => acc + curr.amount, 0) || 1;

    // Donut Chart logic
    const radius = 70;
    const strokeWidth = 15;
    const center = 100;
    const circumference = 2 * Math.PI * radius;

    let currentOffset = 0;

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcome}>SISTEMA ATIVO</Text>
                    <Text style={styles.userName}>GUSTAVO_OPERATOR</Text>
                </View>
                <TouchableOpacity style={styles.statusBadge}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Sync: ON</Text>
                </TouchableOpacity>
            </View>

            {/* Accounts List */}
            <FadeInView delay={50}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accountsScroll}>
                    {accounts.map(acc => (
                        <Card key={acc.id} style={[styles.accountCard, { borderLeftColor: acc.color, borderLeftWidth: 4 }]}>
                            <Text style={styles.accountName}>{acc.name}</Text>
                            <Text style={styles.accountBalance}>R$ {acc.balance.toLocaleString()}</Text>
                        </Card>
                    ))}
                    <TouchableOpacity style={styles.addAccountBtn} onPress={() => {/* TODO: Navigate to Accounts */}}>
                        <PlusCircle color={theme.colors.textSecondary} size={24} />
                    </TouchableOpacity>
                </ScrollView>
            </FadeInView>

            {/* Main Balance Card with Donut Chart */}
            <FadeInView delay={100}>
                <Card variant="glass" style={styles.mainCard}>
                    <View style={styles.donutContainer}>
                        <Svg height="200" width="200" viewBox="0 0 200 200">
                            {/* Background Ring */}
                            <Circle cx={center} cy={center} r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} fill="none" />

                            {/* Dynamic Segments */}
                            {dynamicData.map((item, index) => {
                                const percentage = (item.amount / totalExpense) * 100;
                                const strokeDashoffset = circumference - (circumference * percentage) / 100;
                                const rotation = (currentOffset / 100) * 360;
                                currentOffset += percentage;

                                return (
                                    <Circle
                                        key={index}
                                        cx={center} cy={center} r={radius}
                                        stroke={item.color}
                                        strokeWidth={strokeWidth}
                                        fill="none"
                                        strokeDasharray={`${circumference} ${circumference}`}
                                        strokeDashoffset={strokeDashoffset}
                                        strokeLinecap="round"
                                        transform={`rotate(${-90 + rotation}, ${center}, ${center})`}
                                    />
                                );
                            })}
                        </Svg>

                        <View style={styles.balanceOverlay}>
                            <Text style={styles.overlayLabel}>SAO TOTAL</Text>
                            <Text style={styles.overlayValue}>R$ {totalBalance.toLocaleString()}</Text>
                        </View>
                    </View>

                    <View style={styles.statsGrid}>
                        {dynamicData.slice(0, 3).map((item, i) => (
                            <View key={i} style={styles.statItem}>
                                <View style={[styles.statDot, { backgroundColor: item.color }]} />
                                <Text style={styles.statLabel}>{item.name}</Text>
                                <Text style={styles.statVal}>R$ {item.amount}</Text>
                            </View>
                        ))}
                    </View>
                </Card>
            </FadeInView>

            {/* Technicial Data Table (HUD Style) */}
            <FadeInView delay={300}>
                <Card style={styles.tableCard}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                        <Text style={styles.cardTitle}>FLUXO DE OPERAÇÕES RECENTES</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
                            <Text style={{ color: theme.colors.primary, fontSize: 10, fontWeight: 'bold' }}>VER TUDO</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.tableHeader}>
                        <Text style={styles.th}>DESCRIÇÃO</Text>
                        <Text style={styles.th}>TIPO</Text>
                        <Text style={styles.th}>VALOR</Text>
                    </View>
                    {transactions.slice(-5).reverse().map((item, i) => (
                        <View key={i} style={styles.tableRow}>
                            <Text style={styles.tdDesc}>{item.description}</Text>
                            <Text style={[styles.tdType, { color: item.type === 'income' ? theme.colors.primary : theme.colors.secondary }]}>
                                {item.type.toUpperCase()}
                            </Text>
                            <Text style={styles.tdValue}>R$ {item.amount}</Text>
                        </View>
                    ))}
                    {transactions.length === 0 && (
                        <Text style={styles.emptyText}>NENHUMA TRANSAÇÃO DETECTADA</Text>
                    )}
                </Card>
            </FadeInView>

            {/* Member Spending (Bar Chart) */}
            <FadeInView delay={500}>
                <Card style={styles.barChartCard}>
                    <Text style={styles.cardTitle}>DISTRIBUIÇÃO POR CATEGORIA (%)</Text>
                    <View style={styles.barChartBody}>
                        {dynamicData.map((item, i) => {
                            const height = (item.amount / totalExpense) * 100;
                            return (
                                <View key={i} style={styles.barItem}>
                                    <View style={styles.barBg}>
                                        <View style={[styles.barFill, { height: `${height}%`, backgroundColor: item.color }]} />
                                    </View>
                                    <Text style={styles.barLabel}>{item.name.substring(0, 4)}</Text>
                                </View>
                            );
                        })}
                    </View>
                </Card>
            </FadeInView>

            {/* Action Button */}
            <Button
                title="INICIAR NOVA OPERAÇÃO"
                onPress={() => navigation.navigate('AddTransaction')}
                style={styles.actionBtn}
                fullWidth
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        padding: theme.spacing.m,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 40,
        marginBottom: 20,
    },
    welcome: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        letterSpacing: 2,
    },
    userName: {
        color: theme.colors.text,
        fontSize: 20,
        fontWeight: 'bold',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 255, 148, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(0, 255, 148, 0.3)',
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: theme.colors.primary,
        marginRight: 6,
    },
    statusText: {
        color: theme.colors.primary,
        fontSize: 10,
        fontWeight: 'bold',
    },
    mainCard: {
        padding: 20,
        marginBottom: 20,
    },
    accountsScroll: {
        marginBottom: 20,
    },
    accountCard: {
        width: 140,
        marginRight: 10,
        padding: 12,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    accountName: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        marginBottom: 4,
    },
    accountBalance: {
        color: theme.colors.text,
        fontSize: 14,
        fontWeight: 'bold',
    },
    addAccountBtn: {
        width: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        borderStyle: 'dashed',
        borderRadius: 12,
    },
    donutContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 200,
    },
    balanceOverlay: {
        position: 'absolute',
        alignItems: 'center',
    },
    overlayLabel: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        letterSpacing: 1,
    },
    overlayValue: {
        color: theme.colors.text,
        fontSize: 24,
        fontWeight: 'bold',
    },
    balanceLabel: {
        color: 'transparent', // Hidden, handled by overlay
    },
    balanceValue: {
        color: 'transparent', // Hidden, handled by overlay
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
        paddingTop: 15,
    },
    statItem: {
        alignItems: 'center',
    },
    statDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginBottom: 4,
    },
    statLabel: {
        color: theme.colors.textSecondary,
        fontSize: 8,
        marginBottom: 2,
    },
    statVal: {
        color: theme.colors.text,
        fontSize: 10,
        fontWeight: 'bold',
    },
    tableCard: {
        padding: 15,
        marginBottom: 20,
    },
    cardTitle: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        marginBottom: 15,
    },
    tableHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
        paddingBottom: 8,
        marginBottom: 10,
    },
    th: {
        color: 'rgba(255,255,255,0.3)',
        fontSize: 8,
        flex: 1,
    },
    tableRow: {
        flexDirection: 'row',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.02)',
    },
    tdDesc: {
        color: theme.colors.text,
        fontSize: 11,
        flex: 1,
    },
    tdType: {
        fontSize: 9,
        fontWeight: 'bold',
        flex: 1,
    },
    tdValue: {
        color: theme.colors.text,
        fontSize: 11,
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'right',
    },
    emptyText: {
        color: 'rgba(255,255,255,0.2)',
        fontSize: 10,
        textAlign: 'center',
        paddingVertical: 20,
    },
    barChartCard: {
        padding: 15,
        marginBottom: 20,
    },
    barChartBody: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        height: 120,
        alignItems: 'flex-end',
        paddingTop: 10,
    },
    barItem: {
        alignItems: 'center',
        width: 35,
    },
    barBg: {
        width: 8,
        height: 80,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 4,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    barFill: {
        width: '100%',
        borderRadius: 4,
    },
    barLabel: {
        color: 'rgba(255,255,255,0.3)',
        fontSize: 8,
        marginTop: 8,
    },
    actionBtn: {
        marginBottom: 40,
    }
});
