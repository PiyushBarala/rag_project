import { pipeline, type FeatureExtractionPipeline, env } from '@huggingface/transformers';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import { rm } from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const cacheDir = join(__dirname, '../../.cache');
const modelId = 'Xenova/all-MiniLM-L6-v2';
const modelCacheDir = join(cacheDir, 'Xenova', 'all-MiniLM-L6-v2');

env.allowLocalModels = false; 
env.allowRemoteModels = true;
env.useBrowserCache = false;
env.cacheDir = cacheDir;

let extractor: FeatureExtractionPipeline | null = null;

async function createExtractor(): Promise<FeatureExtractionPipeline> {
  return pipeline('feature-extraction', modelId, {
    dtype: 'fp32', // Use full precision for better accuracy
  });
}

function printTroubleshooting(): void {
  console.error('\nTroubleshooting:');
  console.error('1. Check your internet connection (model needs to download on first run)');
  console.error('2. Make sure port 443 is not blocked (needs HTTPS access to huggingface.co)');
  console.error('3. Clear cache and retry:');
  console.error('   PowerShell: Remove-Item -Recurse -Force .cache');
  console.error('   Bash: rm -rf .cache\n');
}

async function getExtractor(): Promise<FeatureExtractionPipeline> {
  if (extractor) {
    return extractor;
  }

  console.log('🤖 Loading embedding model (all-MiniLM-L6-v2)...');
  console.log('   First run will download ~90MB model (takes ~30-60s)');
  console.log('   Subsequent runs will use cached model\n');

  try {
    extractor = await createExtractor();
    console.log('✅ Embedding model loaded successfully!\n');
    return extractor;
  } catch (error: any) {
    const message = error?.message ?? String(error);
    console.error('❌ Failed to load embedding model:', message);

    if (message.includes('Unable to get model file path or buffer.')) {
      console.error('\n⚠️ Model cache appears incomplete. Cleaning cache and retrying once...\n');

      try {
        if (existsSync(modelCacheDir)) {
          await rm(modelCacheDir, { recursive: true, force: true });
        }

        extractor = await createExtractor();
        console.log('✅ Embedding model loaded successfully after cache repair!\n');
        return extractor;
      } catch (retryError: any) {
        const retryMessage = retryError?.message ?? String(retryError);
        console.error('❌ Retry failed:', retryMessage);
        printTroubleshooting();
        throw new Error('Failed to initialize embedding model after cache retry: ' + retryMessage);
      }
    }

    printTroubleshooting();
    throw new Error('Failed to initialize embedding model: ' + message);
  }
}

export async function embedText(text: string): Promise<number[]> {
  const ext = await getExtractor();
  const output = await ext(text.replace(/\n/g, ' '), {
    pooling: 'mean',
    normalize: true,
  });
  return Array.from(output.data as Float32Array);
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  const ext = await getExtractor();
  const results: number[][] = [];

  const batchSize = 32;
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize).map((t) => t.replace(/\n/g, ' '));
    for (const text of batch) {
      const output = await ext(text, {
        pooling: 'mean',
        normalize: true,
      });
      results.push(Array.from(output.data as Float32Array));
    }
  }

  return results;
}