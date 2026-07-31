import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore'

import { db } from '../firebase/config.js'

const donorsRef = collection(db, 'donors')

/**
 * Fetch all donors from Firestore
 */
export async function getDonors() {
  try {
    const snapshot = await getDocs(donorsRef)

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error('Error loading donors from Firebase:', error)
    throw error
  }
}

/**
 * Add new donor record to Firestore
 */
export async function addDonor(donor) {
  try {
    const payload = {
      ...donor,
      createdAt: new Date().toISOString(), // Reliable client-side timestamp preventing hanging promises
    }

    const docRef = await addDoc(donorsRef, payload)
    return docRef
  } catch (error) {
    console.error('Error adding donor to Firebase:', error)
    throw error
  }
}

/**
 * Update existing donor document
 */
export async function updateDonor(id, updates) {
  try {
    const donorDoc = doc(db, 'donors', id)
    return await updateDoc(donorDoc, updates)
  } catch (error) {
    console.error('Error updating donor in Firebase:', error)
    throw error
  }
}

/**
 * Delete donor document
 */
export async function deleteDonor(id) {
  try {
    const donorDoc = doc(db, 'donors', id)
    return await deleteDoc(donorDoc)
  } catch (error) {
    console.error('Error deleting donor from Firebase:', error)
    throw error
  }
}