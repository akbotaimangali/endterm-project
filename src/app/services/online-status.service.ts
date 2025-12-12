import { Injectable } from '@angular/core';
import { fromEvent, merge, map, startWith } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OnlineStatusService {
  readonly isOnline$ = merge(
    fromEvent(window, 'online').pipe(map(() => true)),
    fromEvent(window, 'offline').pipe(map(() => false))
  ).pipe(startWith(navigator.onLine));
}
