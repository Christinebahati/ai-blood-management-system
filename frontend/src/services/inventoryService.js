import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config.js'

const inventoryRef = collection(db, 'inventory')
const donorsRef = collection(db, 'donors')
const requestsRef = collection(db, 'requests')

// ================= REAL-TIME LISTENERS (Instant Sync) =================

// Real-time listener for Inventory
export function subscribeToInventory(callback, onError) {
  return onSnapshot(
    inventoryRef,
    (snapshot) => {
      const inventory = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      callback(inventory)
    },
    (error) => {
      console.error('Error in inventory snapshot:', error)
      if (onError) onError(error)
    }
  )
}

// Real-time listener for Donors
export function subscribeToDonors(callback, onError) {
  return onSnapshot(
    donorsRef,
    (snapshot) => {
      const donors = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      callback(donors)
    },
    (error) => {
      console.error('Error in donors snapshot:', error)
      if (onError) onError(error)
    }
  )
}

// Real-time listener for Requests
export function subscribeToRequests(callback, onError) {
  return onSnapshot(
    requestsRef,
    (snapshot) => {
      const requests = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      callback(requests)
    },
    (error) => {
      console.error('Error in requests snapshot:', error)
      if (onError) onError(error)
    }
  )
}

// ================= ONE-TIME FETCH FALLBACKS =================
export async function getInventory() {
  try {
    const snapshot = await getDocs(inventoryRef)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error('Error loading inventory:', error)
    return []
  }
}

export async function getDonors() {
  try {
    const snapshot = await getDocs(donorsRef)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error('Error loading donors:', error)
    return []
  }
}

export async function getRequests() {
  try {
    const snapshot = await getDocs(requestsRef)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error('Error loading requests:', error)
    return []
  }
}

// ================= WRITE & MUTATION OPERATIONS =================
export async function addStock(stock) {
  try {
    const docRef = await addDoc(inventoryRef, {
      ...stock,
      updatedAt: serverTimestamp(),
    })

    console.log("SUCCESS! Saved inventory:", docRef.id)

    return docRef
  } catch (error) {
    console.error("FIREBASE WRITE ERROR:", error)
    throw error
  }
}
export async function updateStock(id, updates) {
  try {
    const stockDoc = doc(db, 'inventory', id)
    return await updateDoc(stockDoc, {
      ...updates,
      updatedAt: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error updating stock:', error)
    throw error
  }
}

export async function deleteStock(id) {
  try {
    const stockDoc = doc(db, 'inventory', id)
    return await deleteDoc(stockDoc)
  } catch (error) {
    console.error('Error deleting stock:', error)
    throw error
  }
}

export async function addDonor(donor) {
  try {
    return await addDoc(donorsRef, {
      ...donor,
      createdAt: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error adding donor:', error)
    throw error
  }
}

export async function addRequest(request) {
  try {
    return await addDoc(requestsRef, {
      ...request,
      status: request.status || 'pending',
      createdAt: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error adding request:', error)
    throw error
  }
}