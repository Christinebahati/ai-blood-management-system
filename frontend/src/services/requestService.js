import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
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

// Create a new request
export async function createRequest(request) {
  try {
    const payload = {
      hospital: request.hospital,
      bloodType: request.bloodType,
      units: Number(request.units),
      urgency: request.urgency,
      status: 'pending',
      createdAt: new Date().toISOString()
    }

    const docRef = await addDoc(requestsRef, payload)
    return { id: docRef.id, ...payload }
  } catch (error) {
    console.error('Error creating request:', error)
    throw error
  }
}

// Update request status (approved / rejected)
export async function updateRequestStatus(id, status) {
  try {
    const requestDoc = doc(db, 'requests', id)

    return await updateDoc(requestDoc, {
      status,
      updatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error updating request status:', error)
    throw error
  }
}