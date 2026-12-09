// Vidéo de test de 5 secondes : vérifie le moteur, les polices et l'export.
import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type VideoTestProps = { encodeur: string };

const OR = '#E8B64C';
const BLEU = '#4FA3FF';
const ROUGE = '#E0412F';

const TraitsDeVitesse: React.FC<{ debut: number }> = ({ debut }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame - debut;
  if (t < 0) return null;
  const opacite = interpolate(t, [0, 4, 20, 30], [0, 0.9, 0.9, 0], { extrapolateRight: 'clamp' });
  const cx = width / 2;
  const cy = height / 2;
  const traits = Array.from({ length: 48 }, (_, i) => {
    const angle = (i / 48) * Math.PI * 2 + (i % 3) * 0.04;
    const r1 = 380 + ((i * 37) % 120) - t * 6;
    const r2 = 1400;
    return (
      <line
        key={i}
        x1={cx + Math.cos(angle) * r1}
        y1={cy + Math.sin(angle) * r1}
        x2={cx + Math.cos(angle) * r2}
        y2={cy + Math.sin(angle) * r2}
        stroke={BLEU}
        strokeWidth={4 + (i % 4) * 3}
        strokeLinecap="round"
      />
    );
  });
  return (
    <AbsoluteFill style={{ opacity: opacite }}>
      <svg width={width} height={height}>{traits}</svg>
    </AbsoluteFill>
  );
};

export const VideoTest: React.FC<VideoTestProps> = ({ encodeur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame: frame - 5, fps, config: { damping: 9, stiffness: 140 } });
  const narration = interpolate(frame, [30, 45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tampon = spring({ frame: frame - 75, fps, config: { damping: 12, stiffness: 220 } });
  const choc = frame >= 75 && frame < 81 ? Math.sin(frame * 3) * 10 : 0;
  const infos = interpolate(frame, [100, 115], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #1d2a4a 0%, #0b0f1c 70%)', transform: `translate(${choc}px, ${choc / 2}px)` }}>
      <TraitsDeVitesse debut={5} />

      <AbsoluteFill style={{ alignItems: 'center', top: 620 }}>
        <div
          style={{
            fontFamily: 'Montserrat',
            fontWeight: 900,
            fontStyle: 'italic',
            fontSize: 132,
            color: OR,
            letterSpacing: 2,
            transform: `scale(${pop})`,
            textShadow: '0 6px 0 #00000080',
          }}
        >
          SOCLE PRÊT
        </div>
        <div
          style={{
            fontFamily: 'Lora',
            fontStyle: 'italic',
            fontSize: 58,
            color: '#F4EFE6',
            marginTop: 40,
            opacity: narration,
            textAlign: 'center',
            maxWidth: 860,
          }}
        >
          Ton logiciel de montage <span style={{ color: BLEU }}>fonctionne</span>.
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ alignItems: 'center', top: 1060 }}>
        <div
          style={{
            fontFamily: 'Bangers',
            fontSize: 120,
            color: ROUGE,
            border: `10px solid ${ROUGE}`,
            borderRadius: 18,
            padding: '6px 40px',
            transform: `rotate(-10deg) scale(${interpolate(tampon, [0, 1], [2.4, 1])})`,
            opacity: frame >= 75 ? 1 : 0,
            letterSpacing: 6,
          }}
        >
          TEST OK
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ alignItems: 'center', top: 1320, opacity: infos }}>
        <div style={{ fontFamily: 'Inter', fontSize: 34, color: '#AEB7CC' }}>
          1080 × 1920 · 30 i/s · encodage : {encodeur}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
