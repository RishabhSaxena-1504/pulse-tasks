import * as chrono from 'chrono-node';
import type { Priority, TaskType } from './types';

export interface ParsedTask {
  title: string;
  dueDate?: string;
  priority?: Priority;
  type?: TaskType;
  tags: string[];
}

const PRIORITY_TOKENS: Record<string, Priority> = {
  '!!!!': 'high',
  '!!!': 'high',
  '!!': 'moderate',
  '!': 'low',
};

const TYPE_KEYWORDS: Record<string, TaskType> = {
  // Service Request (bug-id kept internally for color/data compatibility)
  request: 'bug',
  service: 'bug',
  help: 'bug',
  ticket: 'bug',
  bug: 'bug',
  fix: 'bug',
  // Incident
  incident: 'incident',
  sev: 'incident',
  outage: 'incident',
  // Change Request
  change: 'change',
  modify: 'change',
  crq: 'change',
  // New Feature
  new: 'feature',
  feature: 'feature',
  feat: 'feature',
  build: 'feature',
  // Maintenance
  maintenance: 'maintenance',
  patch: 'maintenance',
  upgrade: 'maintenance',
  rotate: 'maintenance',
  update: 'maintenance',
};

export function parseInput(raw: string): ParsedTask {
  let text = raw;
  const tags: string[] = [];
  let priority: Priority | undefined;
  let type: TaskType | undefined;
  let dueDate: string | undefined;

  // Tags: #word
  text = text.replace(/(^|\s)#([\w-]+)/g, (_m, lead, tag) => {
    tags.push(tag.toLowerCase());
    return lead;
  });

  // Priority: !!!! !!! !! ! at end of token
  for (const token of ['!!!!', '!!!', '!!', '!']) {
    const re = new RegExp(`(^|\\s)${token.replace(/!/g, '\\!')}(?=\\s|$)`);
    if (re.test(text)) {
      priority = PRIORITY_TOKENS[token];
      text = text.replace(re, '$1');
      break;
    }
  }

  // Type inference from first word
  const firstWord = text.trim().split(/\s+/)[0]?.toLowerCase();
  if (firstWord && TYPE_KEYWORDS[firstWord]) {
    type = TYPE_KEYWORDS[firstWord];
  }

  // Dates via chrono
  const results = chrono.parse(text);
  if (results.length) {
    const r = results[0];
    dueDate = r.start.date().toISOString();
    text = (text.slice(0, r.index) + text.slice(r.index + r.text.length)).trim();
  }

  return {
    title: text.replace(/\s+/g, ' ').trim(),
    dueDate,
    priority,
    type,
    tags,
  };
}
