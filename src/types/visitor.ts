export interface Visitor {
  id: number;
  fullName: string;
  mobile: string;
  email: string | null;
  company: string | null;
  hostName: string;
  purpose: string;
  visitorType: string | null;
  checkInAt: string;          // ISO string
  checkOutAt: string | null;
  notes: string | null;
  photoFile: string;          // file NAME only, not full path
  createdAt: string;
  updatedAt: string;
}

export type VisitorInput = Omit<
  Visitor, 'id' | 'photoFile' | 'createdAt' | 'updatedAt' | 'checkOutAt'
>;