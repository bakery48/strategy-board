import { useRef } from 'react';
import { useBoardStore } from '../../store/boardStore';
import type { BoardObject, JobObject, WaymarkObject, AoeCircleObject, AoeConeObject, AoeRectObject, AoeDonutObject, MarkerObject, ArrowObject, LineObject, TextObject, RoleMarkerObject, EnemyObject, ImageObject, RoleLabel, ArenaType } from '../../types';
import './Toolbar.css';

const CANVAS_CENTER = 300;

const JOBS = [
  'paladin', 'warrior', 'darkknight', 'gunbreaker',
  'whitemage', 'scholar', 'astrologian', 'sage',
  'monk', 'dragoon', 'ninja', 'samurai', 'reaper', 'viper',
  'bard', 'machinist', 'dancer',
  'blackmage', 'summoner', 'redmage', 'pictomancer',
];

const WAYMARKS = ['A', 'B', 'C', 'D', '1', '2', '3', '4'] as const;

const TANK_ROLES: RoleLabel[] = ['MT', 'ST', 'T'];
const HEALER_ROLES: RoleLabel[] = ['H1', 'H2', 'H'];
const DPS_ROLES: RoleLabel[] = ['D1', 'D2', 'D3', 'D4', 'D'];

const ROLE_COLORS: Record<string, string> = {
  MT: '#4477ff', ST: '#4477ff', T: '#4477ff',
  H1: '#44bb44', H2: '#44bb44', H: '#44bb44',
  D1: '#cc4444', D2: '#cc4444', D3: '#cc4444', D4: '#cc4444', D: '#cc4444',
};

function makeBase(_type: BoardObject['type']): Pick<BoardObject, 'id' | 'x' | 'y' | 'rotation' | 'opacity' | 'locked'> {
  return {
    id: crypto.randomUUID(),
    x: CANVAS_CENTER,
    y: CANVAS_CENTER,
    rotation: 0,
    opacity: 1,
    locked: false,
  };
}

export function Toolbar() {
  const { addObject, board, setArenaType, setCanvasBgColor, setArenaColor } = useBoardStore();
  const imageInputRef = useRef<HTMLInputElement>(null);

  const addJob = (job: string) => {
    addObject({
      ...makeBase('job'),
      type: 'job',
      job,
      size: 48,
      label: '',
      labelColor: '#ffffff',
    } as JobObject);
  };

  const addWaymark = (waymark: typeof WAYMARKS[number]) => {
    addObject({
      ...makeBase('waymark'),
      type: 'waymark',
      waymark,
      size: 40,
    } as WaymarkObject);
  };

  const addAoe = (kind: 'circle' | 'cone' | 'rect' | 'donut') => {
    const base = makeBase(`aoe_${kind}` as BoardObject['type']);
    if (kind === 'circle') addObject({ ...base, type: 'aoe_circle', radius: 80, color: '#ff000055', strokeColor: '#ff0000' } as AoeCircleObject);
    else if (kind === 'cone') addObject({ ...base, type: 'aoe_cone', radius: 120, angle: 90, color: '#ff880055', strokeColor: '#ff8800' } as AoeConeObject);
    else if (kind === 'rect') addObject({ ...base, type: 'aoe_rect', width: 80, height: 160, color: '#ff000055', strokeColor: '#ff0000' } as AoeRectObject);
    else addObject({ ...base, type: 'aoe_donut', innerRadius: 60, outerRadius: 160, color: '#ff000055', strokeColor: '#ff0000' } as AoeDonutObject);
  };

  const addMarker = (kind: MarkerObject['kind']) => {
    addObject({ ...makeBase('marker'), type: 'marker', kind, size: 36, color: '#ffffff' } as MarkerObject);
  };

  const addRoleMarker = (role: RoleLabel) => {
    addObject({ ...makeBase('role_marker'), type: 'role_marker', role, size: 40 } as RoleMarkerObject);
  };

  const addEnemy = () => {
    addObject({ ...makeBase('enemy'), type: 'enemy', size: 56, color: '#cc3300' } as EnemyObject);
  };

  const addArrow = () => {
    addObject({ ...makeBase('arrow'), type: 'arrow', endX: CANVAS_CENTER + 80, endY: CANVAS_CENTER, color: '#ffffff', strokeWidth: 3 } as ArrowObject);
  };

  const addLine = () => {
    addObject({ ...makeBase('line'), type: 'line', endX: CANVAS_CENTER + 80, endY: CANVAS_CENTER, color: '#ffffff', strokeWidth: 3 } as LineObject);
  };

  const addText = () => {
    addObject({ ...makeBase('text'), type: 'text', text: 'テキスト', fontSize: 18, color: '#ffffff', bold: false } as TextObject);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      const img = new window.Image();
      img.onload = () => {
        const maxSize = 200;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        addObject({
          ...makeBase('image'),
          type: 'image',
          dataUrl,
          width: img.width * scale,
          height: img.height * scale,
        } as ImageObject);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="toolbar">
      <section>
        <h3>アリーナ</h3>
        <div className="toolbar-row">
          {(['circle', 'square', 'none'] as ArenaType[]).map((t) => (
            <button
              key={t}
              className={board.arenaType === t ? 'arena-btn active' : 'arena-btn'}
              onClick={() => setArenaType(t)}
            >
              {t === 'circle' ? '円形' : t === 'square' ? '四角' : 'なし'}
            </button>
          ))}
        </div>
        <div className="color-row">
          <label className="color-label">
            <span>キャンバス</span>
            <input type="color" value={board.canvasBgColor ?? '#1a1a2e'} onChange={(e) => setCanvasBgColor(e.target.value)} />
          </label>
          {board.arenaType !== 'none' && (
            <label className="color-label">
              <span>アリーナ</span>
              <input type="color" value={board.arenaColor ?? '#2a2a3e'} onChange={(e) => setArenaColor(e.target.value)} />
            </label>
          )}
        </div>
      </section>

      <section>
        <h3>ジョブ</h3>
        <div className="toolbar-grid">
          {JOBS.map((job) => (
            <button key={job} className="icon-btn" title={job} onClick={() => addJob(job)}>
              <img src={`/icons/jobs/${job}.png`} alt={job} width={32} height={32} />
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>ウェイマーク</h3>
        <div className="toolbar-row">
          {WAYMARKS.map((w) => (
            <button
              key={w}
              className={/^[1234]$/.test(w) ? 'waymark-btn square' : 'waymark-btn'}
              onClick={() => addWaymark(w)}
            >
              {w}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>ロールマーカー</h3>
        <div className="toolbar-row">
          {TANK_ROLES.map((r) => (
            <button key={r} className="role-btn tank" onClick={() => addRoleMarker(r)}>{r}</button>
          ))}
        </div>
        <div className="toolbar-row" style={{ marginTop: 4 }}>
          {HEALER_ROLES.map((r) => (
            <button key={r} className="role-btn healer" onClick={() => addRoleMarker(r)}>{r}</button>
          ))}
        </div>
        <div className="toolbar-row" style={{ marginTop: 4 }}>
          {DPS_ROLES.map((r) => (
            <button key={r} className="role-btn dps" style={{ background: ROLE_COLORS[r] }} onClick={() => addRoleMarker(r)}>{r}</button>
          ))}
        </div>
      </section>

      <section>
        <h3>AoE</h3>
        <div className="toolbar-row">
          <button onClick={() => addAoe('circle')}>円形</button>
          <button onClick={() => addAoe('cone')}>扇形</button>
          <button onClick={() => addAoe('rect')}>矩形</button>
          <button onClick={() => addAoe('donut')}>ドーナツ</button>
        </div>
      </section>

      <section>
        <h3>マーカー</h3>
        <div className="toolbar-row">
          <button onClick={() => addMarker('stack')}>頭割り</button>
          <button onClick={() => addMarker('spread')}>散開</button>
          <button onClick={() => addMarker('target')}>対象</button>
          <button onClick={() => addMarker('ignore')}>無視</button>
        </div>
      </section>

      <section>
        <h3>その他</h3>
        <div className="toolbar-row">
          <button onClick={addArrow}>矢印</button>
          <button onClick={addLine}>直線</button>
          <button onClick={addText}>テキスト</button>
          <button className="enemy-btn" onClick={addEnemy}>敵</button>
        </div>
        <div className="toolbar-row" style={{ marginTop: 4 }}>
          <button onClick={() => imageInputRef.current?.click()}>📷 画像</button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageUpload}
          />
        </div>
      </section>
    </div>
  );
}
