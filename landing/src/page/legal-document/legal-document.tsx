import type { Language } from '@set-forge/ui/lib';
import { type FC, Fragment, type ReactElement } from 'react';

import classes from './legal-document.module.css';
import type { SitePath } from '../../config/site';
import type { LegalBlock, LegalContent, LegalLink, LegalSection, LegalText } from '../../legal/legal-content';
import type { Texts } from '../../texts/texts';
import Languages from '../languages/languages-logic-layer';
import Plate from '../plate/plate';
import SiteFooter from '../site-footer/site-footer';
import SiteHeader from '../site-header/site-header';

type Props = {
  language: Language;
  texts: Texts;
  path: SitePath;
  content: LegalContent;
  effectiveDate: string;
};

const HEADING_ID = 'document';

const richText = (text: LegalText, language: Language): ReactElement => (
  <>
    {(typeof text === 'string' ? [text] : text).map((run: string | LegalLink, index: number) =>
      typeof run === 'string' ? (
        <Fragment key={index}>{run}</Fragment>
      ) : (
        <a key={index} href={run.to ? `/${language}${run.to}` : run.href}>
          {run.text}
        </a>
      ),
    )}
  </>
);

const block = (content: LegalBlock, index: number, language: Language): ReactElement =>
  content.type === 'p' ? (
    <p key={index}>{richText(content.text, language)}</p>
  ) : (
    <ul key={index}>
      {content.items.map((item: string) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );

const LegalDocument: FC<Props> = ({ language, texts, path, content, effectiveDate }) => (
  <>
    <SiteHeader language={language} texts={texts} path={path} />
    <main>
      <Plate metal="cold" labelledBy={HEADING_ID}>
        <div className={classes.languages}>
          <Languages language={language} label={texts.languages} path={path} />
        </div>
        <article className={classes.document}>
          <h1 id={HEADING_ID} className={classes.title}>
            {content.title}
          </h1>
          <p>
            {content.effectiveLabel}: <time dateTime={effectiveDate}>{effectiveDate}</time>
          </p>
          <p>{content.intro}</p>
          {content.sections.map((section: LegalSection) => (
            <section key={section.heading} className={classes.section}>
              <h2 className={classes.heading}>{section.heading}</h2>
              {section.blocks.map((item: LegalBlock, index: number) => block(item, index, language))}
            </section>
          ))}
        </article>
      </Plate>
    </main>
    <SiteFooter language={language} texts={texts} />
  </>
);

export default LegalDocument;
