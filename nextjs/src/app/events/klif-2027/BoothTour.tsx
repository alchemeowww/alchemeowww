'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styles from './BoothTour.module.css';

const canvas = { width: 1600, height: 1600 };
const assetPath = '/images/events/klif-2027/booth-tour/images';
const directions = {
  up: [0, 8],
  drop: [0, -10],
  left: [-8, 0],
  right: [8, 0],
  fade: [0, 0],
  pop: [0, 0],
};

const layers = [
  ['01_Background.webp', 'Booth background', 'fade'],
  ['02_Side.webp', 'Side panels', 'fade'],
  ['03_Backdrop.webp', 'Board game backdrop', 'fade'],
  ['04_garland.webp', 'Garland', 'drop'],
  ['05Lamp.webp', 'Hanging lights', 'drop'],
  ['06_Logo.webp', 'Logo', 'pop'],
  ['07_bag1.webp', 'Tote bag 1', 'right'],
  ['08_bag2.webp', 'Tote bag 2', 'right'],
  ['09_bag3.webp', 'Tote bag 3', 'right'],
  ['10_print.webp', 'A4 Art prints', 'left'],
  ['11_table.webp', 'Booth table', 'up'],
  ['12_tablecloth.webp', 'Tablecloth', 'up'],
  ['13_banner.webp', 'Booth Banner', 'left'],
  ['14_rack1.webp', 'NFC Wooden Card Holder', 'up'],
  ['15_map.webp', 'Board game map', 'up'],
  ['16_board.webp', 'NFC Keychain', 'up'],
  ['17_rack2.webp', 'Interactive Keychain', 'up'],
  ['18_rack3.webp', 'Stickers', 'up'],
  ['19_gacha.webp', 'Gacha stand', 'up'],
] as const satisfies readonly [
  file: string, title: string, direction: keyof typeof directions,
][];

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const step = 1 / (layers.length + 0.6);

export default function BoothTour() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('The completed booth');

  useEffect(() => {
    const trackElement = track.current;
    const stageElement = stage.current;
    const artwork = art.current;
    const bar = progressBar.current;
    if (!trackElement || !stageElement || !artwork || !bar) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const images = artwork.querySelectorAll('img');
    let frame: number | null = null;
    let lastProgress: number | null = null;
    let lastLabel = 'The completed booth';

    const render = () => {
      frame = null;
      if (motion.matches) return;

      const bounds = trackElement.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stageElement).top);
      const distance = bounds.height - stageElement.offsetHeight;
      const progress = clamp((top - bounds.top) / distance);
      if (progress === lastProgress) return;
      lastProgress = progress;

      let nextLabel = 'Scroll to build the booth';
      layers.forEach(([, title, direction], index) => {
        const time = clamp((progress - index * step) / (step * 1.1));
        const eased = 1 - (1 - time) ** 3;
        const [dx, dy] = directions[direction];
        const scale = direction === 'pop' ? 0.6 + 0.4 * eased : direction === 'fade' ? 0.97 + 0.03 * eased : 1;
        images[index].style.opacity = `${eased}`;
        images[index].style.transform = `translate(${dx * (1 - eased)}%, ${dy * (1 - eased)}%) scale(${scale})`;
        if (time > 0) nextLabel = title;
      });

      if (progress === 1) nextLabel = 'The completed booth';
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setLabel(nextLabel);
      }
      bar.style.transform = `scaleX(${progress})`;
    };

    const scheduleRender = () => {
      if (!motion.matches && frame === null) frame = requestAnimationFrame(render);
    };

    const updateMotion = () => {
      if (motion.matches) {
        delete trackElement.dataset.animated;
        images.forEach((image) => {
          image.style.removeProperty('opacity');
          image.style.removeProperty('transform');
        });
        lastProgress = null;
        lastLabel = 'The completed booth';
        setLabel(lastLabel);
      } else {
        trackElement.dataset.animated = 'true';
        scheduleRender();
      }
    };

    updateMotion();
    window.addEventListener('scroll', scheduleRender, { passive: true });
    window.addEventListener('resize', scheduleRender);
    motion.addEventListener('change', updateMotion);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleRender);
      window.removeEventListener('resize', scheduleRender);
      motion.removeEventListener('change', updateMotion);
    };
  }, []);

  return (
    <section aria-labelledby="booth-tour-title">
      <header className={`mx-auto flex max-w-3xl flex-col items-center text-center ${styles.introHeader}`}>
        <Image
          src={`${assetPath}/c-klif.webp`}
          alt="Kuala Lumpur Illustration Fair logo"
          width={1080}
          height={951}
          priority
          className="h-auto w-20 md:w-32"
        />

        <h1 className="font-rye text-4xl leading-tight text-dark-brown md:text-5xl">
          Kuala Lumpur Illustration Fair 2027 Plan
        </h1>

        <dl className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-brown/15 bg-white/60 px-4 py-3">
            <dt className="font-play text-xs uppercase tracking-widest text-brown/70">Date</dt>
            <dd className="mt-1 font-rye text-lg text-dark-brown">30 April to 2 May 2027</dd>
          </div>
          <div className="rounded-xl border border-brown/15 bg-white/60 px-4 py-3">
            <dt className="font-play text-xs uppercase tracking-widest text-brown/70">Venue</dt>
            <dd className="mt-1 font-rye text-lg text-dark-brown">
              GMBB / LaLaport <br/>Bukit Bintang Kuala Lumpur
            </dd>
          </div>
        </dl>

        <div className="flex flex-col items-center gap-3">
          <h2 id="booth-tour-title" className="font-rye text-2xl text-dark-brown">Explore the booth</h2>
          <p className="font-play text-brown/80">See how the backdrop, displays, and merchandise fit together.</p>
          <div className={styles.scrollCue}>
            <span>Scroll to explore</span>
            <span aria-hidden="true" className={styles.scrollArrow}>↓</span>
          </div>
        </div>
      </header>

      <div ref={track} className={styles.track}>
        <figure ref={stage} className={styles.stage}>
          <div
            ref={art}
            className={styles.art}
            style={{ aspectRatio: `${canvas.width} / ${canvas.height}` }}
            role="img"
            aria-label="Booth plan with side panels, a leafy board game backdrop, hanging lights and logo. Art prints and a gacha stand are on the left, tote bags hang on the right, and display racks and a board game map sit on the table."
          >
            {layers.map(([file]) => (
              <Image
                key={file}
                src={`${assetPath}/optimized/${file}`}
                alt=""
                width={canvas.width}
                height={canvas.height}
                sizes="(max-width: 768px) 100vw, 100vh"
                loading="lazy"
                draggable={false}
              />
            ))}
          </div>
          <figcaption className="w-full max-w-2xl text-center font-play text-brown">
            <p className="min-h-6 text-lg">{label}</p>
            <div className={styles.progress} aria-hidden="true">
              <div ref={progressBar} className="h-full origin-left bg-accent" style={{ transform: 'scaleX(0)' }} />
            </div>
          </figcaption>
        </figure>
      </div>

      <p className="pt-6 text-center font-play text-brown/80">
        That&apos;s the whole booth! See more of the planned merchandise below.
      </p>
    </section>
  );
}
