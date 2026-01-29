/**
 * Quick API connectivity test script
 * Run with: node test-api.js
 */

require('dotenv').config({ path: '.env.local' });

async function testSupabase() {
  console.log('🔍 Testing Supabase connection...');

  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  try {
    const { data, error } = await supabase.from('diaries').select('count');
    if (error) throw error;
    console.log('✅ Supabase connected successfully');
    console.log(`   Found ${data.length} diary entries`);
    return true;
  } catch (error) {
    console.error('❌ Supabase connection failed:', error.message);
    return false;
  }
}

async function testOpenAI() {
  console.log('\n🔍 Testing OpenAI connection...');

  const OpenAI = require('openai');
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'Hello, just testing!' }],
      max_tokens: 10,
    });
    console.log('✅ OpenAI connected successfully');
    console.log(`   Response: ${completion.choices[0].message.content}`);
    return true;
  } catch (error) {
    console.error('❌ OpenAI connection failed:', error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Starting API connectivity tests...\n');

  const supabaseOk = await testSupabase();
  const openaiOk = await testOpenAI();

  console.log('\n📊 Test Results:');
  console.log(`   Supabase: ${supabaseOk ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`   OpenAI: ${openaiOk ? '✅ PASS' : '❌ FAIL'}`);

  if (supabaseOk && openaiOk) {
    console.log('\n🎉 All tests passed! Ready to run the application.');
  } else {
    console.log('\n⚠️  Some tests failed. Check your environment variables.');
  }
}

main();
