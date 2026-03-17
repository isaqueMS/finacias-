import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '../services/firebase';
import { collection, doc, setDoc, getDoc, getDocs, writeBatch, query, where, deleteDoc, onSnapshot, Unsubscribe } from 'firebase/firestore';

export interface User {
    id: string;
    name: string;
    email?: string;
    avatar?: string;
}

export interface Account {
    id: string;
    name: string;
    type: 'checking' | 'savings' | 'credit';
    balance: number;
    color: string;
}

export interface Category {
    id: string;
    name: string;
    color: string;
    type: 'income' | 'expense';
    icon?: string;
}

export interface GroupMember {
    userId: string;
    role: 'admin' | 'member';
}

export interface Group {
    id: string;
    name: string;
    members: GroupMember[];
    color: string;
}

// Support Splitwise logic
export interface Split {
    userId: string;
    amount: number;
    percentage?: number;
}

export interface Transaction {
    id: string;
    accountId?: string; // The primary wallet where the transaction occurred
    categoryId: string;
    amount: number;
    type: 'income' | 'expense';
    date: string;
    description: string;
    userId: string; // Who created the transaction
    
    // Recurrence
    isRecurring?: boolean;
    recurrenceInterval?: 'monthly' | 'weekly' | 'yearly';
    
    // Status
    status?: 'paid' | 'pending';
    
    // Group Split logic
    groupId?: string; // If this belongs to a group/couple
    paidByUserId?: string; // Who actually paid it
    splits?: Split[]; // How it was split
}

interface FinanceState {
    currentUser: User | null;
    accounts: Account[];
    categories: Category[];
    transactions: Transaction[];
    groups: Group[];
    users: User[]; // Map of all users (for group members)
    isLoading: boolean;
    isCloudSyncEnabled: boolean;
    
    // Auth
    setUser: (user: User | null) => void;
    addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    updateTransaction: (id: string, updates: Partial<Transaction>) => void;
    addCategory: (category: Omit<Category, 'id'>) => void;
    deleteTransaction: (id: string) => void;
    addAccount: (account: Omit<Account, 'id'>) => void;
    addGroup: (group: Omit<Group, 'id'>) => void;
    
    // Sync Actions
    setCloudSync: (enabled: boolean) => void;
    uploadDataToCloud: () => Promise<void>;
    downloadDataFromCloud: () => Promise<void>;
    subscribeToData: () => Unsubscribe | void;
    
    // Selectors/Computed
    getTransactionsByCategory: (period: '1M' | '3M' | '6M' | '1Y' | 'ALL') => { name: string, amount: number, color: string }[];
    getTotalBalance: () => number;
    getGroupBalances: (groupId: string) => { userId: string, netBalance: number }[];
    resetStore: () => void;
}

// Initial/Pre-defined categories with neon colors
const INITIAL_CATEGORIES: Category[] = [
    { id: '1', name: 'MORADIA', color: '#FF007A', type: 'expense', icon: 'home' },
    { id: '2', name: 'ALIMENTAÇÃO', color: '#00D2FF', type: 'expense', icon: 'utensils' },
    { id: '3', name: 'TRANSPORTE', color: '#00FF94', type: 'expense', icon: 'car' },
    { id: '4', name: 'LAZER', color: '#BC00FF', type: 'expense', icon: 'smile' },
    { id: '5', name: 'SAÚDE', color: '#FFD700', type: 'expense', icon: 'heart' },
    { id: '6', name: 'OUTROS', color: '#FFAC4D', type: 'expense', icon: 'box' },
    { id: '7', name: 'SALÁRIO', color: '#00FF94', type: 'income', icon: 'briefcase' },
];

const DEFAULT_USER: User = { id: 'u1', name: 'GUSTAVO_OPERATOR' };
const MOCK_MEMBER: User = { id: 'u2', name: 'JULIA_SILVA' };

export const useFinanceStore = create<FinanceState>()(
    persist(
        (set, get) => ({
            currentUser: null as any,
            users: [],
            accounts: [],
            categories: INITIAL_CATEGORIES,
            groups: [],
            transactions: [],
            isLoading: false,
            isCloudSyncEnabled: false,

            setUser: (user: User | null) => set({ currentUser: user }),
            setLoading: (loading: boolean) => set({ isLoading: loading }),
            setCloudSync: (enabled: boolean) => set({ isCloudSyncEnabled: enabled }),

            uploadDataToCloud: async () => {
                const { currentUser, transactions, accounts, groups, isCloudSyncEnabled } = get();
                if (!currentUser || !isCloudSyncEnabled) return;

                try {
                    const batch = writeBatch(db);
                    
                    // Sync Transactions
                    transactions.forEach((t: Transaction) => {
                        const path = t.groupId ? ['groups', t.groupId, 'transactions', t.id] : ['users', currentUser.id, 'transactions', t.id];
                        // @ts-ignore
                        const tRef = doc(db, ...path);
                        batch.set(tRef, t);
                    });
                    
                    // Sync Accounts
                    accounts.forEach((a: Account) => {
                        const aRef = doc(db, 'users', currentUser.id, 'accounts', a.id);
                        batch.set(aRef, a);
                    });

                    await batch.commit();
                    console.log('Data successfully synced to Firestore');
                } catch (error) {
                    console.error('Error uploading to cloud:', error);
                }
            },

            downloadDataFromCloud: async () => {
                const { currentUser, isCloudSyncEnabled } = get();
                if (!currentUser || !isCloudSyncEnabled) return;

                try {
                    set({ isLoading: true });
                    
                    // Fetch Transactions
                    const tSnap = await getDocs(collection(db, 'users', currentUser.id, 'transactions'));
                    const cloudTransactions = tSnap.docs.map((doc: any) => doc.data() as Transaction);
                    
                    // Fetch Accounts
                    const aSnap = await getDocs(collection(db, 'users', currentUser.id, 'accounts'));
                    const cloudAccounts = aSnap.docs.map((doc: any) => doc.data() as Account);

                    set({ 
                        transactions: cloudTransactions.length > 0 ? cloudTransactions : get().transactions,
                        accounts: cloudAccounts.length > 0 ? cloudAccounts : get().accounts,
                        isLoading: false 
                    });
                } catch (error) {
                    console.error('Error downloading from cloud:', error);
                    set({ isLoading: false });
                }
            },

            subscribeToData: () => {
                const { currentUser, isCloudSyncEnabled } = get();
                if (!currentUser || !isCloudSyncEnabled) return;

                // 1. Listen for Accounts
                const accountsQuery = query(collection(db, 'users', currentUser.id, 'accounts'));
                const unsubAccounts = onSnapshot(accountsQuery, (snapshot: any) => {
                    const cloudAccounts = snapshot.docs.map((doc: any) => doc.data() as Account);
                    set({ accounts: cloudAccounts });
                });

                // 2. Listen for Personal Transactions
                const personalTQuery = query(collection(db, 'users', currentUser.id, 'transactions'));
                const unsubPersonalT = onSnapshot(personalTQuery, (snapshot: any) => {
                    const personalT = snapshot.docs.map((doc: any) => doc.data() as Transaction);
                    set((state) => {
                        const groupT = state.transactions.filter(t => !!t.groupId);
                        return { transactions: [...personalT, ...groupT] };
                    });
                });

                // 3. Listen for Groups where user is a member
                const groupsQuery = query(collection(db, 'groups'), where('memberIds', 'array-contains', currentUser.id));
                const unsubGroups = onSnapshot(groupsQuery, (snapshot: any) => {
                    const cloudGroups = snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() } as Group));
                    set({ groups: cloudGroups });

                    // For each group, subscribe to its transactions
                    cloudGroups.forEach((g: Group) => {
                        onSnapshot(collection(db, 'groups', g.id, 'transactions'), (tSnap) => {
                            const newGroupT = tSnap.docs.map(doc => doc.data() as Transaction);
                            set(state => {
                                const otherT = state.transactions.filter(t => t.groupId !== g.id);
                                return { transactions: [...otherT, ...newGroupT] };
                            });
                        });
                    });

                    // Fetch profiles for all members
                    const allMemberIds = new Set<string>();
                    cloudGroups.forEach((g: Group) => g.members.forEach((m: GroupMember) => allMemberIds.add(m.userId)));
                    
                    allMemberIds.forEach(async (uid) => {
                        const uDoc = await getDoc(doc(db, 'users', uid));
                        if (uDoc.exists()) {
                            const userData = { id: uDoc.id, ...uDoc.data() } as User;
                            set((state) => {
                                const exists = state.users.find(u => u.id === userData.id);
                                if (!exists) return { users: [...state.users, userData] };
                                return state;
                            });
                        }
                    });
                });

                return () => {
                    unsubAccounts();
                    unsubPersonalT();
                    unsubGroups();
                };
            },

            addTransaction: async (transaction: Omit<Transaction, 'id'>) => {
                const newId = Math.random().toString(36).substr(2, 9);
                const newTransaction = { ...transaction, id: newId };
                const { currentUser, isCloudSyncEnabled, accounts } = get();
                
                // Update local state first for optimistic UI
                let updatedAccounts = [...accounts];
                if (newTransaction.accountId) {
                    updatedAccounts = updatedAccounts.map(acc => {
                        if (acc.id === newTransaction.accountId) {
                            return {
                                ...acc,
                                balance: newTransaction.type === 'income' 
                                    ? acc.balance + newTransaction.amount 
                                    : acc.balance - newTransaction.amount
                            };
                        }
                        return acc;
                    });
                }
                
                set((state: FinanceState) => ({
                    transactions: [...state.transactions, newTransaction],
                    accounts: updatedAccounts
                }));

                // Sync to Cloud if enabled
                if (currentUser && isCloudSyncEnabled) {
                    try {
                        const batch = writeBatch(db);
                        const path = newTransaction.groupId ? ['groups', newTransaction.groupId, 'transactions', newId] : ['users', currentUser.id, 'transactions', newId];
                        // @ts-ignore
                        const tRef = doc(db, ...path);
                        batch.set(tRef, newTransaction);
                        
                        if (newTransaction.accountId) {
                            const affectedAccount = updatedAccounts.find(a => a.id === newTransaction.accountId);
                            if (affectedAccount) {
                                const aRef = doc(db, 'users', currentUser.id, 'accounts', affectedAccount.id);
                                batch.set(aRef, affectedAccount);
                            }
                        }
                        await batch.commit();
                    } catch (error) {
                        console.error('Error syncing addTransaction to cloud:', error);
                    }
                }
            },

            updateTransaction: async (id: string, updates: Partial<Transaction>) => {
                const { transactions, accounts, currentUser, isCloudSyncEnabled } = get();
                const oldTransaction = transactions.find(t => t.id === id);
                if (!oldTransaction) return;

                const updatedTransaction = { ...oldTransaction, ...updates };
                const updatedTransactions = transactions.map(t => t.id === id ? updatedTransaction : t);

                let updatedAccounts = [...accounts];
                if (updates.amount !== undefined || updates.type !== undefined || updates.accountId !== undefined) {
                    if (oldTransaction.accountId) {
                        updatedAccounts = updatedAccounts.map(acc => acc.id === oldTransaction.accountId ? {
                            ...acc,
                            balance: oldTransaction.type === 'income' ? acc.balance - oldTransaction.amount : acc.balance + oldTransaction.amount
                        } : acc);
                    }
                    if (updatedTransaction.accountId) {
                        updatedAccounts = updatedAccounts.map(acc => acc.id === updatedTransaction.accountId ? {
                            ...acc,
                            balance: updatedTransaction.type === 'income' ? acc.balance + updatedTransaction.amount : acc.balance - updatedTransaction.amount
                        } : acc);
                    }
                }

                set({
                    transactions: updatedTransactions,
                    accounts: updatedAccounts
                });

                if (currentUser && isCloudSyncEnabled) {
                    try {
                        const batch = writeBatch(db);
                        const tRef = doc(db, 'users', currentUser.id, 'transactions', id);
                        batch.set(tRef, updatedTransaction);
                        
                        // Sync affected accounts
                        if (oldTransaction.accountId) {
                            const acc1 = updatedAccounts.find(a => a.id === oldTransaction.accountId);
                            if (acc1) batch.set(doc(db, 'users', currentUser.id, 'accounts', acc1.id), acc1);
                        }
                        if (updatedTransaction.accountId && updatedTransaction.accountId !== oldTransaction.accountId) {
                            const acc2 = updatedAccounts.find(a => a.id === updatedTransaction.accountId);
                            if (acc2) batch.set(doc(db, 'users', currentUser.id, 'accounts', acc2.id), acc2);
                        }
                        
                        await batch.commit();
                    } catch (error) {
                        console.error('Error syncing updateTransaction to cloud:', error);
                    }
                }
            },

            addCategory: (category: Omit<Category, 'id'>) => set((state: FinanceState) => ({
                categories: [...state.categories, { ...category, id: Math.random().toString(36).substr(2, 9) }]
            })),

            deleteTransaction: async (id: string) => {
                const { transactions, accounts, currentUser, isCloudSyncEnabled } = get();
                const target = transactions.find(t => t.id === id);
                if (!target) return;

                // Revert balance if needed
                let updatedAccounts = [...accounts];
                if (target.accountId) {
                    updatedAccounts = updatedAccounts.map(acc => {
                        if (acc.id === target.accountId) {
                            return {
                                ...acc,
                                balance: target.type === 'income' 
                                    ? acc.balance - target.amount 
                                    : acc.balance + target.amount
                            };
                        }
                        return acc;
                    });
                }

                set({
                    transactions: transactions.filter(t => t.id !== id),
                    accounts: updatedAccounts
                });

                if (currentUser && isCloudSyncEnabled) {
                    try {
                        const batch = writeBatch(db);
                        batch.delete(doc(db, 'users', currentUser.id, 'transactions', id));
                        if (target.accountId) {
                            const affectedAccount = updatedAccounts.find(a => a.id === target.accountId);
                            if (affectedAccount) {
                                batch.set(doc(db, 'users', currentUser.id, 'accounts', affectedAccount.id), affectedAccount);
                            }
                        }
                        await batch.commit();
                    } catch (error) {
                        console.error('Error syncing deleteTransaction to cloud:', error);
                    }
                }
            },

            addAccount: async (account: Omit<Account, 'id'>) => {
                const newId = Math.random().toString(36).substr(2, 9);
                const newAccount = { ...account, id: newId };
                const { currentUser, isCloudSyncEnabled } = get();

                set((state: FinanceState) => ({
                    accounts: [...state.accounts, newAccount]
                }));

                if (currentUser && isCloudSyncEnabled) {
                    try {
                        await setDoc(doc(db, 'users', currentUser.id, 'accounts', newId), newAccount);
                    } catch (error) {
                        console.error('Error syncing addAccount to cloud:', error);
                    }
                }
            },

            addGroup: async (group: Omit<Group, 'id'>) => {
                const newId = Math.random().toString(36).substr(2, 9);
                const { currentUser, isCloudSyncEnabled } = get();
                if (!currentUser) return;

                const newGroup: Group = { 
                    ...group, 
                    id: newId,
                    members: [{ userId: currentUser.id, role: 'admin' }],
                    // Use a separate field for easy membership querying
                    // @ts-ignore - adding memberIds field
                    memberIds: [currentUser.id]
                };

                set((state: FinanceState) => ({
                    groups: [...state.groups, newGroup]
                }));

                if (isCloudSyncEnabled) {
                    try {
                        await setDoc(doc(db, 'groups', newId), newGroup);
                    } catch (error) {
                        console.error('Error syncing addGroup to cloud:', error);
                    }
                }
            },

            getTransactionsByCategory: (period) => {
                const { transactions, categories } = get();
                // Filter by period logic omitted for simplicity, matching all for now
                
                const aggregated: { [key: string]: number } = {};
                transactions.filter(t => t.type === 'expense').forEach(t => {
                    aggregated[t.categoryId] = (aggregated[t.categoryId] || 0) + t.amount;
                });

                return Object.keys(aggregated)
                    .map(cid => {
                        const cat = categories.find(c => c.id === cid);
                        return {
                            name: cat?.name || 'OUTROS',
                            amount: aggregated[cid],
                            color: cat?.color || '#FFFFFF'
                        };
                    })
                    .sort((a, b) => b.amount - a.amount)
                    .slice(0, 6);
            },
            
            getTotalBalance: () => {
                const { accounts } = get();
                return accounts.reduce((acc, curr) => acc + curr.balance, 0);
            },
            
            getGroupBalances: (groupId) => {
                const { transactions, groups } = get();
                const group = groups.find(g => g.id === groupId);
                if (!group) return [];
                
                // Calculate "Who owes who" logic
                // Positive balance = owed money (they paid more than their share)
                // Negative balance = owes money (they paid less than their share)
                
                const balances: Record<string, number> = {};
                group.members.forEach(m => balances[m.userId] = 0);
                
                const groupTransactions = transactions.filter(t => t.groupId === groupId && t.type === 'expense');
                
                groupTransactions.forEach(t => {
                    const totalAmount = t.amount;
                    const paidBy = t.paidByUserId || t.userId;
                    
                    // Add to payer's balance credit
                    if (balances[paidBy] !== undefined) {
                        balances[paidBy] += totalAmount;
                    }
                    
                    // Deduct from everyone based on splits
                    if (t.splits && t.splits.length > 0) {
                        t.splits.forEach(split => {
                            if (balances[split.userId] !== undefined) {
                                balances[split.userId] -= split.amount;
                            }
                        });
                    } else {
                        // Default to equal split
                        const numMembers = group.members.length;
                        const share = totalAmount / numMembers;
                        group.members.forEach(m => {
                            balances[m.userId] -= share;
                        });
                    }
                });
                
                return Object.entries(balances).map(([userId, netBalance]) => ({
                    userId,
                    netBalance
                }));
            },
            
            resetStore: () => set({ transactions: [], accounts: [{ id: 'a1', name: 'Conta Principal', type: 'checking', balance: 0, color: '#00D2FF' }]})
        }),
        {
            name: 'finance-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
