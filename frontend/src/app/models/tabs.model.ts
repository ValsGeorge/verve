export interface Tab {
  name: string;
  subTabs: Tab[];
  route?: string;
}
