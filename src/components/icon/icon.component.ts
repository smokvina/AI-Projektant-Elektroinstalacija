import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconType = 'outlet' | 'switch' | 'light' | 'lan';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [],
  template: `
    @switch (name()) {
      @case ('outlet') {
        <svg class="w-full h-full" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75h6m-6 0a3 3 0 01-3-3v-2.25a3 3 0 013-3h6a3 3 0 013 3v2.25a3 3 0 01-3 3m-6 0v2.25a3 3 0 003 3h3m-3-3h.008v.008H12v-.008z" />
        </svg>
      }
      @case ('switch') {
        <svg class="w-full h-full" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
        </svg>
      }
      @case ('light') {
        <svg class="w-full h-full" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.311a7.5 7.5 0 01-7.5 0c.401-.026.796-.026 1.192 0l.329.02a1.873 1.873 0 011.664 1.49l.329.987c.033.1.066.199.1.298l.001.006c.003.01.005.02.008.03l.003.008c.005.012.008.023.012.035l.002.005a.415.415 0 01-.152.345L12 21m0 0l-3.75-3.75M12 21l3.75-3.75M12 3v5.25m0 0a6.01 6.01 0 011.5.189m-1.5-.189a6.01 6.01 0 00-1.5-.189" />
        </svg>
      }
      @case ('lan') {
        <svg class="w-full h-full" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3v-6a3 3 0 013-3h13.5a3 3 0 013 3v6a3 3 0 01-3 3m-13.5 0v3h3.375m0 0h3.375m0 0h3.375m0 0h3.375M4.125 7.5h1.5v1.5h-1.5zM8.25 7.5h1.5v1.5h-1.5z" />
        </svg>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  name = input.required<IconType>();
}
