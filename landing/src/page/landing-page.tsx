import type { Language } from '@set-forge/ui/lib';
import type { FC, ReactElement } from 'react';

import Hero from './hero/hero';
import Section from './section/section';
import SiteFooter from './site-footer/site-footer';
import WaysIn from './ways-in/ways-in';
import { type SectionId, shownSections } from '../config/sections';
import { ProgramDemo, RecordDemo, SaveProgram, TrainingDemo } from '../demo/demo-parts';
import DemoProvider from '../demo/demo-provider';
import { KIT_TEXTS } from '../texts/kit-texts';
import type { Texts } from '../texts/texts';

type Props = {
  language: Language;
  texts: Texts;
};

const section = (id: SectionId, texts: Texts): ReactElement => {
  switch (id) {
    case 'program':
      return (
        <Section key={id} id={id} metal="cold" texts={texts.program}>
          <ProgramDemo />
        </Section>
      );
    case 'training':
      return (
        <Section key={id} id={id} metal="hot" texts={texts.training}>
          <TrainingDemo />
        </Section>
      );
    case 'record':
      return (
        <Section key={id} id={id} metal="quenched" texts={texts.record}>
          <RecordDemo />
        </Section>
      );
    case 'stamp':
      return (
        <Section key={id} id={id} metal="blue" texts={texts.stamp}>
          <WaysIn texts={texts}>
            <SaveProgram />
          </WaysIn>
        </Section>
      );
  }
};

const LandingPage: FC<Props> = ({ language, texts }) => (
  <DemoProvider language={language} texts={texts.demo} kitTexts={KIT_TEXTS[language]} program={texts.exercises}>
    <main>
      <Hero language={language} texts={texts} />
      {shownSections().map((id: SectionId) => section(id, texts))}
    </main>
    <SiteFooter texts={texts} />
  </DemoProvider>
);

export default LandingPage;
