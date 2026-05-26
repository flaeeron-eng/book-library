import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface OpenLibrarySearchResponse {
  numFound: number; // Общее количество найденных книг по запросу
  start: number; // Индекс первой книги в текущем ответе (нужно для пагинации)
  numFoundExact: boolean; // Точное ли количество найденных результатов
  docs: BookDoc[]; // Массив с найденными книгами
}

export interface OpenLibraryTrendingResponse {
  query: string;
  works: BookDoc[];
}

export interface BookDoc {
  key: string; // Уникальный идентификатор книги (например: "/works/OL27479W")
  title: string; // Название книги
  author_name?: string[]; // Массив авторов (опционально, у книги может не быть автора)
  first_publish_year?: number; // Год самой первой публикации
  cover_i?: number; // ID обложки (нужен, чтобы построить URL для картинки)
  isbn?: string[]; // Список связанных с книгой международных номеров ISBN
}

@Injectable({
  providedIn: 'root',
})
export class Book {
  private http = inject(HttpClient);

  // Базовый URL для получения данных о книгах
  private readonly apiUrl = 'https://openlibrary.org';
  // Базовый URL для получения картинок (обложек)
  private readonly coverUrl = 'https://covers.openlibrary.org/b/id';

  /**
   * Метод для поиска книг по названию или автору
   * @param query Строка поиска (например, "The Hobbit")
   * @returns Observable с типизированным ответом от API
   */
  searchBooks(query: string): Observable<OpenLibrarySearchResponse> {
    const params = new HttpParams().set('q', query);

    return this.http.get<OpenLibrarySearchResponse>(`${this.apiUrl}/search.json`, { params });
  }

  /**
   * Получает 9 самых популярных книг на сегодня для главной страницы
   * @param length Количество книг, которые нужно получить
   * @returns Observable с массивом из 9 популярных книг
   */
  getPopularBooks(length: number = 9): Observable<BookDoc[]> {
    const params = new HttpParams()
			.set('q', 'classic')
			.set('limit', length.toString());

    return this.http
      .get<OpenLibrarySearchResponse>(`${this.apiUrl}/search.json`, { params })
      .pipe(map((response) => (response.docs ? response.docs.slice(0, length) : [])));
  }

  /**
   * Метод для получения URL-адреса обложки книги.
   * @param coverId ID обложки из объекта книги (cover_i)
   * @param size Размер картинки: 'S' (маленькая), 'M' (средняя), 'L' (большая). По умолчанию 'M'.
   * @returns Строку с полным URL-адресом картинки или null, если ID отсутствует
   */
  getBookCoverUrl(coverId: number | undefined, size: 'S' | 'M' | 'L' = 'M'): string | null {
    if (!coverId) {
      return null;
    }
    return `${this.coverUrl}/${coverId}-${size}.jpg`;
  }
}
