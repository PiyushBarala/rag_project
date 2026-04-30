// Check environment variables before starting server
require('dotenv/config');

console.log('\n🔍 Environment Variables Check:\n');
console.log('Current working directory:', process.cwd());
console.log('\nEnvironment variables:');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? '✓ Set (' + process.env.SUPABASE_URL.substring(0, 30) + '...)' : '✗ Missing');
console.log('SUPABASE_SERVICE_KEY:', process.env.SUPABASE_SERVICE_KEY ? '✓ Set (length: ' + process.env.SUPABASE_SERVICE_KEY.length + ')' : '✗ Missing');
console.log('GROQ_API_KEY:', process.env.GROQ_API_KEY ? '✓ Set (length: ' + process.env.GROQ_API_KEY.length + ')' : '✗ Missing');
console.log('PORT:', process.env.PORT || 'Not set (will use default)');
console.log('NODE_ENV:', process.env.NODE_ENV || 'Not set');
console.log('\n');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  console.error('❌ Required environment variables are missing!\n');
  console.log('Troubleshooting steps:');
  console.log('1. Make sure .env file exists in /backend/ directory');
  console.log('2. Check that variable names have NO SPACES around the = sign');
  console.log('3. Variable names should be: SUPABASE_URL=value (not SUPABASE_URL = value)');
  console.log('4. Make sure there are no quotes around values unless they contain spaces');
  console.log('5. Try restarting your terminal/editor\n');
} else {
  console.log('✅ All required environment variables are set!\n');
}