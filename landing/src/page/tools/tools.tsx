import { FileDown, History, ListOrdered, type LucideIcon, MonitorSmartphone, RefreshCw, Zap } from 'lucide-react';
import type { FC } from 'react';

import classes from './tools.module.css';
import type { Texts } from '../../texts/texts';

type Tool = keyof Texts['tools'];

type Props = {
  texts: Texts['tools'];
};

const TOOLS: [Tool, LucideIcon][] = [
  ['program', ListOrdered],
  ['log', Zap],
  ['change', RefreshCw],
  ['history', History],
  ['file', FileDown],
  ['devices', MonitorSmartphone],
];

const Tools: FC<Props> = ({ texts }) => (
  <ul className={classes.tools}>
    {TOOLS.map(([id, Icon]: [Tool, LucideIcon]) => (
      <li key={id} className={classes.tool}>
        <Icon className={classes.icon} size={28} strokeWidth={1.75} aria-hidden />
        <h3 className={classes.name}>{texts[id].name}</h3>
        <p className={classes.text}>{texts[id].text}</p>
      </li>
    ))}
  </ul>
);

export default Tools;
