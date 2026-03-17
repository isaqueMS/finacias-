import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { theme } from '../theme';
import { Card } from '../components/Card';
import { Search, Filter, Plus, ArrowUpRight, ArrowDownLeft, FileX } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { FadeInView } from '../components/FadeInView';
import { useFinanceStore } from '../store/useFinanceStore';

export default function TransactionsScreen() {
    const navigation = useNavigation();
    const { transactions, categories } = useFinanceStore();
    const sortedTransactions = [...transactions].reverse();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Financeiro</Text>
                <View style={styles.headerIcons}>
                    <TouchableOpacity style={styles.iconButton}>
                        <Search color={theme.colors.textSecondary} size={22} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <Filter color={theme.colors.textSecondary} size={22} />
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={sortedTransactions}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={() => (
                    <View style={styles.emptyContainer}>
                        <FileX color="rgba(255,255,255,0.2)" size={48} />
                        <Text style={styles.emptyTitle}>NENHUMA TRANSAÇÃO</Text>
                        <Text style={styles.emptySub}>Suas entradas e saídas aparecerão aqui.</Text>
                    </View>
                )}
                renderItem={({ item, index }) => {
                    const category = categories.find(c => c.id === item.categoryId);
                    return (
                        <FadeInView delay={Math.min(index * 50, 500)}>
                            <TouchableOpacity activeOpacity={0.7} onPress={() => (navigation as any).navigate('AddTransaction', { transactionId: item.id })}>
                                <Card style={styles.card}>
                                    <View style={styles.row}>
                                        <View style={[
                                            styles.iconContainer,
                                            { backgroundColor: item.type === 'income' ? 'rgba(0, 255, 148, 0.1)' : 'rgba(255, 0, 122, 0.1)' }
                                        ]}>
                                            {item.type === 'income' ?
                                                <ArrowDownLeft color={theme.colors.success} size={20} /> :
                                                <ArrowUpRight color={theme.colors.secondary} size={20} />
                                            }
                                        </View>
                                        <View style={styles.flex}>
                                            <Text style={styles.desc}>{item.description}</Text>
                                            <Text style={styles.sub}>{category?.name || 'OUTROS'} • {new Date(item.date).toLocaleDateString()}</Text>
                                        </View>
                                        <Text style={[
                                            styles.amount,
                                            { color: item.type === 'income' ? theme.colors.success : theme.colors.secondary }
                                        ]}>
                                            {item.type === 'income' ? '+' : '-'} R$ {Math.abs(item.amount).toFixed(2)}
                                        </Text>
                                    </View>
                                </Card>
                            </TouchableOpacity>
                        </FadeInView>
                    );
                }}
            />

            <TouchableOpacity
                style={styles.fab}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('AddTransaction' as never)}
            >
                <Plus color="#000000" size={30} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        paddingHorizontal: theme.spacing.m,
        paddingTop: 60,
        paddingBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    headerIcons: {
        flexDirection: 'row',
    },
    iconButton: {
        marginLeft: 15,
        backgroundColor: theme.colors.surface,
        padding: 10,
        borderRadius: 12,
    },
    list: {
        padding: theme.spacing.m,
        paddingBottom: 120,
    },
    card: {
        marginBottom: 12,
        padding: 15,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    flex: {
        flex: 1,
    },
    desc: {
        fontSize: 15,
        color: theme.colors.text,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    sub: {
        fontSize: 11,
        color: theme.colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    amount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 62,
        height: 62,
        borderRadius: 31,
        backgroundColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyTitle: {
        color: theme.colors.textSecondary,
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 16,
        letterSpacing: 1,
    },
    emptySub: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 12,
        marginTop: 8,
    }
});
