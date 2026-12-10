import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Post } from './post';

describe('Post', () => {
  let component: Post;
  let fixture: ComponentFixture<Post>;

  beforeEach(async () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('username');

    // Post inyecta RestApiService, que a su vez usa HttpClient, por eso
    // registro aquí el cliente HTTP de pruebas.
    await TestBed.configureTestingModule({
      imports: [Post],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('username');
  });

  // currentUser === null simula que no hay sesión iniciada.
  async function renderPost(currentUser: string | null, author = 'ana'): Promise<void> {
    if (currentUser) {
      localStorage.setItem('jwt_token', 'test-token');
      localStorage.setItem('username', currentUser);
    }

    fixture = TestBed.createComponent(Post);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('post', {
      id: 1,
      caption: 'Mi primera publicación',
      image_filename: 'foto.png',
      username: author,
    });

    fixture.detectChanges();
    await fixture.whenStable();
  }

  function deleteButton(): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector('.post-header-actions button');
  }

  it('should create', async () => {
    await renderPost('ana');
    expect(component).toBeTruthy();
  });

  it('should render the author and caption', async () => {
    await renderPost('ana');
    expect(fixture.nativeElement.textContent).toContain('ana');
    expect(fixture.nativeElement.textContent).toContain('Mi primera publicación');
  });

  it('should render the delete button for the logged-in author', async () => {
    await renderPost('ana');
    expect(deleteButton()).toBeTruthy();
    expect(deleteButton()?.getAttribute('aria-label')).toBe('Borrar publicación de ana');
  });

  it('should not render the delete button for another user\'s post', async () => {
    await renderPost('ana', 'ben');
    expect(deleteButton()).toBeNull();
  });

  it('should not render the delete button without a logged-in user', async () => {
    await renderPost(null, 'ana');
    expect(deleteButton()).toBeNull();
  });
});
