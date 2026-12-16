#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync, realpathSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const layouts = ['title','comparison','diagram','evidence','takeaway'];

export function lintPrompt(prompt) {
  if (!isObject(prompt)) return ['$: expected an object'];
  const errors = [];
  const checkText = (entry, fields, prefix) => {
    for (const field of fields) if (!hasText(entry[field])) errors.push(`${prefix}${field}: expected non-empty text`);
  };
  checkText(prompt,['audience','objective'],'');
  if (!Array.isArray(prompt.references) || !prompt.references.every(hasText)) errors.push('references: expected an array of non-empty strings (may be empty)');
  if (prompt.type === 'slides') {
    if (!Array.isArray(prompt.slides) || !prompt.slides.length) errors.push('slides: expected at least one slide');
    else prompt.slides.forEach((slide,index) => {
      const path = `slides[${index}]`;
      if (!isObject(slide)) { errors.push(`${path}: expected an object`); return; }
      checkText(slide,['title','evidence','notes'],`${path}.`);
      if (!layouts.includes(slide.layout)) errors.push(`${path}.layout: expected ${layouts.join(', ')}`);
    });
  } else if (prompt.type === 'storyboard') {
    if (prompt.duration !== 30) errors.push('duration: expected 30 seconds');
    if (!Array.isArray(prompt.shots) || !prompt.shots.length) errors.push('shots: expected at least one shot');
    else {
      let previousEnd = 0;
      prompt.shots.forEach((shot,index) => {
        const path = `shots[${index}]`;
        if (!isObject(shot)) { errors.push(`${path}: expected an object`); return; }
        checkText(shot,['action','camera','lighting','audio'],`${path}.`);
        if (!(Number.isFinite(shot.start) && Number.isFinite(shot.end) && shot.start >= 0 && shot.end > shot.start && shot.end <= 30)) errors.push(`${path}: expected 0 <= start < end <= 30`);
        if (shot.start !== previousEnd) errors.push(`${path}.start: expected ${previousEnd} for a contiguous timeline`);
        previousEnd = shot.end;
      });
      if (previousEnd !== 30) errors.push('shots: final shot must end at 30 seconds');
    }
  } else errors.push('type: expected slides or storyboard');
  return errors;
}

function selfTest() {
  const example = filename => JSON.parse(readFileSync(new URL(`../examples/${filename}.json`,import.meta.url),'utf8'));
  const deck = example('slides');
  const board = example('storyboard');
  assert.deepEqual(lintPrompt(deck),[]);
  assert.deepEqual(lintPrompt(board),[]);
  assert.match(lintPrompt({...deck,slides:[{...deck.slides[0],layout:'invalid'}]}).join('\n'),/layout/);
  assert.match(lintPrompt({...board,shots:[{...board.shots[0],start:1}]}).join('\n'),/contiguous/);
  assert.match(lintPrompt({...board,shots:[{...board.shots[0],start:-1,end:31}]}).join('\n'),/start < end/);
  assert.match(lintPrompt({...board,shots:[{...board.shots[0],audio:' '}]}).join('\n'),/audio/);
  assert.match(lintPrompt(null).join('\n'),/object/);
  console.log('Self-test passed: 7 cases');
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--self-test') selfTest();
  else if (args.length === 1 && (!args[0].startsWith('-') || args[0] === '-')) {
    try {
      const issues = lintPrompt(JSON.parse(readFileSync(args[0] === '-' ? 0 : args[0],'utf8')));
      if (issues.length) { console.error(issues.join('\n')); process.exitCode = 1; }
      else console.log('Valid prompt');
    } catch (error) { console.error(error.message); process.exitCode = 2; }
  } else {
    const help = args.length === 1 && args[0] === '--help';
    (help ? console.log : console.error)('Usage: wery-prompt-lint <file.json|-> | --self-test | --help');
    if (!help) process.exitCode = 2;
  }
}
