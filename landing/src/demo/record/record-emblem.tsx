import { type ForgedItem, ForgedItemPicture } from '@set-forge/ui';
import type { FC } from 'react';

type Props = Pick<ForgedItem, 'item' | 'metal'>;

/** The picture of a record, apart from it: the drawings come only when there is something to show. */
const RecordEmblem: FC<Props> = ({ item, metal }) => <ForgedItemPicture item={item} metal={metal} />;

export default RecordEmblem;
