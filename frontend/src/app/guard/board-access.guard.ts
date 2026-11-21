import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  Router,
} from '@angular/router';
import { Observable, catchError, map } from 'rxjs';
import { BoardService } from '../services/board.service';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BoardAccessGuard {
  
	constructor(private boardService: BoardService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
		const boardId = route.paramMap.get('boardId');
		
		if (!boardId) return of(this.router.createUrlTree(['/']));

		return this.boardService.getBoard(boardId).pipe(
			map(() => true), // member
			catchError(() => of(this.router.createUrlTree(['/'])))
		)
  }
}
