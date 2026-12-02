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
  const start = (index / Math.max(total - 1, 1)) * 0.55;
  const end = start + 0.45;
  const focus = useTransform(scrollYProgress, [start, end], [0, 1], {
    ease: (progress) => progress * progress * (3 - 2 * progress),
  });
  const opacity = useTransform(focus, [0, 1], [0.58, 1]);
  const blur = useTransform(focus, [0, 1], [6, 0]);
  const filter = useTransform(blur, (value) => value > 0 ? `blur(${value}px)` : 'none');

  return (
    <motion.span style={reduceMotion ? undefined : { opacity, filter }}>
      {word}
    </motion.span>
  );
});
RevealWord.displayName = 'RevealWord';

function RevealParagraph({ text, reduceMotion }: { text: string; reduceMotion: boolean }) {
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: paragraphRef,
    offset: ["start 0.70", "end 0.50"],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 170, damping: 28 });
  const words = text.split(' ');

  return (
    <p
      ref={paragraphRef}
      className="font-display font-bold text-[clamp(1.1rem,2.2vw,1.55rem)] leading-relaxed text-[#08090c] tracking-tight"
    >
      {words.map((word, index) => (
        <React.Fragment key={index}>
          <RevealWord
            word={word}
            index={index}
            total={words.length}
            scrollYProgress={smoothProgress}
            reduceMotion={reduceMotion}
          />
          {' '}
        </React.Fragment>
      ))}
    </p>
  );
}

export const AboutMe = React.forwardRef<HTMLElement>((_props, ref) => {
  const reduceMotion = useReducedMotion() ?? false;
  const paragraphs = [
    "I’m Mohamed Irfan, a CyberSecurity graduate from Chennai and a Cybersecurity Intern at Ramboll India. I started out designing and building websites, and I still enjoy that work. Cybersecurity drew me in because I wanted to understand what happens under the hood, how things break, and what evidence they leave behind.",

    "At Ramboll, I work on Windows endpoint security and data loss prevention. I’ve helped with the move from BeyondTrust to Microsoft Intune, worked with Endpoint Privilege Management and App Control for Business, and troubleshoot policy issues. I’ve also tested, and monitored Microsoft Purview data loss prevention policies in production.",

    "Outside work, I build labs to see how security tools behave in practice. My SOC Automation Lab connects Wazuh, Shuffle, and TheHive to turn detections into cases for investigation. In another lab, I used Splunk to trace a simulated intrusion across more than 3,700 events. For my capstone, I built SmartCSPM, an agentless tool that scans AWS environments for misconfigurations and maps findings to CIS Benchmark controls. I’ve completed Microsoft SC-900 and TryHackMe SOC Level 1 and I'm ranked as TryHackMe's Top 1%, and I’m currently working toward CEH."
  ];

  return (
    <section 
      id="about"
      ref={ref}
      className="about-me-section relative w-full min-h-[105vh] py-[16vh] px-[5vw] flex flex-col justify-center items-center bg-[var(--color-accent-rust)] z-10 overflow-hidden rounded-[32px] md:rounded-[60px]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage: 'linear-gradient(to right, #08090c55 1px, transparent 1px), linear-gradient(to bottom, #08090c55 1px, transparent 1px), radial-gradient(circle, #08090c 1px, transparent 1.5px)',
            backgroundSize: '64px 64px, 64px 64px, 64px 64px',
            backgroundPosition: '0 0, 0 0, -32px -32px',
            maskImage: 'linear-gradient(90deg, black, transparent 33%, transparent 67%, black)',
          }}
        />
        <div className="absolute left-[5vw] top-[8%] h-14 w-24 rounded-tl-xl border-l border-t border-black/20" />
        <div className="absolute bottom-[8%] right-[5vw] h-14 w-24 rounded-br-xl border-b border-r border-black/20" />
      </div>

      {/* Header Label / About Me Title */}
      <div className="z-10 flex flex-col items-center gap-2 mb-[6vh] select-none">
        <h2 className="font-display font-black text-[clamp(2.5rem,6vw,4.5rem)] text-[#08090c] tracking-tight">
          About Me
        </h2>
      </div>

      {/* Centered card panel with left-aligned, naturally wrapped paragraphs */}
      <div className="w-full md:w-[90%] z-10 flex flex-col gap-6 md:gap-8 select-text text-left">
        {paragraphs.map((text) => (
          <RevealParagraph key={text} text={text} reduceMotion={reduceMotion} />
        ))}
          </p>
        ))}
      </div>
    </section>
  );
});
AboutMe.displayName = "AboutMe";
