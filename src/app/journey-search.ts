import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ParamMap, Router } from '@angular/router';
import { IconComponent } from './icon';
import { TravelStore } from './store';

export function todayLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function inputDate(v:string|null) {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v) || v < todayLocal()) return '';
  const d = new Date(v+'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === v ? v : '';
}
export function tripRequest(p:ParamMap) {
  const start = inputDate(p.get('start'));
  const last = inputDate(p.get('end'));
  const n = Number(p.get('travelers'));
  return {
    start:start || null, end:start && last >= start ? last : null,
    travelers:Number.isInteger(n) && n >= 1 && n <= 50 ? n : null
  };
}
export function daysBetween(start:string,end:string) {
  return 1 + (Date.parse(end+'T00:00:00Z') - Date.parse(start+'T00:00:00Z')) / 86400000;
}

@Component({selector:'app-journey-search',standalone:true,imports:[FormsModule,IconComponent],templateUrl:'./journey-search.html'})
export class JourneySearchComponent {
  s=inject(TravelStore);
  private router=inject(Router);
  destination=''; start=''; end=''; travelers:number|null=2;
  minDate=todayLocal();
  submit(form:HTMLFormElement) {
    if (!form.reportValidity()) return;
    this.router.navigate(['/destinations'], {queryParams:{
      q:this.destination.trim() || null,start:this.start || null,end:this.end || null,travelers:this.travelers
    }});
  }
}
