import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const run=(args,input)=>spawnSync(process.execPath,['bin/jsv-gst.js',...args],{encoding:'utf8',input});
test('CLI reads example',()=>{const r=run(['examples/invoice.json']);assert.equal(r.status,0);assert.equal(JSON.parse(r.stdout).totals.total,'1269.50')});
test('CLI reads stdin',()=>{const r=run(['-'],JSON.stringify({mode:'inter-state',lines:[{quantity:'1',unitPrice:'100',rate:'10'}]}));assert.equal(r.status,0);assert.equal(JSON.parse(r.stdout).totals.total,'110.00')});
test('CLI rejects malformed JSON',()=>{const r=run(['-'],'bad');assert.equal(r.status,1);assert.match(r.stderr,/jsv-gst:/)});
test('CLI shows help',()=>{const r=run(['--help']);assert.equal(r.status,0);assert.match(r.stdout,/Usage/)});
