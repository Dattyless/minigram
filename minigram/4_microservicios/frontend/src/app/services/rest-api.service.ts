import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Injectable, inject, signal } from '@angular/core';
import { Comment } from '../models/comment.model';
import { FeedResponse } from '../models/post.model';
import { catchError, map, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class RestApiService {

  private apiURL = 'http://localhost:3000';
  // El microservicio de likes corre en su propio contenedor/puerto (1_likes).
  private likesURL = 'http://localhost:3001';
  // El microservicio de comentarios corre en su propio contenedor/puerto (2_comments).
  private commentsURL = 'http://localhost:3002';
  // El microservicio de posts/imagenes corre en su propio contenedor/puerto (3_posts).
  private postsURL = 'http://localhost:3003';
  private http = inject(HttpClient);

  private jwtTokenKey = 'jwt_token';
  private usernameKey = 'username';

  public isLoggedIn = signal<boolean>(
    !!localStorage.getItem(this.jwtTokenKey)
  );

  // Guardo el usuario en una señal para que la interfaz reaccione al login/logout.
  private readonly currentUsername = signal(
    localStorage.getItem(this.usernameKey) ?? ''
  );

  // Pido el feed al microservicio de posts enviando el token.
  listPosts(): Observable<FeedResponse> {
    const token = this.getToken();

    return this.http.get<FeedResponse>(this.postsURL + '/posts/feed', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }

  // Construyo la URL completa de la imagen servida por el microservicio de posts.
  imageUrl(filename: string): string {
    return `${this.postsURL}/uploads/${filename}`;
  }

  // Devuelvo el nombre del usuario.
  getUsername(): string {
    return this.currentUsername();
  }

  // Devuelvo el token JWT.
  getToken(): string {
    return localStorage.getItem(this.jwtTokenKey) || '';
  }

  // Inicio sesión en el backend.
  login(username: string, password: string): Observable<{ success: boolean }> {

    console.log('Attempting login with username:', username);

    return this.http.post<{ token: string }>(
      this.apiURL + '/auth/login',
      { username, password }
    ).pipe(
      map((data) => {

        console.log('Inicio de sesión exitoso:', data);

        if (data?.token) {
          localStorage.setItem(this.jwtTokenKey, data.token);
          localStorage.setItem(this.usernameKey, username);

          this.currentUsername.set(username);
          this.isLoggedIn.set(true);

          return { success: true };
        }

        return { success: false };
      }),

      catchError((error) => {
        console.error('Error en la solicitud de inicio de sesión:', error);

        this.isLoggedIn.set(false);

        return of({ success: false });
      })
    );
  }

  // Creo una cuenta nueva en el backend.
  register(
    username: string,
    email: string,
    password: string
  ): Observable<{ success: boolean; message?: string }> {
    return this.http.post(
      this.apiURL + '/auth/register',
      { username, email, password },
      { responseType: 'text' }
    ).pipe(
      map(() => ({ success: true })),

      catchError((error) => {
        console.error('Error en la solicitud de registro:', error);

        const message =
          typeof error?.error === 'string' && error.error.trim()
            ? error.error
            : 'No se ha podido crear la cuenta';

        return of({ success: false, message });
      })
    );
  }

  // Cierro sesión.
  logout(): void {

    localStorage.removeItem(this.jwtTokenKey);
    localStorage.removeItem(this.usernameKey);

    this.currentUsername.set('');
    this.isLoggedIn.set(false);

    console.log('Usuario ha cerrado sesión');
  }

  // Cabecera con el token para las rutas protegidas.
  private authHeaders(): { Authorization: string } {
    return { Authorization: `Bearer ${this.getToken()}` };
  }

  // Lista los comentarios de un post (microservicio 2_comments).
  listComments(postId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(
      `${this.commentsURL}/comments/list/${postId}`,
      { headers: this.authHeaders() }
    );
  }

  // Crea un comentario en un post (microservicio 2_comments).
  createComment(postId: number, content: string): Observable<Comment> {
    return this.http.post<Comment>(
      `${this.commentsURL}/comments/create/${postId}`,
      { comment: content },
      { headers: this.authHeaders() }
    );
  }

  // Borra un comentario propio (microservicio 2_comments).
  deleteComment(commentId: number): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${this.commentsURL}/comments/delete/${commentId}`,
      {},
      { headers: this.authHeaders() }
    );
  }

  // Indica si he dado like a un post (microservicio 1_likes).
  doILike(postId: number): Observable<{ liked: boolean }> {
    return this.http.get<{ liked: boolean }>(
      `${this.likesURL}/like/doILike/${postId}`,
      { headers: this.authHeaders() }
    );
  }

  // Devuelve el total de likes de un post (microservicio 1_likes).
  countLike(postId: number): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(
      `${this.likesURL}/like/count/${postId}`,
      { headers: this.authHeaders() }
    );
  }

  // Da o quita el like de un post (microservicio 1_likes).
  toggleLike(postId: number): Observable<{ liked: boolean; count: number }> {
    return this.http.get<{ liked: boolean; count: number }>(
      `${this.likesURL}/like/switch-like/${postId}`,
      { headers: this.authHeaders() }
    );
  }

  // Crea un post separando la subida de imagen y la creacion del post.
  // 1) Sube la imagen al microservicio de posts/imagenes.
  // 2) Crea el post con el filename devuelto.
  createPost(caption: string, image: File): Observable<string> {
    const imageData = new FormData();
    imageData.append('image', image);

    return this.http.post<{ filename: string }>(
      `${this.postsURL}/posts/upload-image`,
      imageData,
      { headers: this.authHeaders() }
    ).pipe(
      switchMap(({ filename }) =>
        this.http.post<{ message?: string }>(
          `${this.postsURL}/posts/create-post`,
          { caption, image_filename: filename },
          { headers: this.authHeaders() }
        )
      ),
      map((res) => res.message ?? 'Post creado correctamente')
    );
  }

  // Borra un post en el microservicio de posts.
  deletePost(postId: number): Observable<{ success: boolean }> {
    return this.http.get<{ success: boolean }>(
      `${this.postsURL}/posts/delete-post/${postId}`,
      { headers: this.authHeaders() }
    );
  }
}
