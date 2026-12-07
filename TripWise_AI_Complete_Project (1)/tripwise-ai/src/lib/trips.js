import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

/**
 * Save a trip under users/{userId}/trips/{tripId} matching Table 4.1 of the report
 */
export async function saveUserTrip(userId, tripPayload) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Add Firebase keys in .env.local to save trips.');
  }
  if (!userId) {
    throw new Error('You must sign in with Google to save a trip.');
  }

  const tripsRef = collection(db, 'users', userId, 'trips');
  const docRef = await addDoc(tripsRef, {
    createdAt: serverTimestamp(),
    fromName: tripPayload.fromName,
    destName: tripPayload.destName,
    from: tripPayload.from,
    to: tripPayload.to,
    startDate: tripPayload.startDate,
    endDate: tripPayload.endDate,
    travellers: Number(tripPayload.travellers),
    days: Number(tripPayload.days),
    budgetLevel: tripPayload.budgetLevel,
    travelMode: tripPayload.travelMode,
    distanceKm: Number(tripPayload.distanceKm) || 0,
    durationMinutes: Number(tripPayload.durationMinutes) || 0,
  });

  return docRef.id;
}

/**
 * Load up to 50 saved trips for the signed-in user, newest first
 */
export async function getUserTrips(userId) {
  if (!isFirebaseConfigured || !db || !userId) {
    return [];
  }

  const tripsRef = collection(db, 'users', userId, 'trips');
  const q = query(tripsRef, orderBy('createdAt', 'desc'), limit(50));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
    };
  });
}

/**
 * Delete a saved trip owned by the signed-in user
 */
export async function deleteUserTrip(userId, tripId) {
  if (!isFirebaseConfigured || !db || !userId || !tripId) {
    throw new Error('Unable to delete trip.');
  }
  const tripRef = doc(db, 'users', userId, 'trips', tripId);
  await deleteDoc(tripRef);
}
