import { Timestamp } from "firebase/firestore";

export type SessionStatus = "init" | "capturing" | "processing" | "done";

export interface Session {
  id: string;
  createdAt: Timestamp;
  status: SessionStatus;
  images: string[]; // Storage URLs
  finalImageUrl?: string;
  downloadCount: number;
  expiredAt: Timestamp;
}

export interface CreateSessionData {
  status?: SessionStatus;
  images?: string[];
  finalImageUrl?: string;
  downloadCount?: number;
  expiredAt?: Timestamp;
}

