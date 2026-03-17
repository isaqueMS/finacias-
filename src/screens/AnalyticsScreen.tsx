import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import Svg, { Circle, G, Path, Polygon, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import { theme } from '../theme';
import { Card } from '../components/Card';
import { useFinanceStore } from '../store/useFinanceStore';
import { FadeInView } from '../components/FadeInView';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Helper to calculate Radar Chart coordinates
const getRadarPoint = (index: number, total: number, value: number, radius: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const x = 50 + (radius * value * Math.cos(angle)) / 100;
    const y = 50 + (radius * value * Math.sin(angle)) / 100;
    return `${x},${y}`;
};

export default function AnalyticsScreen() {
    const { transactions, getTransactionsByCategory } = useFinanceStore();
    const [period, setPeriod] = useState('1M');

    const dynamicData = getTransactionsByCategory(period as any);
    const totalBalance = dynamicData.reduce((acc, curr) => acc + curr.amount, 0) || 1;

    // Radar points for up to 6 items
    const totalSteps = dynamicData.length || 6;
    const points = dynamicData.map((val, i) => getRadarPoint(i, totalSteps, (val.amount / totalBalance) * 200, 40)).join(' ');
    const bgPoints = [100, 80, 60, 40, 20].map(r =>
        Array.from({ length: totalSteps }).map((_, i) => getRadarPoint(i, totalSteps, r, 40)).join(' ')
    );

    // Area Chart logic
    const chartHeight = 150;
    const chartWidth = SCREEN_WIDTH - 80;

    const getSmoothPath = (data: number[], isArea: boolean = false) => {
        if (data.length < 2) return '';
        const step = chartWidth / (data.length - 1);
        const points = data.map((val, i) => ({
            x: i * step,
            y: chartHeight - (val / 100) * chartHeight
        }));

        let d = `M ${points[0].x},${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
            const curr = points[i];
            const next = points[i + 1];
            const cp1x = curr.x + (next.x - curr.x) / 3;
            const cp2x = curr.x + 2 * (next.x - curr.x) / 3;
            d += ` C ${cp1x},${curr.y} ${cp2x},${next.y} ${next.x},${next.y}`;
        }
        if (isArea) d += ` L ${chartWidth},${chartHeight} L 0,${chartHeight} Z`;
        return d;
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={styles.title}>Análise</Text>
                <Text style={styles.subtitle}>SISTEMA DE MONITORAMENTO DE FLUXO</Text>
            </View>

            <View style={styles.periodSelector}>
                {['1M', '6M', '1Y'].map((p) => (
                    <TouchableOpacity
                        key={p}
                        style={[styles.periodButton, period === p && styles.activePeriod]}
                        onPress={() => setPeriod(p)}
                    >
                        <Text style={[styles.periodText, period === p && styles.activePeriodText]}>{p}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Main Intensity Graph */}
            <FadeInView delay={100}>
                <Card style={styles.intensityCard}>
                    <Text style={styles.chartTitle}>INTENSIDADE DE OPERAÇÃO ({period})</Text>
                    <View style={styles.areaChartContainer}>
                        <View style={styles.yAxis}>
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <Text key={d} style={styles.yText}>{d}</Text>)}
                        </View>
                        <View style={styles.chartWrapper}>
                            <Svg height={chartHeight} width={chartWidth}>
                                <Defs>
                                    <LinearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                                        <Stop offset="0" stopColor={theme.colors.secondary} stopOpacity="0.4" />
                                        <Stop offset="1" stopColor={theme.colors.secondary} stopOpacity="0" />
                                    </LinearGradient>
                                </Defs>
                                <Path d={getSmoothPath([40, 60, 45, 90, 65, 85, 50], true)} fill="url(#grad1)" />
                                <Path d={getSmoothPath([40, 60, 45, 90, 65, 85, 50])} fill="none" stroke={theme.colors.secondary} strokeWidth="2" />
                                {[40, 60, 45, 90, 65, 85, 50].map((val, i) => (
                                    <G key={i}>
                                        <Circle cx={(i * chartWidth) / 6} cy={chartHeight - (val / 100) * chartHeight} r="6" fill={theme.colors.secondary} opacity="0.2" />
                                        <Circle cx={(i * chartWidth) / 6} cy={chartHeight - (val / 100) * chartHeight} r="3" fill={theme.colors.secondary} />
                                    </G>
                                ))}
                            </Svg>
                        </View>
                    </View>
                </Card>
            </FadeInView>

            {/* Dynamic Radar Chart */}
            <FadeInView delay={300}>
                <Card style={styles.chartCard}>
                    <Text style={styles.chartTitle}>MATRIZ DE CATEGORIAS (RADAR - MAX 6)</Text>
                    <View style={styles.radarContainer}>
                        <Svg height="200" width="200" viewBox="0 0 100 100">
                            {bgPoints.map((p, i) => <Polygon key={i} points={p} fill="none" stroke="rgba(0, 210, 255, 0.08)" strokeWidth="0.4" />)}
                            {dynamicData.length > 0 && (
                                <Polygon points={points} fill="rgba(0, 210, 255, 0.15)" stroke={theme.colors.primary} strokeWidth="0.8" />
                            )}
                            {Array.from({ length: totalSteps }).map((_, i) => {
                                const p = getRadarPoint(i, totalSteps, 100, 40);
                                return <Line key={i} x1="50" y1="50" x2={p.split(',')[0]} y2={p.split(',')[1]} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />;
                            })}
                        </Svg>
                        <View style={styles.radarLabels}>
                            {dynamicData.map((item, i) => {
                                const p = getRadarPoint(i, totalSteps, 110, 40);
                                return (
                                    <Text key={i} style={[styles.radarPos, { left: `${p.split(',')[0]}%`, top: `${p.split(',')[1]}%` } as any]}>
                                        {item.name.substring(0, 4)}
                                    </Text>
                                );
                            })}
                        </View>
                    </View>
                </Card>
            </FadeInView>

            {/* Dynamic Indicators */}
            <FadeInView delay={500}>
                <View style={styles.hudIndicators}>
                    {dynamicData.map((item, i) => {
                        const percentage = Math.round((item.amount / totalBalance) * 100) || 0;
                        return (
                            <View key={i} style={styles.hudItem}>
                                <View style={styles.hudCircle}>
                                    <Svg height="60" width="60" viewBox="0 0 40 40">
                                        <Circle cx="20" cy="20" r="16" stroke="rgba(255,255,255,0.05)" strokeWidth="3" fill="transparent" />
                                        <Circle
                                            cx="20" cy="20" r="16" stroke={item.color} strokeWidth="4" fill="transparent"
                                            strokeDasharray="100.48" strokeDashoffset={100.48 * (1 - percentage / 100)}
                                            rotation="-90" origin="20, 20" strokeLinecap="round"
                                        />
                                    </Svg>
                                    <Text style={styles.hudPercent}>{percentage}%</Text>
                                </View>
                                <View style={styles.hudInfo}>
                                    <Text style={styles.hudTitle}>0{i + 1}</Text>
                                    <Text style={styles.hudSub}>{item.name}</Text>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </FadeInView>

            {/* Dynamic Heatmap (Based on recent transaction density) */}
            <FadeInView delay={700}>
                <Card style={styles.heatmapCard}>
                    <Text style={styles.chartTitle}>MAPA DE CALOR MENSAL (INTENSIDADE)</Text>
                    <View style={styles.soundStack}>
                        {Array.from({ length: 40 }).map((_, i) => {
                            // Simplified logic: more bars for days with activity (mocked here based on transaction count)
                            const h = Math.abs(Math.sin((i + transactions.length) * 0.4) * 50) + 10;
                            const intense = h > 40;
                            return (
                                <View key={i} style={styles.barWrapper}>
                                    <View style={[styles.soundBar, { height: h, backgroundColor: intense ? theme.colors.secondary : theme.colors.primary, opacity: 0.2 + (h / 70) }]} />
                                </View>
                            );
                        })}
                    </View>
                </Card>
            </FadeInView>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        paddingBottom: 40,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 10,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
        letterSpacing: 2,
    },
    subtitle: {
        fontSize: 8,
        color: theme.colors.primary,
        letterSpacing: 3,
        marginTop: 4,
    },
    periodSelector: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginVertical: 15,
    },
    periodButton: {
        paddingHorizontal: 15,
        paddingVertical: 6,
        marginHorizontal: 5,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(0, 210, 255, 0.2)',
    },
    activePeriod: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    periodText: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        fontWeight: 'bold',
    },
    activePeriodText: {
        color: '#000',
    },
    intensityCard: {
        margin: 20,
        marginTop: 0,
    },
    chartTitle: {
        fontSize: 10,
        fontWeight: 'bold',
        color: theme.colors.textSecondary,
        marginBottom: 20,
        letterSpacing: 2,
    },
    areaChartContainer: {
        flexDirection: 'row',
    },
    yAxis: {
        justifyContent: 'space-between',
        paddingVertical: 10,
        height: 150,
    },
    yText: {
        color: 'rgba(255,255,255,0.3)',
        fontSize: 8,
        textAlign: 'right',
        marginRight: 10,
    },
    chartWrapper: {
        flex: 1,
    },
    chartCard: {
        margin: 20,
        marginTop: 0,
        alignItems: 'center',
    },
    radarContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 200,
    },
    radarLabels: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
    radarPos: {
        position: 'absolute',
        color: 'rgba(255,255,255,0.4)',
        fontSize: 7,
    },
    hudIndicators: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 20,
        justifyContent: 'space-between',
    },
    hudItem: {
        width: '48%',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    hudCircle: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    hudPercent: {
        position: 'absolute',
        color: theme.colors.text,
        fontSize: 10,
        fontWeight: 'bold',
    },
    hudInfo: {
        marginLeft: 10,
    },
    hudTitle: {
        color: theme.colors.text,
        fontSize: 16,
        fontWeight: 'bold',
    },
    hudSub: {
        color: theme.colors.textSecondary,
        fontSize: 7,
        letterSpacing: 1,
    },
    heatmapCard: {
        margin: 20,
        paddingHorizontal: 15,
    },
    soundStack: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 60,
        width: '100%',
    },
    barWrapper: {
        alignItems: 'center',
    },
    soundBar: {
        width: 3,
        borderRadius: 1.5,
    },
});
