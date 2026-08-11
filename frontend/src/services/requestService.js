import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../firebase/config.js'

const requestsRef = collection(db, 'requests')

// Get all requests
export async function getRequests() {
  try {
    const snapshot = await getDocs(requestsRef)

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }))
  } catch (error) {
    console.error('Error loading requests:', error)
    return []
  }
}

// Create a new request instantly (Optimistic Submission)
export function createRequest(request) {
  // 1. Generate unique Firestore reference & ID synchronously (0ms delay)
  const newDocRef = doc(requestsRef)

  const payload = {
    hospital: request.hospital,
    bloodType: request.bloodType,
    units: Number(request.units),
    urgency: request.urgency,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }

  // 2. Dispatch write to Firestore asynchronously in background
  setDoc(newDocRef, payload).catch((error) => {
    console.error('Error saving request to background database:', error)
  })

  // 3. Return the payload with the new ID immediately to the UI
  return { id: newDocRef.id, ...payload }
}

// Update request status (approved / rejected) non-blocking
export function updateRequestStatus(id, status) {
  const requestDoc = doc(db, 'requests', id)

  // Dispatch update in background without delaying UI transition
  updateDoc(requestDoc, {
    status,
    updatedAt: new Date().toISOString(),
  }).catch((error) => {
    console.error('Error updating request status:', error)
  })

  return { id, status }
}