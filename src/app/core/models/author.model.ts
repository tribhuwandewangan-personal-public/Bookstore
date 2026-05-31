export interface Author {
  id: number;
  name: string;
  bio: string;
  createdAt: string;
}

export interface AuthorWithBooks extends Author {
  books: BookSummary[];
}

export interface BookSummary {
  id: number;
  title: string;
  price: number;
}

export interface AuthorRequest {
  name: string;
  bio: string;
}