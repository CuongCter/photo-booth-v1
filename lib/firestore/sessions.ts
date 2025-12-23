import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import type { Session, CreateSessionData, SessionStatus } from "@/types/session";

const SESSIONS_COLLECTION = "sessions";

/**
 * Tạo session mới
 */
export async function createSession(
  data?: CreateSessionData
): Promise<string> {
  const sessionData = {
    createdAt: serverTimestamp(),
    status: (data?.status || "init") as SessionStatus,
    images: data?.images || [],
    finalImageUrl: data?.finalImageUrl || "",
    downloadCount: data?.downloadCount || 0,
    expiredAt:
      data?.expiredAt ||
      Timestamp.fromDate(
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 ngày
      ),
    ...data,
  };

  const docRef = await addDoc(collection(db, SESSIONS_COLLECTION), sessionData);
  return docRef.id;
}

/**
 * Lấy session theo ID
 */
export async function getSession(sessionId: string): Promise<Session | null> {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Session;
}

/**
 * Cập nhật session
 */
export async function updateSession(
  sessionId: string,
  updates: Partial<Session>
): Promise<void> {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId);
  await updateDoc(docRef, updates);
}

/**
 * Cập nhật images trong session
 */
export async function updateSessionImages(
  sessionId: string,
  imageUrls: string[]
): Promise<void> {
  await updateSession(sessionId, {
    images: imageUrls,
    status: "capturing",
  });
}

/**
 * Cập nhật final image URL
 */
export async function updateSessionFinalImage(
  sessionId: string,
  finalImageUrl: string
): Promise<void> {
  await updateSession(sessionId, {
    finalImageUrl,
    status: "done",
  });
}

/**
 * Tăng download count
 */
export async function incrementDownloadCount(
  sessionId: string
): Promise<void> {
  const session = await getSession(sessionId);
  if (session) {
    await updateSession(sessionId, {
      downloadCount: session.downloadCount + 1,
    });
  }
}

/**
 * Lấy tất cả sessions (cho admin)
 */
export async function getAllSessions(): Promise<Session[]> {
  const q = query(collection(db, SESSIONS_COLLECTION));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(
    (doc) =>
      ({
        id: doc.id,
        ...doc.data(),
      } as Session)
  );
}

