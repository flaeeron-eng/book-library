import { Component, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { inject } from '@angular/core';
import { Book, BookDoc } from '../service/book';
import { finalize, switchMap, tap, of } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-search-books',
  imports: [],
  templateUrl: './search-books.html',
  styleUrl: './search-books.scss',
})
export class SearchBooks implements OnInit {
  private bookService = inject(Book);
  private platformId = inject(PLATFORM_ID);

  isLoading = signal<boolean>(false);
  searchQuery = signal<string>('');
  popularBooks = signal<BookDoc[]>([]);

  booksResult = toSignal(
    toObservable(this.searchQuery).pipe(
      tap((query) => {
        if (query.trim()) {
          this.isLoading.set(true);
        }
      }),

      switchMap((query) => {
        if (!query.trim()) {
          return of(null);
        }

        return this.bookService.searchBooks(query).pipe(finalize(() => this.isLoading.set(false)));
      }),
    ),
    { initialValue: null },
  );

  ngOnInit() {
    this.isLoading.set(true);
    if (isPlatformBrowser(this.platformId)) {
      this.bookService.getPopularBooks(9).subscribe({
        next: (books) => {
          this.popularBooks.set(books);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Ошибка при загрузке популярных книг:', err);
          this.isLoading.set(false);
        },
      });
    }
  }

  // 5. Метод-обертка для получения обложки, который мы сможем вызывать в HTML
  getCover(coverId: number | undefined): string {
    // Если обложки нет, возвращаем дефолтную заглушку (placeholder)
    return this.bookService.getBookCoverUrl(coverId, 'M') || 'assets/no-cover-placeholder.png';
  }

  // 6. Метод поиска по кнопке
  Search(query: string) {
    this.searchQuery.set(query);
  }
}
