import { useBoardStore } from '../../store/boardStore';
import type { BoardObject, JobObject, WaymarkObject, AoeCircleObject, AoeConeObject, AoeRectObject, AoeDonutObject, MarkerObject, ArrowObject, TextObject } from '../../types';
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

function makeBase(_type: BoardObject['type']): Pick<BoardObject, 'id' | 'x' | 'y' | 'rotation' | 'opacity' | 'locked'> {
  return {
    id: crypto.randomUUID(),
    x: CANVAS_CENTER,
    y: CANVAS_CENTER,
    rotation: 0,
    opacity: 0.8,
    locked: false,
  };
}

export function Toolbar() {
  const { addObject } = useBoardStore();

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

  const addArrow = () => {
    addObject({ ...makeBase('arrow'), type: 'arrow', endX: CANVAS_CENTER + 80, endY: CANVAS_CENTER, color: '#ffffff', strokeWidth: 3 } as ArrowObject);
  };

  const addText = () => {
    addObject({ ...makeBase('text'), type: 'text', text: 'テキスト', fontSize: 18, color: '#ffffff', bold: false } as TextObject);
  };

  return (
    <div className="toolbar">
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
            <button key={w} className="waymark-btn" onClick={() => addWaymark(w)}>{w}</button>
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
          <button onClick={addText}>テキスト</button>
        </div>
      </section>
    </div>
  );
}
