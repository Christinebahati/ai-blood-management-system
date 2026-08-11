import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'

import { db } from '../firebase/config.js'

const notificationsRef = collection(db, 'notifications')

/**
 * Safely converts Firestore Timestamps or raw dates into formatted time strings.
 */
function formatTimestamp(timestamp) {
  if (!timestamp) return 'Just now'
  if (typeof timestamp.toDate === 'function') {
    return timestamp.toDate().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  return String(timestamp)
}

/**
 * Maps a Firestore document snapshot into a standardized Notification object.
 */
function mapNotificationDoc(docSnap) {
  const data = docSnap.data()
  return {
    id: docSnap.id,
    ...data,
    read: data.read ?? false,
    time: formatTimestamp(data.createdAt),
  }
}

/* ==========================================
   1. FETCH NOTIFICATIONS (ONE-TIME LOAD)
========================================== */
export async function getNotifications(max = 20) {
  try {
    const q = query(
      notificationsRef,
      orderBy('createdAt', 'desc'),
      limit(max)
    )

    const snapshot = await getDocs(q)
    return snapshot.docs.map(mapNotificationDoc)
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return []
  }
}

/* ==========================================
   2. REAL-TIME NOTIFICATIONS STREAM
========================================== */
export function subscribeToNotifications(callback, max = 20) {
  const q = query(
    notificationsRef,
    orderBy('createdAt', 'desc'),
    limit(max)
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const notifications = snapshot.docs.map(mapNotificationDoc)
      callback(notifications)
    },
    (error) => {
      console.error('Error in real-time notification stream:', error)
    }
  )
}

/* ==========================================
   3. GENERIC CREATE FUNCTION
========================================== */
export async function createNotification(data) {
  try {
    return await addDoc(notificationsRef, {
      title: data.title || 'Notification',
      message: data.message || '',
      category: data.category || 'SYSTEM ANNOUNCEMENT',
      type: data.type || 'info',
      read: false,
      createdAt: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}

/* ==========================================
   4. CATEGORY-SPECIFIC HELPERS
========================================== */

// 1. Emergency Blood Shortage Alert
export async function createBloodShortageAlert(bloodType, unitsLeft) {
  return createNotification({
    title: `🚨 Emergency Blood Shortage: ${bloodType}`,
    message: `${bloodType} blood is critically low. Only ${unitsLeft} unit(s) remaining in stock.`,
    category: 'EMERGENCY SHORTAGE',
    type: 'critical',
  })
}

// 2. New Blood Request Notification
export async function createNewBloodRequestAlert(hospital, bloodType, unitsRequested) {
  return createNotification({
    title: `📋 New Blood Request: ${bloodType}`,
    message: `${hospital} submitted a request for ${unitsRequested} unit(s) of ${bloodType} blood.`,
    category: 'NEW BLOOD REQUEST',
    type: 'request',
  })
}

// 3. Inventory Update Notification
export async function createInventoryUpdateNotification(bloodType, unitsAdded, currentTotal) {
  return createNotification({
    title: `📦 Inventory Restocked: ${bloodType}`,
    message: `${unitsAdded} unit(s) of ${bloodType} added to stock. Total available: ${currentTotal} unit(s).`,
    category: 'INVENTORY UPDATE',
    type: 'inventory',
  })
}

// 4. System Announcement
export async function createSystemAnnouncement(title, message) {
  return createNotification({
    title: title || '📢 System Announcement',
    message: message || 'System update or notice broadcasted.',
    category: 'SYSTEM ANNOUNCEMENT',
    type: 'announcement',
  })
}

/* ==========================================
   5. MARK NOTIFICATION AS READ
========================================== */
export async function markAsRead(id) {
  try {
    const notifRef = doc(db, 'notifications', id)
    await updateDoc(notifRef, {
      read: true,
    })
  } catch (error) {
    console.error('Error marking notification as read:', error)
    throw error
  }
}