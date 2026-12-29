import type { Language } from '@set-forge/ui/lib';
import type { FC, ReactElement } from 'react';

import { LazyEngineeringView } from './engineering/lazy-engineering-view';
import Part from './engineering/part';
import Hero from './hero/hero';
import Questions from './questions/questions';
import Section from './section/section';
import SiteFooter from './site-footer/site-footer';
import SiteHeader from './site-header/site-header';
import Tools from './tools/tools';
import WaysIn from './ways-in/ways-in';
import { HEAD_START } from '../config/head-start';
import { type SectionId, shownSections } from '../config/sections';
import { ProgramDemo, RecordDemo, SaveProgram, TrainingDemo } from '../demo/demo-parts';
import DemoProvider from '../demo/demo-provider';
import { KIT_TEXTS } from '../texts/kit-texts';
import type { Texts } from '../texts/texts';

type Props = {
  language: Language;
  texts: Texts;
};

const section = (id: SectionId, language: Language, texts: Texts): ReactElement => {
  switch (id) {
    case 'program':
      return (
        <Section key={id} id={id} metal="cold" texts={texts.program}>
          <Part id="program" texts={texts.engineering}>
            <ProgramDemo />
          </Part>
        </Section>
      );
    case 'training':
      return (
        <Section key={id} id={id} metal="hot" texts={texts.training}>
          <Part id="training" texts={texts.engineering}>
            <TrainingDemo />
          </Part>
        </Section>
      );
    case 'record':
      return (
        <Section key={id} id={id} metal="cold" texts={texts.record}>
          <Part id="record" texts={texts.engineering}>
            <RecordDemo />
          </Part>
        </Section>
      );
    case 'features':
      return (
        <Section key={id} id={id} metal="surface" texts={texts.features}>
          <Tools texts={texts.tools} />
        </Section>
      );
    case 'questions':
      return (
        <Section key={id} id={id} metal="cold" texts={texts.questions}>
          <Questions answers={texts.answers} />
        </Section>
      );
    case 'stamp':
      return (
        <Section key={id} id={id} metal="blue" texts={texts.stamp} kind="call">
          <Part id="save" texts={texts.engineering}>
            <WaysIn texts={texts}>
              <SaveProgram />
            </WaysIn>
          </Part>
        </Section>
      );
    case 'hood':
      return (
        <Section key={id} id={id} metal="surface" texts={texts.hood} kind="aside">
          <Part id="hood" texts={texts.engineering}>
            <LazyEngineeringView language={language} texts={texts.engineering} />
          </Part>
        </Section>
      );
  }
};

const LandingPage: FC<Props> = ({ language, texts }) => (
  <DemoProvider
    language={language}
    texts={texts.demo}
    kitTexts={KIT_TEXTS[language]}
    program={texts.exercises}
    spare={texts.spare}
    headStart={HEAD_START}
  >
    <SiteHeader language={language} texts={texts} isHome />
    <main>
      <Hero language={language} texts={texts} />
      {shownSections().map((id: SectionId) => section(id, language, texts))}
    </main>
    <SiteFooter language={language} texts={texts} />
  </DemoProvider>
);

export default LandingPage;
