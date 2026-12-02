'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, MotionValue } from 'framer-motion';

interface RevealWordProps {
  word: string;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  reduceMotion: boolean;
}

const RevealWord: React.FC<RevealWordProps> = React.memo(({ word, index, total, scrollYProgress, reduceMotion }) => {
  const start = 0.08 + (index / total) * 0.46;
  const end = start + 0.33;
  const midpoint = (start + end) / 2;
  const opacity = useTransform(
    scrollYProgress,
    [start, midpoint, end],
    [0.5, 0.75, 1]
  );

  const blur = useTransform(scrollYProgress, [start, midpoint, end], [6, 3, 0]);
  const filter = useTransform(blur, (value) => value > 0 ? `blur(${value}px)` : 'none');

  return (
    <motion.span style={reduceMotion ? undefined : { opacity, filter }}>
      {word}
    </motion.span>
  );
});
RevealWord.displayName = 'RevealWord';

export const AboutMe = React.forwardRef<HTMLElement, {}>((props, ref) => {
  const containerRef = useRef<HTMLElement>(null);

  // useScroll tracks scroll progress over the entire section container block
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  const reduceMotion = useReducedMotion() ?? false;

  const paragraphs = [
    "I’m Mohamed Irfan, a CyberSecurity graduate from Chennai and a Cybersecurity Intern at Ramboll India. I started out designing and building websites, and I still enjoy that work. Cybersecurity drew me in because I wanted to understand what happens under the hood, how things break, and what evidence they leave behind.",

    "At Ramboll, I work on Windows endpoint security and data loss prevention. I’ve helped with the move from BeyondTrust to Microsoft Intune, worked with Endpoint Privilege Management and App Control for Business, and troubleshoot policy issues. I’ve also tested, and monitored Microsoft Purview data loss prevention policies in production.",

    "Outside work, I build labs to see how security tools behave in practice. My SOC Automation Lab connects Wazuh, Shuffle, and TheHive to turn detections into cases for investigation. In another lab, I used Splunk to trace a simulated intrusion across more than 3,700 events. For my capstone, I built SmartCSPM, an agentless tool that scans AWS environments for misconfigurations and maps findings to CIS Benchmark controls. I’ve completed Microsoft SC-900 and TryHackMe SOC Level 1 and I'm ranked as TryHackMe's Top 1%, and I’m currently working toward CEH."
  ];

  // Pre-calculate global word indices across all paragraphs to ensure unified scroll mapping
  let globalWordCount = 0;
  const structuredParagraphs = paragraphs.map((pText) => {
    const words = pText.split(' ');
    const mappedWords = words.map((word) => {
      const index = globalWordCount;
      globalWordCount++;
      return { word, index };
    });
    return mappedWords;
  });

  return (
    <section 
      id="about"
      ref={(node) => {
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLElement | null>).current = node;
        }
        (containerRef as React.MutableRefObject<HTMLElement | null>).current = node;
      }} 
      className="about-me-section relative w-full min-h-[105vh] py-[16vh] px-[5vw] flex flex-col justify-center items-center bg-[var(--color-accent-rust)] z-10 overflow-hidden rounded-[32px] md:rounded-[60px]"
    >
      {/* Background Grids (Black grid lines for high contrast on orange) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute inset-y-0 left-[5vw] w-[1px] bg-black/30" />
        <div className="absolute inset-y-0 right-[5vw] w-[1px] bg-black/30" />
      </div>

      {/* Header Label / About Me Title */}
      <div className="z-10 flex flex-col items-center gap-2 mb-[6vh] select-none">
        <h2 className="font-display font-black text-[clamp(2.5rem,6vw,4.5rem)] text-[#08090c] tracking-tight">
          About Me
        </h2>
      </div>

      {/* Centered card panel with left-aligned, naturally wrapped paragraphs */}
      <div className="w-full md:w-[90%] z-10 flex flex-col gap-6 md:gap-8 select-text text-left">
        {structuredParagraphs.map((wordsArray, pIdx) => (
          <p 
            key={pIdx}
            className="font-display font-bold text-[clamp(1.1rem,2.2vw,1.55rem)] leading-relaxed text-[#08090c] tracking-tight"
          >
            {wordsArray.map(({ word, index }) => (
              <React.Fragment key={index}>
                <RevealWord 
                  word={word}
                  index={index}
                  total={globalWordCount}
                  scrollYProgress={smoothProgress}
                  reduceMotion={reduceMotion}
                />
                {' '}
              </React.Fragment>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
});
AboutMe.displayName = "AboutMe";
