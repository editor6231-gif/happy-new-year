import { motion } from 'framer-motion';
import styles from './KeepsakeBox3D.module.css';

export type Box3DPhase = 'dropping' | 'box-idle' | 'opening' | 'envelope-idle';

interface KeepsakeBox3DProps {
  phase: Box3DPhase;
  prefersReduced: boolean;
  showFlecks: boolean;
  onOpen: () => void;
}

const CONFETTI_FLECKS = [
  { x: -96, y: -112, r: -42, w: 6, h: 4, c: '#C6BDF0', d: 0.04 },
  { x: -64, y: -146, r: 28, w: 5, h: 5, c: '#F2C4CF', d: 0.08 },
  { x: -24, y: -162, r: -18, w: 7, h: 3.5, c: '#AAB8ED', d: 0.02 },
  { x: 18, y: -158, r: 48, w: 5, h: 4, c: '#E99AB9', d: 0.06 },
  { x: 66, y: -138, r: -34, w: 6, h: 4, c: '#FAF8FC', d: 0.03 },
  { x: 102, y: -102, r: 54, w: 5, h: 4.5, c: '#C6BDF0', d: 0.07 },
  { x: -116, y: -62, r: 62, w: 5, h: 3.5, c: '#E99AB9', d: 0.09 },
  { x: 118, y: -56, r: -52, w: 6, h: 3.5, c: '#AAB8ED', d: 0.05 },
  { x: -48, y: -96, r: 24, w: 4.5, h: 4.5, c: '#FAF8FC', d: 0.1 },
  { x: 46, y: -92, r: -26, w: 4.5, h: 4.5, c: '#F2C4CF', d: 0.09 },
  { x: -82, y: -124, r: 16, w: 4, h: 4, c: '#AAB8ED', d: 0.12 },
  { x: 84, y: -118, r: -20, w: 4, h: 4, c: '#E99AB9', d: 0.11 },
];

export function KeepsakeBox3D({
  phase,
  prefersReduced,
  showFlecks,
  onOpen,
}: KeepsakeBox3DProps) {
  const isOpen = phase === 'opening' || phase === 'envelope-idle';
  const isSettledBack = phase === 'envelope-idle';

  return (
    <button
      type="button"
      className={styles.cameraRig}
      onClick={onOpen}
      disabled={phase !== 'box-idle'}
      aria-label="Open keepsake gift box"
    >
      {/* Dynamic ground contact shadow synced to box Y height (flat plane outside preserve-3d) */}
      <motion.div
        className={styles.shadowPlane}
        aria-hidden="true"
        initial={
          prefersReduced
            ? { scale: 1, opacity: 0.76 }
            : { scale: 1.5, opacity: 0.12 }
        }
        animate={
          phase === 'dropping'
            ? {
                scale: [1.5, 0.94, 1.06, 1],
                opacity: [0.12, 0.86, 0.64, 0.76],
              }
            : phase === 'box-idle'
              ? {
                  scale: prefersReduced ? 1 : [1, 0.95, 1],
                  opacity: prefersReduced ? 0.76 : [0.76, 0.66, 0.76],
                }
              : phase === 'opening'
                ? { scale: 1.06, opacity: 0.56 }
                : { scale: 0.82, opacity: 0 }
        }
        transition={
          phase === 'dropping'
            ? {
                duration: 0.9,
                times: [0, 0.58, 0.8, 1],
                ease: [0.22, 1, 0.36, 1],
              }
            : phase === 'box-idle'
              ? {
                  duration: 4.2,
                  repeat: prefersReduced ? 0 : Infinity,
                  ease: 'easeInOut',
                }
              : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
      />

      {/* Soft diffused periwinkle-blush bloom from open cavity */}
      <motion.div
        className={styles.cavityBloom}
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.55 }}
        animate={
          phase === 'opening'
            ? { opacity: 0.95, scale: 1.25, y: -18 }
            : isSettledBack
              ? { opacity: 0, scale: 1.1, y: -32 }
              : { opacity: 0, scale: 0.55, y: 0 }
        }
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* True 6-sided CSS 3D Box Pivot (NO overflow:hidden / filter / opacity<1 on pivot!) */}
      <motion.div
        className={styles.boxPivot}
        aria-hidden="true"
        initial={
          prefersReduced
            ? { y: 0, rotateX: -22, rotateY: -32, rotateZ: 0, scale: 1 }
            : { y: -320, rotateX: -36, rotateY: -54, rotateZ: -8, scale: 0.94 }
        }
        animate={
          phase === 'dropping'
            ? {
                y: [-320, 4, -14, 0],
                rotateX: [-36, -20, -24, -22],
                rotateY: [-54, -30, -33, -32],
                rotateZ: [-8, 1.2, -0.5, 0],
                scale: [0.94, 1.03, 0.99, 1],
              }
            : phase === 'box-idle'
              ? {
                  y: prefersReduced ? 0 : [0, -5, 0],
                  rotateX: -22,
                  rotateY: prefersReduced ? -32 : [-32, -30.2, -32],
                  rotateZ: 0,
                  scale: 1,
                }
              : phase === 'opening'
                ? {
                    y: [0, 8, 22],
                    rotateX: -26,
                    rotateY: -28,
                    rotateZ: 0,
                    scale: [1, 0.96, 1],
                  }
                : {
                    y: 72,
                    rotateX: -28,
                    rotateY: -26,
                    rotateZ: 0,
                    scale: 0.84,
                  }
        }
        transition={
          phase === 'dropping'
            ? {
                duration: 0.9,
                times: [0, 0.58, 0.8, 1],
                ease: [0.22, 1, 0.36, 1],
              }
            : phase === 'box-idle'
              ? {
                  duration: 4.2,
                  repeat: prefersReduced ? 0 : Infinity,
                  ease: 'easeInOut',
                }
              : phase === 'opening'
                ? { duration: 0.52, ease: [0.22, 1, 0.36, 1] }
                : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
        }
      >
        {/* Base: 5 Outer Matte Walls + Deep Hollow Interior Cavity */}
        <div className={styles.baseGroup}>
          {/* Inner Hollow Cavity */}
          <div className={styles.innerFloor} />
          <div className={styles.innerBack} />
          <div className={styles.innerFront} />
          <div className={styles.innerLeft} />
          <div className={styles.innerRight} />

          {/* 5 Outer Matte Cardstock Faces */}
          <div className={`${styles.paperFace} ${styles.baseFront}`}>
            <div className={`${styles.lidSeamBand} ${isOpen ? styles.lidSeamHidden : ''}`} />
            <motion.div
              className={styles.sleeveBaseFront}
              animate={isOpen ? { y: 18, opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className={`${styles.paperFace} ${styles.baseBack}`}>
            <motion.div
              className={styles.sleeveBaseBack}
              animate={isOpen ? { y: 18, opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className={`${styles.paperFace} ${styles.baseRight}`}>
            <div className={`${styles.lidSeamBand} ${isOpen ? styles.lidSeamHidden : ''}`} />
          </div>
          <div className={`${styles.paperFace} ${styles.baseLeft}`}>
            <div className={`${styles.lidSeamBand} ${isOpen ? styles.lidSeamHidden : ''}`} />
          </div>
          <div className={`${styles.paperFace} ${styles.baseBottom}`} />
        </div>

        {/* Separate Liftable 3D Lid with thumb-notch cutouts & matte lavender sleeve */}
        <motion.div
          className={styles.lidGroup}
          initial={{ y: 0, z: 0, rotateX: 0, rotateZ: 0 }}
          animate={
            isOpen
              ? { y: -220, z: -32, rotateX: 22, rotateZ: -11 }
              : { y: 0, z: 0, rotateX: 0, rotateZ: 0 }
          }
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className={`${styles.paperFace} ${styles.lidTop}`}
            animate={{ opacity: isOpen ? 0 : 1 }}
            transition={{ duration: 0.22, delay: isOpen ? 0.5 : 0 }}
          >
            <span className={styles.debossedYear}>2027</span>
            <motion.div
              className={styles.sleeveLidTop}
              animate={isOpen ? { y: -24, opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>

          <motion.div
            className={`${styles.paperFace} ${styles.lidFront}`}
            animate={{ opacity: isOpen ? 0 : 1 }}
            transition={{ duration: 0.22, delay: isOpen ? 0.5 : 0 }}
          >
            <motion.div
              className={styles.sleeveLidFront}
              animate={isOpen ? { y: -24, opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>

          <motion.div
            className={`${styles.paperFace} ${styles.lidBack}`}
            animate={{ opacity: isOpen ? 0 : 1 }}
            transition={{ duration: 0.22, delay: isOpen ? 0.5 : 0 }}
          >
            <motion.div
              className={styles.sleeveLidBack}
              animate={isOpen ? { y: -24, opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>

          <motion.div
            className={`${styles.paperFace} ${styles.lidRight}`}
            animate={{ opacity: isOpen ? 0 : 1 }}
            transition={{ duration: 0.22, delay: isOpen ? 0.5 : 0 }}
          />
          <motion.div
            className={`${styles.paperFace} ${styles.lidLeft}`}
            animate={{ opacity: isOpen ? 0 : 1 }}
            transition={{ duration: 0.22, delay: isOpen ? 0.5 : 0 }}
          />
        </motion.div>
      </motion.div>

      {/* Restrained matte pastel paper flecks on opening */}
      {showFlecks && (
        <div className={styles.fleckLayer} aria-hidden="true">
          {CONFETTI_FLECKS.map((f, i) => (
            <motion.span
              key={i}
              className={styles.fleck}
              style={{
                width: f.w,
                height: f.h,
                backgroundColor: f.c,
              }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
              animate={{
                x: f.x,
                y: f.y,
                opacity: [0, 0.9, 0.72, 0],
                scale: [0.4, 1, 0.9],
                rotate: f.r,
              }}
              transition={{
                duration: 1.05,
                delay: f.d,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          ))}
        </div>
      )}
    </button>
  );
}
