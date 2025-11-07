import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElectricalPlan, ElectricalElement } from '../../models/electrical-plan.model';
import { IconComponent, IconType } from '../icon/icon.component';

interface ElementPosition {
  top: string;
  left: string;
}

@Component({
  selector: 'app-plan-viewer',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './plan-viewer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanViewerComponent {
  plan = input.required<ElectricalPlan | null>();
  imageUrl = input.required<string | null>();
  
  selectedElement = signal<ElectricalElement | null>(null);

  elementPositions = computed(() => {
    const p = this.plan();
    if (!p) return new Map<string, ElementPosition>();

    const positions = new Map<string, ElementPosition>();
    p.elementi.forEach(el => {
      positions.set(el.id, this.calculatePosition(el, p.analizaProstorije.preporucenaVisinaZidaCm));
    });
    return positions;
  });

  private calculatePosition(element: ElectricalElement, wallHeightCm: number): ElementPosition {
    const topPercent = 100 - (element.standardVisinaCm / wallHeightCm) * 100;
    
    let leftPercent = 50;
    switch (element.preporuceniHorizontalniPolozaj) {
      case 'SREDINA_ZIDA': leftPercent = 50; break;
      case 'KUT_LIJEVI': leftPercent = 5; break;
      case 'KUT_DESNI': leftPercent = 95; break;
      case 'UZ_VRATA_LIJEVO': leftPercent = 15; break;
      case 'UZ_VRATA_DESNO': leftPercent = 85; break;
    }

    return {
      top: `${Math.max(0, Math.min(100, topPercent))}%`,
      left: `${Math.max(0, Math.min(100, leftPercent))}%`,
    };
  }

  getIconForElement(element: ElectricalElement): IconType {
    switch (element.tip) {
      case 'UTICNICA': return 'outlet';
      case 'PREKIDAC': return 'switch';
      case 'RASVJETA_IZVOD': return 'light';
      case 'MEDIJA_PORT': return 'lan';
      default: return 'outlet';
    }
  }

  selectElement(element: ElectricalElement | null): void {
    if (element) {
        this.selectedElement.set(element);
    } else {
        // If clicking outside, but there is a selected element, unselect it.
        if (this.selectedElement()) {
            this.selectedElement.set(null);
        }
    }
  }
}
