import { Injectable, NotFoundException } from '@nestjs/common';
import { Book, books } from './books.data.js';
import type {
  CreateBookDto,
  QueryBooksDto,
  UpdateBookDto,
} from './schemas/book.schema.js';

@Injectable()
export class BooksService {
  private items: Book[] = [...books];
  private nextId = 11;

  findAll({ category, page, limit }: QueryBooksDto) {
    const filtered = category
      ? this.items.filter((book) => book.category === category)
      : this.items;
    const start = (page - 1) * limit;

    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  search(keyword: string): Book[] {
    const searchText = keyword.toLowerCase();

    return this.items.filter((book) => {
      const bookText = `${book.title} ${book.author}`.toLowerCase();
      return bookText.includes(searchText);
    });
  }

  findOne(id: number): Book {
    const book = this.items.find((item) => item.id === id);
    if (!book) {
      throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
    }

    return book;
  }

  create(dto: CreateBookDto): Book {
    const book: Book = { id: this.nextId++, ...dto };
    this.items.push(book);
    return book;
  }

  update(id: number, dto: UpdateBookDto): Book {
    const book = this.findOne(id);
    Object.assign(book, dto);
    return book;
  }

  remove(id: number): void {
    const book = this.findOne(id);
    this.items.splice(this.items.indexOf(book), 1);
  }
}
