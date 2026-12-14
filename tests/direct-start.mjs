import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8');
const [html,app]=await Promise.all(['index.html','app.js'].map(read));
assert.doesNotMatch(html+app,/ranch-loading|바람목장을 준비하고 있어요/);
assert.match(html,/id="welcome"/);
assert.match(html,/id="start"/);
assert.match(app,/prepareWorkshop\(\)\.catch/);
assert.match(app,/if\(currentAppearance\(\).model==='tripo'\)ensureTripo\(\)/);
