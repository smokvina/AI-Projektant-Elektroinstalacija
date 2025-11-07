import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlanViewerComponent } from './components/plan-viewer/plan-viewer.component';
import { GeminiService } from './services/gemini.service';
import { ElectricalPlan } from './models/electrical-plan.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, PlanViewerComponent],
  template: `
    <div class="bg-slate-100 dark:bg-slate-900 min-h-screen font-sans text-slate-800 dark:text-slate-200">
      <header class="bg-white dark:bg-slate-800/50 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div class="container mx-auto px-4 py-3">
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">AI Projektant Elektroinstalacija</h1>
          <p class="text-sm text-slate-600 dark:text-slate-400">Planirajte raspored utičnica, prekidača i rasvjete uz pomoć umjetne inteligencije.</p>
        </div>
      </header>

      <main class="container mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Input Section -->
        <div class="lg:col-span-1 bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 h-fit">
          <h2 class="text-xl font-semibold mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">1. Unesite podatke</h2>

          <div class="space-y-6">
            <div>
              <label for="prompt" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Opis zida/prostorije:</label>
              <textarea id="prompt" rows="4" 
                class="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                [value]="prompt()" 
                (input)="updatePrompt($event)">
              </textarea>
            </div>

            <div>
              <label for="imageUpload" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Fotografija zida:</label>
              <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 dark:border-slate-600 border-dashed rounded-md">
                <div class="space-y-1 text-center">
                  @if (imageUrl()) {
                    <img [src]="imageUrl()" alt="Pregled odabrane slike" class="max-h-40 mx-auto rounded-md shadow-sm">
                  } @else {
                    <svg class="mx-auto h-12 w-12 text-slate-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <p class="text-sm text-slate-600 dark:text-slate-400">Povucite i ispustite sliku ili kliknite</p>
                  }
                  <div class="flex text-sm justify-center">
                    <label for="file-upload" class="relative cursor-pointer bg-white dark:bg-slate-700 rounded-md font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                      <span>Odaberi datoteku</span>
                      <input id="file-upload" name="file-upload" type="file" class="sr-only" accept="image/png, image/jpeg, image/webp" (change)="onFileSelected($event)">
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <button 
              (click)="generatePlan()" 
              [disabled]="!imageFile() || loading()"
              class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed dark:disabled:bg-indigo-800 dark:disabled:text-slate-400">
                @if (loading()) {
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Generiram plan...</span>
                } @else {
                  <span>Generiraj Plan</span>
                }
            </button>
          </div>
        </div>

        <!-- Output Section -->
        <div class="lg:col-span-2">
            @if (error()) {
              <div class="bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-md" role="alert">
                <p class="font-bold">Greška</p>
                <p>{{ error() }}</p>
              </div>
            }

            @if (!electricalPlan() && !loading() && !error()) {
              <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 flex flex-col items-center justify-center h-full text-center min-h-[400px]">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-slate-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 14.5M16.5 14.5l-2.25 2.25a1.125 1.125 0 01-1.591 0L10.5 14.5m0 0l-2.25 2.25a1.125 1.125 0 00-1.591 0L4.5 18.75m12-4.25h.008v.008h-.008v-.008z" />
                </svg>
                <h2 class="text-xl font-semibold text-slate-700 dark:text-slate-300">Vaš plan će se pojaviti ovdje</h2>
                <p class="text-slate-500 dark:text-slate-400 mt-2">Ispunite podatke s lijeve strane i kliknite "Generiraj Plan" kako biste započeli.</p>
              </div>
            } @else if (electricalPlan()) {
                <app-plan-viewer [plan]="electricalPlan()" [imageUrl]="imageUrl()"></app-plan-viewer>
            }
        </div>
      </main>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly geminiService = inject(GeminiService);

  prompt = signal<string>('Ovo je zid u dnevnom boravku na koji će doći TV komoda i TV. Molim isplaniraj utičnice, mrežne priključke i izvode za ambijentalnu rasvjetu.');
  imageFile = signal<File | null>(null);
  imageUrl = signal<string | null>(null);
  electricalPlan = signal<ElectricalPlan | null>(null);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  updatePrompt(event: Event): void {
    this.prompt.set((event.target as HTMLTextAreaElement).value);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.imageFile.set(file);

      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        this.imageUrl.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async generatePlan(): Promise<void> {
    const file = this.imageFile();
    const currentPrompt = this.prompt();

    if (!file) {
      this.error.set('Molimo odaberite sliku.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.electricalPlan.set(null);

    try {
      const imageBase64 = await this.fileToBase64(file);
      const plan = await this.geminiService.generatePlan(currentPrompt, imageBase64, file.type);
      this.electricalPlan.set(plan);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Došlo je do nepoznate greške.');
    } finally {
      this.loading.set(false);
    }
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // remove data:image/jpeg;base64, prefix as Gemini API expects raw base64 data
        resolve(result.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });
  }
}
