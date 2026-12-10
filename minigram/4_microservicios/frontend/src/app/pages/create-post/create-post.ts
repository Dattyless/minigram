import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CreatePost } from '../../components/create-post/create-post';

@Component({
  selector: 'app-create-post-page',
  imports: [CreatePost],
  template: `
    <section class="create-post-page">
      <app-create-post (postCreated)="onPostCreated()" />
    </section>
  `,
  styles: `
    .create-post-page {
      max-width: 680px;
      margin: 24px auto;
      padding: 0 16px;
    }
  `,
})
export class CreatePostPage {
  private readonly router = inject(Router);

  onPostCreated(): void {
    this.router.navigate(['/']);
  }
}
