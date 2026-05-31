import { Author } from './author.model';
import { Category } from './category.model';
import { ReviewSummary } from './review.model';

export interface Book {
  id: number;
  title: string;
  description: string;
  price: number;
  stock: number;
  createdAt: string;
  author?: Author;
  category?: Category;
}

export interface BookDetail extends Book {
  averageRating: number;
  reviewCount: number;
  reviews: ReviewSummary[];
}

export interface BookRequest {
  title: string;
  description: string;
  price: number;
  stock: number;
  authorId: number;
  categoryId: number;
}