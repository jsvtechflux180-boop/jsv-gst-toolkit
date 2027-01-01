#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { calculateInvoice } from '../src/index.js';
const args = process.argv.slice(2);
if (args.length === 1 && ['--help','-h'].includes(args[0])) {
  console.log('Usage: jsv-gst <invoice.json | ->\nUse - to read JSON from stdin. Output is JSON.');
} else {
  try {
    if (args.length !== 1) throw new Error('Usage: jsv-gst <invoice.json | ->');
    const raw = readFileSync(args[0] === '-' ? 0 : args[0], 'utf8');
    const result = calculateInvoice(JSON.parse(raw));
    console.log(JSON.stringify(result,null,2));
  } catch (e) {
    console.error('jsv-gst: '+e.message);
    process.exitCode = 1;
  }
}
