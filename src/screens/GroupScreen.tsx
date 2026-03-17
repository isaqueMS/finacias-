import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { theme } from '../theme';
import { Card } from '../components/Card';
import { UserPlus, Crown, Target, Users, Search, Link as LinkIcon, Mail, Phone, X } from 'lucide-react-native';
import { Button } from '../components/Button';
import { useFinanceStore } from '../store/useFinanceStore';
import * as Clipboard from 'expo-clipboard';
import { findUserByEmailOrPhone, generateInvitationLink, addUserToGroup } from '../services/invitationService';
import { Modal, TextInput, Alert, ActivityIndicator } from 'react-native';

export default function GroupScreen() {
    const { groups, getGroupBalances, users, currentUser, addGroup } = useFinanceStore();
    const group = groups[0]; 
    
    // Invitation State
    const [isModalVisible, setModalVisible] = React.useState(false);
    const [isCreateModalVisible, setCreateModalVisible] = React.useState(false);
    const [newGroupName, setNewGroupName] = React.useState('');
    const [searchEmail, setSearchEmail] = React.useState('');
    const [isSearching, setIsSearching] = React.useState(false);
    const [searchResult, setSearchResult] = React.useState<any>(null);

    const balances = group ? getGroupBalances(group.id) : [];

    const handleCreateGroup = async () => {
        if (!newGroupName) return;
        try {
            await addGroup({
                name: newGroupName,
                color: theme.colors.primary,
                members: [] // Store logic handles adding creator
            });
            setCreateModalVisible(false);
            setNewGroupName('');
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível criar o grupo.');
        }
    };

    const handleInviteByEmail = async () => {
        if (!searchEmail) return;
        setIsSearching(true);
        try {
            const user = await findUserByEmailOrPhone(searchEmail);
            setSearchResult(user);
            if (!user) {
                Alert.alert('Não encontrado', 'Nenhum usuário encontrado com este e-mail.');
            }
        } catch (error) {
            Alert.alert('Erro', 'Ocorreu um erro ao buscar o usuário.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleAddMember = async () => {
        if (!group || !searchResult) return;
        try {
            await addUserToGroup(group.id, searchResult.id);
            Alert.alert('Sucesso', `${searchResult.name} foi adicionado ao grupo.`);
            setModalVisible(false);
            setSearchResult(null);
            setSearchEmail('');
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível adicionar o membro.');
        }
    };

    const handleCopyLink = async () => {
        if (!group) return;
        const link = generateInvitationLink(group.id);
        await Clipboard.setStringAsync(link);
        Alert.alert('Link Copiado', 'Link de convite copiado para a área de transferência.');
    };

    const membersData = group?.members.map(m => {
        const user = users.find(u => u.id === m.userId);
        const balanceInfo = balances.find(b => b.userId === m.userId);
        return {
            id: m.userId,
            name: user?.id === currentUser?.id ? `${user?.name} (Você)` : user?.name || 'Unknown',
            role: m.role,
            netBalance: balanceInfo?.netBalance || 0,
            color: user?.id === currentUser?.id ? theme.colors.primary : theme.colors.secondary
        };
    }) || [];

    const totalMembers = group?.members.length || 0;
    const totalReceivables = balances.filter(b => b.netBalance > 0).reduce((acc, curr) => acc + curr.netBalance, 0);

    if (!group) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Grupos</Text>
                </View>
                <View style={[styles.flex, { justifyContent: 'center', alignItems: 'center', padding: 40 }]}>
                    <Users color={theme.colors.textSecondary} size={64} opacity={0.2} strokeWidth={1} />
                    <Text style={[styles.welcome, { marginTop: 20 }]}>Nenhum Grupo Ativo</Text>
                    <Text style={styles.instruction}>CRIE UM GRUPO PARA COMPARTILHAR SUAS FINANÇAS COM OUTRAS PESSOAS.</Text>
                    <Button 
                        title="CRIAR NOVO GRUPO" 
                        onPress={() => setCreateModalVisible(true)}
                        style={{ marginTop: 30 }}
                    />
                </View>

                {/* Create Group Modal */}
                <Modal visible={isCreateModalVisible} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>NOVO GRUPO</Text>
                                <TouchableOpacity onPress={() => setCreateModalVisible(false)}>
                                    <X color={theme.colors.textSecondary} size={24} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Nome do Grupo (ex: Casa, Viagem)"
                                    placeholderTextColor={theme.colors.textSecondary}
                                    value={newGroupName}
                                    onChangeText={setNewGroupName}
                                    autoFocus
                                />
                            </View>
                            <Button 
                                title="CONFIRMAR CRIAÇÃO" 
                                onPress={handleCreateGroup}
                                style={{ marginTop: 20 }}
                                fullWidth
                            />
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{group?.name || 'Membros'}</Text>
                <TouchableOpacity 
                    style={styles.iconButton}
                    onPress={() => setModalVisible(true)}
                >
                    <UserPlus color={theme.colors.primary} size={22} />
                </TouchableOpacity>
            </View>

            <View style={styles.summaryRow}>
                <Card style={styles.summaryCard}>
                    <Users color={theme.colors.primary} size={20} />
                    <Text style={styles.summaryValue}>{totalMembers < 10 ? `0${totalMembers}` : totalMembers}</Text>
                    <Text style={styles.summaryLabel}>Membros</Text>
                </Card>
                <Card style={styles.summaryCard}>
                    <Target color={theme.colors.secondary} size={20} />
                    <Text style={styles.summaryValue}>R$ {totalReceivables.toLocaleString()}</Text>
                    <Text style={styles.summaryLabel}>Total a Acertar</Text>
                </Card>
            </View>

            <FlatList
                data={membersData}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <Card style={styles.memberCard}>
                        <View style={styles.row}>
                            <View style={[styles.avatar, { borderColor: item.color }]} />
                            <View style={styles.flex}>
                                <View style={styles.nameRow}>
                                    <Text style={styles.name}>{item.name}</Text>
                                    {item.role === 'admin' && <Crown color="#FFD700" size={12} style={styles.adminIcon} />}
                                </View>
                                <Text style={styles.role}>{item.role.toUpperCase()}</Text>
                            </View>
                            <View style={styles.spendingContainer}>
                                <Text style={[styles.spending, { color: item.netBalance > 0 ? theme.colors.success : item.netBalance < 0 ? theme.colors.error : theme.colors.text }]}>
                                    {item.netBalance > 0 ? `+ R$ ${item.netBalance}` : item.netBalance < 0 ? `- R$ ${Math.abs(item.netBalance)}` : 'QUITADO'}
                                </Text>
                                <Text style={styles.role}>{item.netBalance > 0 ? 'A RECEBER' : item.netBalance < 0 ? 'A PAGAR' : 'ZERADO'}</Text>
                            </View>
                        </View>
                    </Card>
                )}
            />

            <View style={styles.footer}>
                <Button 
                    title="+ CONVIDAR POR LINK" 
                    variant="outline" 
                    fullWidth 
                    onPress={handleCopyLink}
                    style={{ marginBottom: 10 }}
                />
                <Button 
                    title="+ ADICIONAR POR E-MAIL" 
                    fullWidth 
                    onPress={() => setModalVisible(true)}
                />
            </View>

            {/* Invitation Modal */}
            <Modal
                visible={isModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>CONVIDAR MEMBRO</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X color={theme.colors.textSecondary} size={24} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.searchSection}>
                            <View style={styles.inputContainer}>
                                <Mail color={theme.colors.primary} size={20} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="E-mail do Google ou Telefone"
                                    placeholderTextColor={theme.colors.textSecondary}
                                    value={searchEmail}
                                    onChangeText={setSearchEmail}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                />
                                <TouchableOpacity onPress={handleInviteByEmail} disabled={isSearching}>
                                    {isSearching ? (
                                        <ActivityIndicator color={theme.colors.primary} size="small" />
                                    ) : (
                                        <Search color={theme.colors.primary} size={20} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>

                        {searchResult && (
                            <Card style={styles.resultCard}>
                                <View style={styles.row}>
                                    <View style={[styles.avatar, { borderColor: theme.colors.primary }]} />
                                    <View style={styles.flex}>
                                        <Text style={styles.name}>{searchResult.name}</Text>
                                        <Text style={styles.role}>{searchResult.email}</Text>
                                    </View>
                                    <Button 
                                        title="ADICIONAR" 
                                        onPress={handleAddMember}
                                        style={styles.addBtn}
                                    />
                                </View>
                            </Card>
                        )}

                        <TouchableOpacity 
                            style={styles.linkInviteOption}
                            onPress={handleCopyLink}
                        >
                            <LinkIcon color={theme.colors.secondary} size={20} />
                            <Text style={styles.linkInviteText}>Gerar Link de Convite</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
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
        paddingHorizontal: 20,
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
    iconButton: {
        backgroundColor: theme.colors.surface,
        padding: 10,
        borderRadius: 12,
    },
    summaryRow: {
        flexDirection: 'row',
        paddingHorizontal: theme.spacing.m,
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    summaryCard: {
        width: '48%',
        alignItems: 'center',
        paddingVertical: 15,
    },
    summaryValue: {
        color: theme.colors.text,
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 8,
    },
    summaryLabel: {
        color: theme.colors.textSecondary,
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    list: {
        paddingHorizontal: theme.spacing.m,
    },
    memberCard: {
        marginBottom: 10,
        padding: 15,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginRight: 15,
        borderWidth: 2,
        borderColor: theme.colors.primary,
    },
    flex: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    name: {
        fontSize: 15,
        color: theme.colors.text,
        fontWeight: 'bold',
    },
    adminIcon: {
        marginLeft: 6,
    },
    role: {
        fontSize: 9,
        color: theme.colors.textSecondary,
        letterSpacing: 1,
    },
    spendingContainer: {
        alignItems: 'flex-end',
    },
    spending: {
        fontSize: 14,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginBottom: 4,
    },
    indicator: {
        width: 30,
        height: 3,
        borderRadius: 2,
    },
    footer: {
        padding: theme.spacing.m,
        paddingBottom: 40,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.colors.surface,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: theme.spacing.xl,
        borderTopWidth: 1,
        borderColor: 'rgba(0, 210, 255, 0.2)',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    modalTitle: {
        color: theme.colors.text,
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    searchSection: {
        marginBottom: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 15,
        paddingHorizontal: 15,
        height: 60,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        color: theme.colors.text,
        fontSize: 16,
    },
    resultCard: {
        padding: 15,
        marginBottom: 20,
    },
    addBtn: {
        paddingHorizontal: 15,
        height: 36,
    },
    linkInviteOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        marginTop: 10,
    },
    linkInviteText: {
        color: theme.colors.secondary,
        marginLeft: 10,
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    }
});
