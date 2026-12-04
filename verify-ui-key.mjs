import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const files={
  ui:['frontend/src/pages/SettingsPage.jsx',['Save API Key','Test Connection','Remove Key','geminiApiKey','openaiApiKey']],
  service:['backend/src/services/settings.service.js',['saveSettings','maskSecret']],
  config:['backend/src/services/ai-config.service.js',['getUserAIConfig','maskSecret']],
  controller:['backend/src/controllers/core.controller.js',['aiConfigStatus','aiConfigTest','aiConfigClear']],
  routes:['backend/src/routes/core.routes.js',['/settings/ai-config','/settings/ai-config/test','/settings/ai-config/key/:provider']],
  ai:['backend/src/services/ai.service.js',['getUserAIConfig','userId']],
};
for(const [name,[rel,patterns]] of Object.entries(files)){
  const text=fs.readFileSync(path.join(root,rel),'utf8');
  for(const pattern of patterns) if(!text.includes(pattern)) throw new Error(`${name} missing ${pattern}`);
}
const status=fs.readFileSync(path.join(root,'frontend/src/components/StatusCards.jsx'),'utf8');
if(/\bRobot\b/.test(status)) throw new Error('Invalid Lucide Robot still present in StatusCards.jsx');
console.log('JARVIS UI API-key verification passed.');
