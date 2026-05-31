export interface Review {
  id: number;
  rating: number;
  comment: string;
  bookId: number;
  bookTitle: string;
  username: string;
  createdAt: string;
}

export interface ReviewSummary {
  id: number;
  rating: number;
  comment: string;
  username: string;
  createdAt: string;
}

export interface ReviewRequest {
  rating: number;
  comment: string;
  bookId: number;
}