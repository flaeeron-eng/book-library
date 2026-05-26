import { Component, signal } from '@angular/core';
import { SearchBooks } from "./search-books/search-books";

@Component({
  selector: 'app-root',
  imports: [SearchBooks],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('book-library');
}
