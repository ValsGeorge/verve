export interface Toast {
  id: number;
  title: string;
  message: string;
  state: string;
  showsToast: boolean;
  timeout?: any;
  progress?: number;
  paused?: boolean;
  remainingTime: number;
}
