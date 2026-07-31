import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore'
import { db } from '../firebase/config.js'

const notificationsRef = collection(db, 'notifications')

export async function getNotifications(max = 20) {
  const q = query(notificationsRef, orderBy('createdAt', 'desc'), limit(max))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function createNotification(notification) {
  return addDoc(notificationsRef, {
    ...notification,
    read: false,
    createdAt: new Date().toISOString(),
  })
}

export async function markAsRead(id) {
  const ref = doc(db, 'notifications', id)
  return updateDoc(ref, { read: true })
}
