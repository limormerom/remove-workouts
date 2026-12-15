import { useEffect } from 'react';
import { BrandHeader, ClassName } from '../components/common.jsx';
import { classesByDate, dayHeading, formatHour } from '../lib/workouts.js';
import { enterFullscreen } from '../lib/device.js';

export default function Home({ classes }) {
  useEffect(() => { document.title = 'RE MOVE – Workouts'; }, []);

  return (
    <>
      <BrandHeader />
      <div className="page">
        {!classes.length && <p className="notice">No upcoming classes.</p>}
        {classesByDate(classes).map((group, g) => (
          <section className="day" key={`${g}:${group.key}`}>
            <h2 className="day-heading">{dayHeading(group.key)}</h2>
            <div className="list">
              {group.items.map(({ cls, i }) => (
                <a className="card class-card" href={`#/class/${i}`} onClick={enterFullscreen} key={i}>
                  <div>
                    {formatHour(cls) && <div className="when">{formatHour(cls)}</div>}
                    <div className="name"><ClassName cls={cls} /></div>
                  </div>
                  <span className="arrow" aria-hidden="true">→</span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
