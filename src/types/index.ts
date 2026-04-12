export type ObjectType =
  | 'job'
  | 'waymark'
  | 'aoe_circle'
  | 'aoe_cone'
  | 'aoe_rect'
  | 'aoe_donut'
  | 'marker'
  | 'arrow'
  | 'line'
  | 'text'
  | 'role_marker'
  | 'enemy'
  | 'image';

export interface BaseObject {
  id: string;
  type: ObjectType;
  x: number;
  y: number;
  rotation: number;
  opacity: number;
  locked: boolean;
}

export interface JobObject extends BaseObject {
  type: 'job';
  job: string;
  size: number;
  label: string;
  labelColor: string;
}

export interface WaymarkObject extends BaseObject {
  type: 'waymark';
  waymark: 'A' | 'B' | 'C' | 'D' | '1' | '2' | '3' | '4';
  size: number;
}

export interface AoeCircleObject extends BaseObject {
  type: 'aoe_circle';
  radius: number;
  color: string;
  strokeColor: string;
}

export interface AoeConeObject extends BaseObject {
  type: 'aoe_cone';
  radius: number;
  angle: number;
  color: string;
  strokeColor: string;
}

export interface AoeRectObject extends BaseObject {
  type: 'aoe_rect';
  width: number;
  height: number;
  color: string;
  strokeColor: string;
}

export interface AoeDonutObject extends BaseObject {
  type: 'aoe_donut';
  innerRadius: number;
  outerRadius: number;
  color: string;
  strokeColor: string;
}

export type MarkerKind = 'stack' | 'spread' | 'target' | 'ignore';

export interface MarkerObject extends BaseObject {
  type: 'marker';
  kind: MarkerKind;
  size: number;
  color: string;
}

export interface ArrowObject extends BaseObject {
  type: 'arrow';
  endX: number;
  endY: number;
  color: string;
  strokeWidth: number;
}

export interface LineObject extends BaseObject {
  type: 'line';
  endX: number;
  endY: number;
  color: string;
  strokeWidth: number;
}

export interface TextObject extends BaseObject {
  type: 'text';
  text: string;
  fontSize: number;
  color: string;
  bold: boolean;
}

export type RoleLabel = 'MT' | 'ST' | 'T' | 'H1' | 'H2' | 'H' | 'D1' | 'D2' | 'D3' | 'D4' | 'D';

export interface RoleMarkerObject extends BaseObject {
  type: 'role_marker';
  role: RoleLabel;
  size: number;
}

export interface EnemyObject extends BaseObject {
  type: 'enemy';
  size: number;
  color: string;
}

export interface ImageObject extends BaseObject {
  type: 'image';
  dataUrl: string;
  width: number;
  height: number;
}

export type BoardObject =
  | JobObject
  | WaymarkObject
  | AoeCircleObject
  | AoeConeObject
  | AoeRectObject
  | AoeDonutObject
  | MarkerObject
  | ArrowObject
  | LineObject
  | TextObject
  | RoleMarkerObject
  | EnemyObject
  | ImageObject;

export type ArenaType = 'circle' | 'square' | 'none';

export interface Phase {
  id: string;
  name: string;
  objects: BoardObject[];
}

export interface Board {
  id: string;
  name: string;
  phases: Phase[];
  activePhaseIndex: number;
  arenaType: ArenaType;
  canvasBgColor: string;
  arenaColor: string;
  createdAt: number;
  updatedAt: number;
}
