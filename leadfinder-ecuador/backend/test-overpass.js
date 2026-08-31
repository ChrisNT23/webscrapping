const overpassService = require('./src/services/overpassService');

async function main() {
  try {
    console.log('=== Testing Overpass API with Quito restaurants ===\n');
    const result = await overpassService.testQuitoRestaurants();
    console.log('Raw count from Overpass:', result.rawCount);
    console.log('Unique count:', result.uniqueCount);
    console.log('\nSample results (first 5):');
    result.sample.slice(0, 5).forEach((s, i) => {
      console.log(`  ${i + 1}. ${s.name} | email: ${s.email || 'N/A'} | web: ${s.website || 'N/A'}`);
    });
    console.log('\n=== Test completed ===');
  } catch (e) {
    console.error('ERROR:', e.message);
    console.error(e.stack);
  }
}

main();