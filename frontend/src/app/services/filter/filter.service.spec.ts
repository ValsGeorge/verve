import { TestBed } from '@angular/core/testing';

import { FilterService } from './filter.service';
import { FilterGroup, FilterOption } from 'src/app/models/filter.model';
import { Task } from 'src/app/models/task.model';
import { Label } from 'src/app/models/label.model';

describe('FilterService', () => {
  let service: FilterService;

  const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 'task-1',
    title: 'Task',
    description: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
    dueDate: null,
    order: 0,
    user: 'user-1',
    completed: false,
    category: {
      id: 'cat-1',
      name: 'Cat',
      tasks: [],
      order: 0,
      isEditing: false,
      isFiltering: false,
    },
    labels: [],
    members: [],
    ...overrides,
  });

  const makeLabelOption = (
    id: string,
    operator: FilterOption['operator'] = 'is'
  ): FilterOption => ({
    id,
    label: id,
    type: 'labels',
    value: { id } as Label,
    selected: true,
    operator,
    apply: () => false, // not used by the labels/members multi-select path
  });

  const makeLabelGroup = (activeOptions: FilterOption[]): FilterGroup => ({
    id: 'group-1',
    type: 'labels',
    label: 'Labels',
    multiSelect: true,
    options: [],
    activeOptions,
    createFilterOption: jasmine.createSpy(),
  });

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FilterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('taskMatchesGroup', () => {
    it('matches when the group has no active options', () => {
      const group = makeLabelGroup([]);
      expect(service.taskMatchesGroup(group, makeTask())).toBeTrue();
    });

    it('single filter, operator "is": matches when the task has the label', () => {
      const group = makeLabelGroup([makeLabelOption('label-1', 'is')]);
      const withLabel = makeTask({ labels: [{ id: 'label-1', color: '#fff' }] });
      const withoutLabel = makeTask({ labels: [{ id: 'label-2', color: '#fff' }] });

      expect(service.taskMatchesGroup(group, withLabel)).toBeTrue();
      expect(service.taskMatchesGroup(group, withoutLabel)).toBeFalse();
    });

    it('single filter, operator "is not": matches when the task lacks the label', () => {
      const group = makeLabelGroup([makeLabelOption('label-1', 'is not')]);
      const withLabel = makeTask({ labels: [{ id: 'label-1', color: '#fff' }] });
      const withoutLabel = makeTask({ labels: [{ id: 'label-2', color: '#fff' }] });

      expect(service.taskMatchesGroup(group, withLabel)).toBeFalse();
      expect(service.taskMatchesGroup(group, withoutLabel)).toBeTrue();
    });

    it('multi-select "is any of": matches when the task has at least one of the labels', () => {
      const group = makeLabelGroup([
        makeLabelOption('label-1', 'is any of'),
        makeLabelOption('label-2', 'is any of'),
      ]);
      const matching = makeTask({ labels: [{ id: 'label-2', color: '#fff' }] });
      const nonMatching = makeTask({ labels: [{ id: 'label-3', color: '#fff' }] });

      expect(service.taskMatchesGroup(group, matching)).toBeTrue();
      expect(service.taskMatchesGroup(group, nonMatching)).toBeFalse();
    });

    it('multi-select "all": matches only when the task has every label', () => {
      const group = makeLabelGroup([
        makeLabelOption('label-1', 'all'),
        makeLabelOption('label-2', 'all'),
      ]);
      const both = makeTask({
        labels: [
          { id: 'label-1', color: '#fff' },
          { id: 'label-2', color: '#fff' },
        ],
      });
      const onlyOne = makeTask({ labels: [{ id: 'label-1', color: '#fff' }] });

      expect(service.taskMatchesGroup(group, both)).toBeTrue();
      expect(service.taskMatchesGroup(group, onlyOne)).toBeFalse();
    });

    it('multi-select "is not": matches when the task has none of the labels', () => {
      const group = makeLabelGroup([
        makeLabelOption('label-1', 'is not'),
        makeLabelOption('label-2', 'is not'),
      ]);
      const withOne = makeTask({ labels: [{ id: 'label-1', color: '#fff' }] });
      const withNeither = makeTask({ labels: [{ id: 'label-3', color: '#fff' }] });

      expect(service.taskMatchesGroup(group, withOne)).toBeFalse();
      expect(service.taskMatchesGroup(group, withNeither)).toBeTrue();
    });
  });

  describe('applyFilters', () => {
    it('returns a sorted clone when there are no active groups', () => {
      const tasks = [makeTask({ id: 'b', order: 2 }), makeTask({ id: 'a', order: 1 })];
      const result = service.applyFilters(tasks, null);

      expect(result).not.toBe(tasks);
      expect(result.map((t) => t.id)).toEqual(['a', 'b']);
    });

    it('filters out non-matching tasks and sorts the remainder by order', () => {
      const group = makeLabelGroup([makeLabelOption('label-1', 'is')]);
      const tasks = [
        makeTask({ id: 'c', order: 2, labels: [{ id: 'label-1', color: '#fff' }] }),
        makeTask({ id: 'a', order: 1, labels: [{ id: 'label-1', color: '#fff' }] }),
        makeTask({ id: 'no-match', order: 0, labels: [] }),
      ];

      const result = service.applyFilters(tasks, [group]);

      expect(result.map((t) => t.id)).toEqual(['a', 'c']);
    });
  });

  describe('mergeFilterGroups', () => {
    it('returns the incoming groups when there is no existing state', () => {
      const incoming = [makeLabelGroup([])];
      expect(service.mergeFilterGroups(null, incoming)).toBe(incoming);
    });

    it('replaces existing groups that share an id with an incoming group', () => {
      const existing: FilterGroup[] = [
        { ...makeLabelGroup([]), id: 'group-1', label: 'Old' },
        { ...makeLabelGroup([]), id: 'group-2', label: 'Untouched' },
      ];
      const incoming: FilterGroup[] = [
        { ...makeLabelGroup([]), id: 'group-1', label: 'New' },
      ];

      const result = service.mergeFilterGroups(existing, incoming);

      expect(result.length).toBe(2);
      expect(result.find((g) => g.id === 'group-1')?.label).toBe('New');
      expect(result.find((g) => g.id === 'group-2')?.label).toBe('Untouched');
    });
  });
});
