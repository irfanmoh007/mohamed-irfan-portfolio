'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, MotionValue } from 'framer-motion';

const SHUFFLE_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

interface RevealWordProps {
  word: string;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  reduceMotion: boolean;
}

const RevealWord: React.FC<RevealWordProps> = React.memo(({ word, index, total, scrollYProgress, reduceMotion }) => {
  const start = (index / Math.max(total - 1, 1)) * 0.9;
  const end = start + 0.1;
  const displayWord = useTransform(scrollYProgress, (progress) => {
    const frame = Math.floor(Math.max(0, (progress - start) / (end - start)) * 6);
    if (frame >= 6) return word;

    return word.replace(/[A-Za-z0-9]/g, (character, position) => {
      if (position / word.length < frame / 6) return character;

      const scrambled = SHUFFLE_CHARS[(index * 17 + position * 11 + frame * 7) % SHUFFLE_CHARS.length];
      return character === character.toLowerCase() ? scrambled.toLowerCase() : scrambled;
    });
  });

  const filter = useTransform(scrollYProgress, (progress) => {
    const reveal = Math.min(1, Math.max(0, (progress - start) / (end - start)));
    const blur = Math.round(4 * (1 - reveal) * 4) / 4;
    return blur > 0 ? `blur(${blur}px)` : 'none';
  });

  const opacity = useTransform(scrollYProgress, [start, start + (end - start) * 0.45], [0.2, 1]);

  if (reduceMotion) return <span>{word}</span>;

  return (
    <span className="relative inline-block">
      <span className="opacity-0">{word}</span>
      <motion.span aria-hidden="true" style={{ filter, opacity }} className="pointer-events-none absolute inset-0 overflow-hidden whitespace-nowrap select-none">
        {displayWord}
      </motion.span>
    </span>
  );
});
RevealWord.displayName = 'RevealWord';

export const AboutMe = React.forwardRef<HTMLElement, {}>((props, ref) => {
  const textRef = useRef<HTMLDivElement>(null);

  // Track the paragraphs through the lower part of the viewport.
  const { scrollYProgress } = useScroll({
    target: textRef,
    offset: ["start 0.97", "end 0.84"]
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
      ref={ref}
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
      <div ref={textRef} className="w-full md:w-[90%] z-10 flex flex-col gap-6 md:gap-8 select-text text-left">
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
