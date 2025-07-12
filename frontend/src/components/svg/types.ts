export type IconName =
  | 'close'
  | 'gear'
  | 'plus'
  | 'message02'
  | 'clock'
  | 'user'
  | 'menu'
  | 'play'
  | 'pause'
  | 'stop'
  | 'pencil_edit_01'
  | 'trash'
  | 'note_edit'
  | 'check_box_marked'
  | 'check_box_unmarked'
  | 'previous'
  | 'next'
  | 'keyboard'
  | 'description'
  | 'title'
  | 'dashed_3_lines'
  | 'label'
  | 'filter'
  | 'account'
  | 'analitics_01'
  | 'security_check'
  | 'task_01'
  | 'distribute'
  | 'activity'
  | 'preference_vertical'
  | 'arrow_left'
  | 'arrow_right'
  | 'list'
  | 'board'
  | 'expand';

export interface SvgIconProps {
  iconName: IconName;
  size?: number;
  strokeWidth?: number;
  strokeLinecap?: 'round' | 'square' | 'butt';
  strokeLinejoin?: 'round' | 'bevel' | 'miter';
  color?: string;
  style?: object;
}
