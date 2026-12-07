import React, {lazy} from 'react';
import {MotionConfig} from 'motion/react';
import {AutoplayContext} from './beui/components/previews/micro-interactions/autoplay';
import {beuiPreviews} from './beui/preview-registry';
import {SoundSamples} from './feedback-controls';

const patterns = {
  'Data visualization': {
    charts: 'bar-chart, line-chart, donut-chart, sparkline, bump-chart, heat-calendar, treemap, funnel-chart, sankey-chart, candlestick-chart, composition-chart, liquidity-heatmap, order-book, price-target-fan, returns-calendar, status-bar, volume-profile',
  },
  'Product patterns': {
    blocks: 'availability-scheduler, card-folder, expandable-action-bar, feedback-widget, flight-seat-map, infinite-masonry, knockout-bracket, morphing-search-chips, notification-stack, otp-input, project-folder, swipe-deck',
    motion: 'before-after-slider, file-tree, hold-action-button, preview-rail, pull-to-refresh, qr-code, slide-action-button, sortable-stack, timeline',
  },
  'Agent interfaces': {
    agents: 'agent-trace, approval-card-question, context-meter, file-diff, image-generation, reasoning-text, streaming-response, tool-approval, tool-result-terminal, voice-note, voice-orb',
  },
  'Micro-interactions': {
    'micro-interactions': 'bookmark-button, confetti, follow-button, like-button, lock-toggle, message-status, notification-bell, poll-vote, reaction-picker, star-rating, status-icon',
    motion: 'animated-number, text-reveal',
  },
};

const titles = {'file-tree':'File browser','morphing-search-chips':'Search chips','status-bar':'Status distribution','status-icon':'Animated status','notification-stack':'Notification center'};
const guidance = {
  'Data visualization': 'Label the units and time frame. Keep the legend visible and use labels or values alongside color.',
  'Product patterns': 'Keep the primary action visible. Maintain keyboard access and make changes in state clear.',
  'Agent interfaces': 'Show activity and results in reading order. Give people a way to review consequential actions.',
  'Micro-interactions': 'Tie feedback to a user action or a meaningful state change. Keep the result clear with reduced motion.',
};
export const patternTopics = Object.entries(patterns).flatMap(([group, entries]) =>
  Object.entries(entries).flatMap(([family, slugs]) => slugs.split(', ').map(slug => {
    const patternId = family + '/' + slug;
    return {
      title: titles[slug] ?? slug.replace(/-/g, ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase()),
      group, apis: [], patternId, guidance: guidance[group], Demo: lazy(beuiPreviews[patternId]),
    };
  }))
);
patternTopics.push({
  title:'Sound Feedback', group:'Micro-interactions', apis:[], patternId:'sounds',
  guidance:'Use a quiet cue for a completed action or a change in selection. Keep the visual feedback visible when sounds are muted.',
  Demo:SoundSamples,
});
export const patternGroups = Object.keys(patterns);

export function PatternPreview({Demo}) {
  return <div className="beui-surface">
    <MotionConfig reducedMotion="user">
      <AutoplayContext.Provider value={{playing:false}}><Demo /></AutoplayContext.Provider>
    </MotionConfig>
  </div>;
}
