// Joins class names and settles conflicts, knowing Material's type, shape and elevation names. Studio's shared helper
// takes text-label-large for a color, and drops the real color beside it.
import { createCn } from 'cn/config';

const type = ['display', 'headline', 'title', 'body', 'label'].flatMap(role =>
  ['large', 'medium', 'small'].map(size => `${role}-${size}`),
);

export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [{ text: type }],
      rounded: [{ rounded: ['lg-increased', 'xl-increased'] }],
      shadow: [{ shadow: ['1', '2', '3', '4', '5'] }],
    },
  },
});
