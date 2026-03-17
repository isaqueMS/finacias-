import * as Linking from 'expo-linking';
import { db } from './firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  arrayUnion,
  getDoc
} from 'firebase/firestore';
import { Group, GroupMember } from '../store/useFinanceStore';

export const generateInvitationLink = (groupId: string) => {
  const url = Linking.createURL('invite', {
    queryParams: { groupId },
  });
  return url;
};

export const findUserByEmailOrPhone = async (identifier: string) => {
  const isEmail = identifier.includes('@');
  const field = isEmail ? 'email' : 'phone';
  
  const q = query(collection(db, 'users'), where(field, '==', isEmail ? identifier.toLowerCase() : identifier));
  const querySnapshot = await getDocs(q);
  
  if (querySnapshot.empty) {
    return null;
  }
  
  const userDoc = querySnapshot.docs[0];
  return { id: userDoc.id, ...userDoc.data() };
};

export const addUserToGroup = async (groupId: string, userId: string, role: 'member' | 'admin' = 'member') => {
  const groupRef = doc(db, 'groups', groupId);
  const newMember: GroupMember = { userId, role };
  
  await updateDoc(groupRef, {
    members: arrayUnion(newMember),
    memberIds: arrayUnion(userId) // Added for easier 'array-contains' querying
  });
  
  return newMember;
};

export const handleInvitationLink = async (url: string) => {
  const { path, queryParams } = Linking.parse(url);
  if (path === 'invite' && queryParams?.groupId) {
    return queryParams.groupId as string;
  }
  return null;
};
