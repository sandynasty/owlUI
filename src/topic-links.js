import {guideEntries} from './guides-data.js';
import {extraTopics} from './generated/previews.js';

export const topicHash = title => '#component/' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const liveTopicByApi = new Map(
  [...guideEntries, ...extraTopics].flatMap(topic => topic.apis.map(api => [api, topic.title])),
);
