import { test } from 'node:test';
import { artifactFixture } from '../lib/fixtures/artifacts.js';

test('a build told what changed gives what a whole build does, and works out only what could have changed', () => {
  const { base, run, dispose } = artifactFixture();
  try {
    run('src/platform/node/cli/studio.js', 'identify', base, '--yes');
    run(
      '--input-type=module',
      '--eval',
      `
      import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
      import {buildManifest} from './src/platform/node/build/build-manifest.js';
      const dir=path.resolve('${base}');
      const build=options=>buildManifest({write:false,quiet:true,...options});
      const rebuilt=(what,file,change,{library})=>{
        const before=build();
        fs.writeFileSync(file,change(fs.existsSync(file)?fs.readFileSync(file,'utf8'):''));
        const after=build({touched:[file]});
        assert.equal(after.manifest.systems===before.manifest.systems,library==='kept',what+': the rest is '+library);
        assert.deepEqual(after,build(),what);
        assert.notDeepEqual(after,before,what+' shows');
      };
      const titled=title=>text=>JSON.stringify({...JSON.parse(text),title});
      rebuilt('a title',dir+'/meta.json',titled('Renamed'),{library:'kept'});
      rebuilt('a view',dir+'/main.tsx',text=>text+'\\nexport const added = 1;\\n',{library:'kept'});
      rebuilt('a file without its identity',dir+'/zz-no-id.tsx',()=>'export default function View() { return null; }\\n',{library:'kept'});
      rebuilt('the app’s styles',path.resolve('src/platform/app/styles.css'),text=>text+'\\n.added { color: red; }\\n',{library:'read again'});
      rebuilt('a broken instruction',path.resolve('AGENTS.md'),text=>text+'\\nWhen asked, read [this](src/platform/context/missing.md).\\n',{library:'read again'});
      rebuilt('a title while a problem stands',dir+'/meta.json',titled('Renamed again'),{library:'kept'});
      assert.ok(build({touched:[dir+'/meta.json']}).errors>1,'a kept part still counts its problems');
      // The dev server doesn't see these files change, so the build looks.
      const before=build();
      const settings=path.resolve('studio.config.json');
      fs.writeFileSync(settings,fs.readFileSync(settings,'utf8')+'\\n');
      assert.notEqual(build({touched:[dir+'/meta.json']}).manifest.systems,before.manifest.systems);
      `,
    );
  } finally {
    dispose();
  }
});
