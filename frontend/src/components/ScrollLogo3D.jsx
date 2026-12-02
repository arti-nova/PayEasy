import { useEffect, useRef } from "react";
import "./ScrollLogo3D.css";

const LAYERS = 14; // more layers = thicker model
const GAP = 5;     // px between layers

export default function ScrollLogo3D({ src = "/logo.gif" }) {
  const modelRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scrollTop = 0, mx = 0, my = 0;
    let rotX = 0, rotY = 0, shift = 0, scale = 1, raf;

    // capture phase catches scroll from any element (your .main-content)
    const onScroll = (e) => {
      const el = e.target === document ? document.scrollingElement : e.target;
      if (!el || typeof el.scrollTop !== "number") return;
      if (el.closest && el.closest(".sidebar")) return;
      scrollTop = el.scrollTop;
    };

    const onMouse = (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };

    const tick = () => {
      const tY = scrollTop * 0.25 + mx * 20;               // spin speed
      const tX = Math.sin(scrollTop * 0.003) * 30 - my * 20; // tilt
      const tShift = Math.sin(scrollTop * 0.002) * 60;     // drift up/down
      const tScale = 1 + Math.sin(scrollTop * 0.0015) * 0.12; // zoom in/out

      rotY += (tY - rotY) * 0.07;
      rotX += (tX - rotX) * 0.07;
      shift += (tShift - shift) * 0.07;
      scale += (tScale - scale) * 0.07;

      if (modelRef.current) {
        modelRef.current.style.transform =
          `translateY(${shift}px) scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("mousemove", onMouse);
    if (!reduceMotion) tick();

    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("mousemove", onMouse);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="slogo-scene" aria-hidden="true">
      <div className="slogo-model" ref={modelRef}>
        {Array.from({ length: LAYERS }).map((_, i) => {
          const z = (i - (LAYERS - 1) / 2) * GAP;
          const isFace = i === 0 || i === LAYERS - 1;
          return (
            <img
              key={i}
              src={src}
              alt=""
              draggable="false"
              className={`slogo-layer ${isFace ? "" : "edge"}`}
              style={{ transform: `translateZ(${z}px)` }}
            />
          );
        })}
      </div>
    </div>
  );
}