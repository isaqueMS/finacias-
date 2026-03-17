import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { theme } from '../theme';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ChevronLeft, Camera, Calendar, DollarSign, Tag, Palette, Wallet, Users as UsersIcon, CheckCircle2, Trash2 } from 'lucide-react-native';
import { useFinanceStore } from '../store/useFinanceStore';

const COLORS = ['#FF007A', '#00D2FF', '#00FF94', '#BC00FF', '#FFD700', '#FFAC4D', '#FFFFFF', '#6FEBAA'];

export default function AddTransactionScreen({ navigation }: any) {
    const { categories, addTransaction, updateTransaction, deleteTransaction, transactions, accounts, groups, currentUser } = useFinanceStore();
    const editingId = (navigation.getState() as any).routes.find((r: any) => r.name === 'AddTransaction')?.params?.transactionId;
    const existingTransaction = editingId ? transactions.find(t => t.id === editingId) : null;

    const [type, setType] = useState<'income' | 'expense'>(existingTransaction?.type || 'expense');
    const [amount, setAmount] = useState(existingTransaction ? Math.abs(existingTransaction.amount).toString() : '');
    const [description, setDescription] = useState(existingTransaction?.description || '');
    const [categoryId, setCategoryId] = useState(existingTransaction?.categoryId || categories[0]?.id || '');
    const [accountId, setAccountId] = useState(existingTransaction?.accountId || accounts[0]?.id || '');
    const [groupId, setGroupId] = useState<string | undefined>(existingTransaction?.groupId);
    const [status, setStatus] = useState<'paid' | 'pending'>(existingTransaction?.status || 'paid');
    const [date, setDate] = useState(existingTransaction ? new Date(existingTransaction.date) : new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedColor, setSelectedColor] = useState(COLORS[0]);

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) setDate(selectedDate);
    };

    const handleSave = () => {
        if (!amount || !description) {
            Alert.alert('Erro', 'Por favor preencha todos os campos obrigatórios.');
            return;
        }

        if (existingTransaction) {
            updateTransaction(existingTransaction.id, {
                type,
                amount: parseFloat(amount.replace(',', '.')),
                description,
                categoryId,
                accountId,
                groupId,
                status,
                date: date.toISOString(),
            });
        } else {
            addTransaction({
                type,
                amount: parseFloat(amount.replace(',', '.')),
                description,
                categoryId,
                accountId,
                groupId,
                status,
                date: date.toISOString(),
                userId: currentUser.id
            });
        }

        navigation.goBack();
    };

    const handleDelete = () => {
        Alert.alert(
            'Excluir Transação',
            'Tem certeza que deseja excluir esta transação?',
            [
                { text: 'Cancelar', style: 'cancel' },
                { 
                    text: 'Excluir', 
                    style: 'destructive',
                    onPress: () => {
                        if (existingTransaction) {
                            deleteTransaction(existingTransaction.id);
                            navigation.goBack();
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <ChevronLeft color={theme.colors.text} size={24} />
                </TouchableOpacity>
                <Text style={styles.title}>{existingTransaction ? 'EDITAR OPERAÇÃO' : 'NOVA OPERAÇÃO'}</Text>
                {existingTransaction ? (
                    <TouchableOpacity onPress={handleDelete}>
                        <Trash2 color={theme.colors.secondary} size={22} />
                    </TouchableOpacity>
                ) : (
                    <View style={{ width: 24 }} />
                )}
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.typeSelector}>
                    <TouchableOpacity
                        style={[styles.typeBtn, type === 'expense' && styles.typeBtnActiveExpense]}
                        onPress={() => setType('expense')}
                    >
                        <Text style={[styles.typeText, type === 'expense' && styles.activeTypeText]}>DESPESA</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.typeBtn, type === 'income' && styles.typeBtnActiveIncome]}
                        onPress={() => setType('income')}
                    >
                        <Text style={[styles.typeText, type === 'income' && styles.activeTypeText]}>RECEITA</Text>
                    </TouchableOpacity>
                </View>

                <Card style={styles.formCard}>
                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <DollarSign size={14} color={theme.colors.primary} />
                            <Text style={styles.label}>VALOR</Text>
                        </View>
                        <TextInput
                            style={styles.amountInput}
                            placeholder="0,00"
                            placeholderTextColor="rgba(255,255,255,0.2)"
                            keyboardType="numeric"
                            value={amount}
                            onChangeText={setAmount}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Tag size={14} color={theme.colors.primary} />
                            <Text style={styles.label}>DESCRIÇÃO</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: Aluguel, Mercado..."
                            placeholderTextColor="rgba(255,255,255,0.2)"
                            value={description}
                            onChangeText={setDescription}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Calendar size={14} color={theme.colors.primary} />
                            <Text style={styles.label}>DATA DA OPERAÇÃO</Text>
                        </View>
                        <TouchableOpacity style={styles.datePickerBtn} onPress={() => setShowDatePicker(true)}>
                            <Text style={styles.datePickerText}>{date.toLocaleDateString('pt-BR')}</Text>
                        </TouchableOpacity>
                        {showDatePicker && (
                            <DateTimePicker
                                value={date}
                                mode="date"
                                display="default"
                                onChange={handleDateChange}
                            />
                        )}
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Palette size={14} color={theme.colors.primary} />
                            <Text style={styles.label}>CATEGORIA</Text>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                            {categories.filter(c => c.type === type).map(cat => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[styles.catItem, categoryId === cat.id && { borderColor: cat.color, backgroundColor: `${cat.color}20` }]}
                                    onPress={() => setCategoryId(cat.id)}
                                >
                                    <View style={[styles.dot, { backgroundColor: cat.color }]} />
                                    <Text style={[styles.catText, categoryId === cat.id && { color: cat.color }]}>{cat.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Wallet size={14} color={theme.colors.primary} />
                            <Text style={styles.label}>CONTA</Text>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                            {accounts.map(acc => (
                                <TouchableOpacity
                                    key={acc.id}
                                    style={[styles.catItem, accountId === acc.id && { borderColor: acc.color, backgroundColor: `${acc.color}20` }]}
                                    onPress={() => setAccountId(acc.id)}
                                >
                                    <View style={[styles.dot, { backgroundColor: acc.color }]} />
                                    <Text style={[styles.catText, accountId === acc.id && { color: acc.color }]}>{acc.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <CheckCircle2 size={14} color={theme.colors.primary} />
                            <Text style={styles.label}>STATUS</Text>
                        </View>
                        <View style={{ flexDirection: 'row' }}>
                            <TouchableOpacity
                                style={[styles.statusBtn, status === 'paid' && { borderColor: theme.colors.success, backgroundColor: `${theme.colors.success}20` }]}
                                onPress={() => setStatus('paid')}
                            >
                                <Text style={[styles.statusText, status === 'paid' && { color: theme.colors.success }]}>PAGO</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.statusBtn, status === 'pending' && { borderColor: theme.colors.warning, backgroundColor: `${theme.colors.warning}20` }]}
                                onPress={() => setStatus('pending')}
                            >
                                <Text style={[styles.statusText, status === 'pending' && { color: theme.colors.warning }]}>PENDENTE</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {type === 'expense' && groups.length > 0 && (
                        <View style={styles.inputGroup}>
                            <View style={styles.labelContainer}>
                                <UsersIcon size={14} color={theme.colors.primary} />
                                <Text style={styles.label}>DIVIDIR COM GRUPO?</Text>
                            </View>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                                <TouchableOpacity
                                    style={[styles.catItem, !groupId && { borderColor: '#FFFFFF', backgroundColor: 'rgba(255,255,255,0.1)' }]}
                                    onPress={() => setGroupId(undefined)}
                                >
                                    <View style={[styles.dot, { backgroundColor: '#FFFFFF' }]} />
                                    <Text style={[styles.catText, !groupId && { color: '#FFFFFF' }]}>Nenhum</Text>
                                </TouchableOpacity>
                                {groups.map(grp => (
                                    <TouchableOpacity
                                        key={grp.id}
                                        style={[styles.catItem, groupId === grp.id && { borderColor: grp.color, backgroundColor: `${grp.color}20` }]}
                                        onPress={() => setGroupId(grp.id)}
                                    >
                                        <View style={[styles.dot, { backgroundColor: grp.color }]} />
                                        <Text style={[styles.catText, groupId === grp.id && { color: grp.color }]}>{grp.name} (50/50)</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}


                    <TouchableOpacity style={styles.receiptBtn}>
                        <Camera size={20} color={theme.colors.primary} />
                        <Text style={styles.receiptText}>ANEXAR COMPROVANTE (OPCIONAL)</Text>
                    </TouchableOpacity>
                </Card>

                <Button
                    title={existingTransaction ? "ATUALIZAR DADOS" : "AUTORIZAR TRANSAÇÃO"}
                    onPress={handleSave}
                    fullWidth
                    style={styles.saveBtn}
                />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 20,
    },
    title: {
        color: theme.colors.text,
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    content: {
        padding: 20,
    },
    typeSelector: {
        flexDirection: 'row',
        marginBottom: 30,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        padding: 4,
    },
    typeBtn: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 8,
    },
    typeBtnActiveExpense: {
        backgroundColor: theme.colors.secondary,
    },
    typeBtnActiveIncome: {
        backgroundColor: theme.colors.primary,
    },
    typeText: {
        color: theme.colors.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    activeTypeText: {
        color: '#000',
    },
    formCard: {
        padding: 20,
        marginBottom: 30,
    },
    inputGroup: {
        marginBottom: 25,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    label: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginLeft: 6,
    },
    amountInput: {
        fontSize: 32,
        fontWeight: 'bold',
        color: theme.colors.text,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        paddingBottom: 8,
    },
    input: {
        fontSize: 16,
        color: theme.colors.text,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        paddingBottom: 8,
    },
    datePickerBtn: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        paddingBottom: 8,
    },
    datePickerText: {
        fontSize: 16,
        color: theme.colors.text,
    },
    catScroll: {
        flexDirection: 'row',
    },
    catItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        marginRight: 10,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    catText: {
        color: theme.colors.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
    },
    receiptBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: theme.colors.primary,
        borderRadius: 12,
        marginTop: 10,
        backgroundColor: 'rgba(0, 210, 255, 0.05)',
    },
    receiptText: {
        color: theme.colors.primary,
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 10,
        letterSpacing: 1,
    },
    saveBtn: {
        height: 60,
    },
    statusBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
        marginRight: 10,
    },
    statusText: {
        color: theme.colors.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
    }
});
