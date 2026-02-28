import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './skeleton.html',
  styleUrl: './skeleton.css'
})
export class Skeleton {
  @Input() rows: number = 5;
  @Input() columns: number = 4;
  @Input() hasActions: boolean = true;
  @Input() actionsCount: number = 2;

  ngOnInit(): void {  
    if (this.rows < 1) this.rows = 1;
    if (this.columns < 1) this.columns = 1;
    if (this.actionsCount < 1) this.actionsCount = 1;

    console.log('skeleton', this.rows, this.columns, this.hasActions, this.actionsCount);
  }

  get skeletonRows(): number[] {
    return Array(this.rows).fill(0);
  }

  get skeletonColumns(): number[] {
    return Array(this.columns).fill(0).map((_, i) => i);
  }

  get skeletonActions(): number[] {
    return Array(this.actionsCount).fill(0);
  }

  trackByIndex(index: number): number {
    return index;
  }
}
