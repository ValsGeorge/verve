import { TestBed } from '@angular/core/testing';

import { ContextMenuService } from './context-menu.service';

describe('ContextMenuService', () => {
  let service: ContextMenuService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContextMenuService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('positionFromEvent', () => {
    it('prevents default and stops propagation, returning clientX/clientY', () => {
      const event = new MouseEvent('contextmenu', { clientX: 42, clientY: 84 });
      spyOn(event, 'preventDefault');
      spyOn(event, 'stopPropagation');

      const position = service.positionFromEvent(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(position).toEqual({ x: 42, y: 84 });
    });
  });

  describe('buildCategoryMenu', () => {
    it('returns the four category options wired to their handlers', () => {
      const handlers = {
        onAddTask: jasmine.createSpy('onAddTask'),
        onEdit: jasmine.createSpy('onEdit'),
        onFilter: jasmine.createSpy('onFilter'),
        onDelete: jasmine.createSpy('onDelete'),
      };

      const options = service.buildCategoryMenu(handlers);

      expect(options.map((o) => o.label)).toEqual([
        'Add Task',
        'Edit Category',
        'Filter Tasks',
        'Delete Category',
      ]);
      expect(options.map((o) => o.icon)).toEqual([
        'plus',
        'pencil_edit_01',
        'filter',
        'trash',
      ]);

      options[0].action();
      options[1].action();
      options[2].action();
      options[3].action();

      expect(handlers.onAddTask).toHaveBeenCalled();
      expect(handlers.onEdit).toHaveBeenCalled();
      expect(handlers.onFilter).toHaveBeenCalled();
      expect(handlers.onDelete).toHaveBeenCalled();
    });
  });

  describe('buildTaskMenu', () => {
    it('returns the three task options wired to their handlers', () => {
      const handlers = {
        onEdit: jasmine.createSpy('onEdit'),
        onDelete: jasmine.createSpy('onDelete'),
        onLabels: jasmine.createSpy('onLabels'),
      };

      const options = service.buildTaskMenu(handlers);

      expect(options.map((o) => o.label)).toEqual(['Edit', 'Delete', 'Labels']);
      expect(options.map((o) => o.icon)).toEqual([
        'pencil_edit_01',
        'trash',
        'label',
      ]);

      options[0].action();
      options[1].action();
      options[2].action();

      expect(handlers.onEdit).toHaveBeenCalled();
      expect(handlers.onDelete).toHaveBeenCalled();
      expect(handlers.onLabels).toHaveBeenCalled();
    });
  });
});
