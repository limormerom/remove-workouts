import { useEffect, useRef } from 'react';
import { BrandHeader, ClassName, Options, PartMeta, When } from '../components/common.jsx';
import { partInfo } from '../lib/workouts.js';
import { enterFullscreen, fitText } from '../lib/device.js';

// Landscape screens (TV and phones held sideways) show a class's parts side by
// side, filling the screen.
const tvLayout = window.matchMedia('(orientation: landscape)');

export default function ClassPage({ cls, index }) {
  const gridRef = useRef(null);

  useEffect(() => {
    document.title = `RE MOVE – ${cls.name}`;
    window.scrollTo(0, 0);
  }, [cls]);

  // In the TV layout, make the exercise text as large as possible, using the
  // same size in every part so the screen looks even.
  useEffect(() => {
    const bodies = [...gridRef.current.querySelectorAll('.card-body')];
    const fitAll = () => {
      const contents = bodies.map((b) => b.firstElementChild);
      if (!tvLayout.matches) {
        contents.forEach((x) => { x.style.fontSize = ''; x.style.flexDirection = ''; });
        return;
      }
      const size = Math.min(...bodies.map((b) => fitText(b, ['column'])));
      contents.forEach((x) => { x.style.fontSize = `${size}px`; });
    };
    let alive = true;
    window.addEventListener('resize', fitAll);
    const raf = requestAnimationFrame(fitAll);
    document.fonts?.ready.then(() => alive && fitAll());
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fitAll);
    };
  }, [cls]);

  return (
    <div className="class-screen">
      <BrandHeader />
      <div className="page class-page">
        <a className="back" href="#/">← All classes</a>
        <h1 className="class-title"><ClassName cls={cls} /></h1>
        <When cls={cls} />
        <div className="list parts-grid" ref={gridRef}>
          {cls.parts.map((part, p) => {
            const info = partInfo(part);
            const content = (
              <>
                <div className="part-head">
                  <span className="part-label">{part.label}</span>
                  <PartMeta part={part} info={info} />
                </div>
                <div className="card-body"><Options options={info.options} /></div>
              </>
            );
            // Parts without times have no timer page, so they aren't links.
            return info.untimed
              ? <div className="card part-card" key={p}>{content}</div>
              : <a className="card part-card" href={`#/class/${index}/part/${p}`} onClick={enterFullscreen} key={p}>{content}</a>;
          })}
        </div>
      </div>
    </div>
  );
}
