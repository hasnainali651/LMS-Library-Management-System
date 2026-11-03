export interface LibraryBook {
  _id: string; title: string; isbn: string; authors: string[] | string; coverImage?: string;
  publisher?: string; publishedYear?: number; edition?: string; language?: string; categories?: string[];
  description?: string; totalCopies: number; availableCopies: number; borrowCount?: number;
}
export interface LibraryCopy {
  _id: string; barcode: string; copyNumber: string; status: string; condition: string; shelfLocation: string;
}
export interface Patron {
  _id: string; name: string; memberId?: string; studentId?: string; email: string; phone?: string;
  membershipType: string; membershipExpiry?: string; department?: string; isActive: boolean; avatar?: string;
  fineBalance?: number; booksCurrentlyBorrowed?: number; canBorrow?: boolean; eligibilityReason?: string;
  maxBooksAllowed?: number; recentTransactions?: Loan[];
}
export interface Loan {
  _id: string; book: LibraryBook; copy?: LibraryCopy; member?: Patron; status: string;
  issueDate: string; dueDate: string; returnDate?: string; renewalCount?: number; fineAmount?: number;
}
export interface Hold {
  _id: string; book: LibraryBook; member?: Patron; assignedCopy?: LibraryCopy;
  status: string; position?: number; requestDate: string; expiresAt?: string; collectedAt?: string; notifiedAt?: string;
}
