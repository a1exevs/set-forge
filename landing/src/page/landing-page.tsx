import type { Language } from '@set-forge/ui/lib';
import type { FC } from 'react';

import Hero from './hero/hero';
import Section from './section/section';
import SiteFooter from './site-footer/site-footer';
import WaysIn from './ways-in/ways-in';
import type { Texts } from '../texts/texts';

type Props = {
  language: Language;
  texts: Texts;
};

const LandingPage: FC<Props> = ({ language, texts }) => (
  <>
    <main>
      <Hero language={language} texts={texts} />
      <Section id="program" metal="cold" texts={texts.program} />
      <Section id="training" metal="hot" texts={texts.training} />
      <Section id="record" metal="quenched" texts={texts.record} />
      <Section id="stamp" metal="blue" texts={texts.stamp}>
        <WaysIn texts={texts} />
      </Section>
    </main>
    <SiteFooter texts={texts} />
  </>
);

export default LandingPage;
