import { env, pipeline } from '@huggingface/transformers';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import { rm } from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const cacheDir = join(__dirname, '../.cache');
const modelId = 'Xenova/all-MiniLM-L6-v2';
const modelCacheDir = join(cacheDir, 'Xenova', 'all-MiniLM-L6-v2');

env.allowLocalModels = false;
env.allowRemoteModels = true;
env.useBrowserCache = false;
env.cacheDir = cacheDir;

async function createExtractor() {
  return pipeline('feature-extraction', modelId, {
    dtype: 'fp32',
  });
}

console.log('   Pre-downloading embedding model...');
console.log('   Model: Xenova/all-MiniLM-L6-v2 (384 dimensions)');
console.log('   Size: ~90MB');
console.log('   This may take 30-60 seconds depending on your connection...\n');

try {
  let extractor;
  try {
    extractor = await createExtractor();
  } catch (error: any) {
    const message = error?.message ?? String(error);

    if (!message.includes('Unable to get model file path or buffer.')) {
      throw error;
    }

    console.error('   Model cache appears incomplete. Clearing cached files and retrying once...\n');

    if (existsSync(modelCacheDir)) {
      await rm(modelCacheDir, { recursive: true, force: true });
    }

    extractor = await createExtractor();
  }
  
  console.log('   Model downloaded successfully!');
  console.log('   Cached in: .cache/');
  console.log('   You can now run the server with: npm run dev\n');
  
  console.log('   Testing model...');
  const output = await extractor('test', { pooling: 'mean', normalize: true });
  console.log('   Model test passed! Generated', output.data.length, 'dimensional embedding\n');
  
} catch (error: any) {
  console.error('❌ Failed to download model:', error.message);
  console.error('\nPossible solutions:');
  console.error('1. Check your internet connection');
  console.error('2. Make sure you can access https://huggingface.co');
  console.error('3. Try using a VPN if HuggingFace is blocked in your region');
  console.error('4. Check firewall settings');
  console.error('5. Clear cache and retry:');
  console.error('   PowerShell: Remove-Item -Recurse -Force .cache');
  console.error('   Bash: rm -rf .cache\n');
  process.exit(1);
}
