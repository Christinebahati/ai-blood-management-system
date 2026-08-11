import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config';

const BOOKINGS_COLLECTION = 'bookings';

// Subscribe to live appointment updates
export function subscribeToBookings(onUpdate, onError) {
  const q = query(
    collection(db, BOOKINGS_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const bookings = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      onUpdate(bookings);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

// Add new booking request
export async function createBooking(data) {
  return await addDoc(collection(db, BOOKINGS_COLLECTION), {
    ...data,
    status: 'Pending',
    createdAt: serverTimestamp()
  });
}

// Update appointment status (Confirm/Reject)
export async function updateBookingStatus(id, status) {
  const docRef = doc(db, BOOKINGS_COLLECTION, id);
  return await updateDoc(docRef, { status });
}