/* ============================================================
   S4S COATINGS — ROBOT TESTS (robot_tests.js)
   Automated functional tests using vanilla JS assertions.
   Run: node assets/tests/robot_tests.js
   ============================================================ */

'use strict';

/* ── Minimal test runner (no dependencies) ── */
const results = { passed: 0, failed: 0, total: 0 };

function test(name, fn) {
  results.total++;
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    results.passed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`         ${err.message}`);
    results.failed++;
  }
}

function assert(condition, msg = 'Assertion failed') {
  if (!condition) throw new Error(msg);
}

function assertEqual(a, b, msg) {
  if (a !== b) throw new Error(msg || `Expected "${b}", got "${a}"`);
}

function assertIncludes(str, substr, msg) {
  if (!str.includes(substr)) throw new Error(msg || `"${str}" does not include "${substr}"`);
}

/* ============================================================
   TEST SUITE 1 — Company Data Validation
   ============================================================ */
console.log('\n📋 Suite 1: Company Data');

const COMPANY = {
  name:    'S4S Coatings',
  phone:   '+919921103277',
  email:   's4scoatings@yahoo.com',
  website: 'www.S4scoatings.com',
  gst:     '27EFZPP5788E1ZC',
  director:'Mr. Rahul Parse',
  city:    'Pimpri-Chinchwad',
  state:   'Maharashtra',
  pin:     '411033',
};

test('Company name is S4S Coatings', () => {
  assertEqual(COMPANY.name, 'S4S Coatings');
});

test('Phone number format is valid (+91 prefix)', () => {
  assert(COMPANY.phone.startsWith('+91'), 'Phone must start with +91');
  assert(COMPANY.phone.replace(/\D/g, '').length === 12, 'Phone must be 12 digits with country code');
});

test('Email address is valid format', () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  assert(emailRegex.test(COMPANY.email), 'Email format invalid');
});

test('GST number format is valid (15 chars)', () => {
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  assert(gstRegex.test(COMPANY.gst), `GST "${COMPANY.gst}" is invalid format`);
});

test('Website URL does not include protocol (for display)', () => {
  assert(!COMPANY.website.startsWith('http'), 'Display URL should not include http://');
});

test('PIN code is 6 digits', () => {
  assert(/^\d{6}$/.test(COMPANY.pin), 'PIN code must be 6 digits');
});

test('Director name is set', () => {
  assert(COMPANY.director.length > 3, 'Director name must be set');
});

/* ============================================================
   TEST SUITE 2 — Services List Validation
   ============================================================ */
console.log('\n🏭 Suite 2: Services');

const SERVICES = [
  'Epoxy Flooring & Coating',
  'Heavy Duty Epoxy Flooring',
  'Polyurethane Flooring',
  'Food Grade Epoxy Coatings',
  'PU Flooring & Coating',
  'Car Park Flooring',
  'Hybrid EPU Flooring',
  'Wall Coatings',
  'Anti Static / ESD Flooring',
  'All Type OT Work',
  'Epoxy Coving',
  'OT Epoxy Flooring',
  'Anti Skid Epoxy Flooring',
  'Protective Coatings',
  'Self Leveling Epoxy Flooring',
  'Anti Corrosive Coating',
  'Chemical Waterproofing',
  'All Types Painting',
  'PU Concrete (Tuffkrete)',
  'Epoxy Cementitious Flooring',
];

test('At least 18 services are listed', () => {
  assert(SERVICES.length >= 18, `Expected >= 18 services, got ${SERVICES.length}`);
});

test('Epoxy Flooring is in the service list', () => {
  assert(SERVICES.some(s => s.toLowerCase().includes('epoxy flooring')), 'Epoxy Flooring not found');
});

test('ESD / Antistatic service is listed', () => {
  assert(SERVICES.some(s => s.toLowerCase().includes('esd')), 'ESD service not found');
});

test('Car Park Flooring is listed', () => {
  assert(SERVICES.some(s => s.toLowerCase().includes('car park')), 'Car Park Flooring not found');
});

test('Waterproofing service is listed', () => {
  assert(SERVICES.some(s => s.toLowerCase().includes('waterproof')), 'Waterproofing not found');
});

test('No duplicate services', () => {
  const unique = new Set(SERVICES);
  assertEqual(unique.size, SERVICES.length, `Found ${SERVICES.length - unique.size} duplicate service(s)`);
});

/* ============================================================
   TEST SUITE 3 — Client List Validation
   ============================================================ */
console.log('\n🤝 Suite 3: Clients');

const CLIENTS = {
  automobiles: ['Maruti Suzuki','TATA','Mahindra','Toyota','Honda','Yamaha','Bajaj','TVS','Bridgestone','Ashok Leyland'],
  engineering: ['Havells','Godrej','CEAT','Exide Industries','Saint-Gobain','Shapoorji Pallonji','Roca','DHL'],
  electronics: ['ABB','Bosch','Crompton Greaves','Videocon','OPPO'],
  pharmaFood:  ['Parle','Pepsi','Amul','P&G','Dabur','Patanjali','Aditya Birla Group'],
};

test('Automobiles category has 10+ clients', () => {
  assert(CLIENTS.automobiles.length >= 10, 'Expected 10+ automobile clients');
});

test('Toyota is in automobile clients', () => {
  assert(CLIENTS.automobiles.includes('Toyota'), 'Toyota missing from automobile clients');
});

test('Bosch is in electronics clients', () => {
  assert(CLIENTS.electronics.includes('Bosch'), 'Bosch missing from electronics clients');
});

test('Amul is in pharma/food clients', () => {
  assert(CLIENTS.pharmaFood.includes('Amul'), 'Amul missing from pharma/food clients');
});

test('Total clients >= 40', () => {
  const total = Object.values(CLIENTS).reduce((acc, arr) => acc + arr.length, 0);
  assert(total >= 40, `Expected >= 40 total clients, got ${total}`);
});

/* ============================================================
   TEST SUITE 4 — CSS File Structure
   ============================================================ */
console.log('\n🎨 Suite 4: CSS File Structure');

const fs = require('fs');
const path = require('path');

const CSS_FILES = [
  'assets/css/variables.css',
  'assets/css/base.css',
  'assets/css/animations.css',
  'assets/css/components.css',
  'assets/css/responsive.css',
  'assets/css/main.css',
];

CSS_FILES.forEach(file => {
  test(`CSS file exists: ${file}`, () => {
    assert(fs.existsSync(path.join(__dirname, '../../', file)), `Missing: ${file}`);
  });
});

test('variables.css contains --orange variable', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/css/variables.css'), 'utf8');
  assertIncludes(content, '--orange:', 'variables.css must define --orange');
});

test('variables.css contains --navy variable', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/css/variables.css'), 'utf8');
  assertIncludes(content, '--navy:', 'variables.css must define --navy');
});

test('animations.css contains @keyframes pulse', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/css/animations.css'), 'utf8');
  assertIncludes(content, '@keyframes pulse', 'animations.css must have pulse keyframe');
});

test('components.css contains .float-btn styles', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/css/components.css'), 'utf8');
  assertIncludes(content, '.float-btn', 'components.css must define .float-btn');
});

/* ============================================================
   TEST SUITE 5 — JS File Validation
   ============================================================ */
console.log('\n⚙️  Suite 5: JavaScript');

const JS_FILES = [
  'assets/js/main.js',
];

JS_FILES.forEach(file => {
  test(`JS file exists: ${file}`, () => {
    assert(fs.existsSync(path.join(__dirname, '../../', file)), `Missing: ${file}`);
  });
});

test('main.js contains initHeroSlider function', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/js/main.js'), 'utf8');
  assertIncludes(content, 'initHeroSlider', 'main.js must have initHeroSlider');
});

test('main.js contains initScrollReveal function', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/js/main.js'), 'utf8');
  assertIncludes(content, 'initScrollReveal', 'main.js must have initScrollReveal');
});

test('main.js contains initMobileMenu function', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/js/main.js'), 'utf8');
  assertIncludes(content, 'initMobileMenu', 'main.js must have initMobileMenu');
});

test('main.js contains initFloatButtons function', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/js/main.js'), 'utf8');
  assertIncludes(content, 'initFloatButtons', 'main.js must have initFloatButtons');
});

test('main.js contains initContactForm function', () => {
  const content = fs.readFileSync(path.join(__dirname, '../../assets/js/main.js'), 'utf8');
  assertIncludes(content, 'initContactForm', 'main.js must have initContactForm');
});

/* ============================================================
   TEST SUITE 6 — index.html Validation
   ============================================================ */
console.log('\n📄 Suite 6: index.html');

const INDEX_FILE = path.join(__dirname, '../../index.html');

test('index.html exists', () => {
  assert(fs.existsSync(INDEX_FILE), 'index.html not found in project root');
});

if (fs.existsSync(INDEX_FILE)) {
  const html = fs.readFileSync(INDEX_FILE, 'utf8');

  test('index.html has correct title', () => {
    assertIncludes(html, 'S4S Coatings', 'Title must contain S4S Coatings');
  });

  test('index.html links to main.css', () => {
    assertIncludes(html, 'main.css', 'Must link to main.css');
  });

  test('index.html links to main.js', () => {
    assertIncludes(html, 'main.js', 'Must link to main.js');
  });

  test('index.html has WhatsApp float button', () => {
    assertIncludes(html, 'float-btn whatsapp', 'Must have WhatsApp floating button');
  });

  test('index.html has Call float button', () => {
    assertIncludes(html, 'float-btn call', 'Must have Call floating button');
  });

  test('index.html has contact section', () => {
    assertIncludes(html, 'id="contact"', 'Must have #contact section');
  });

  test('index.html has viewport meta tag', () => {
    assertIncludes(html, 'name="viewport"', 'Must have viewport meta tag');
  });

  test('index.html links to manifest.json', () => {
    assertIncludes(html, 'manifest.json', 'Must reference manifest.json');
  });

  test('index.html has WhatsApp phone number', () => {
    assertIncludes(html, '9921103277', 'Must contain WhatsApp/phone number');
  });
}

/* ============================================================
   TEST SUITE 7 — manifest.json Validation
   ============================================================ */
console.log('\n📱 Suite 7: manifest.json');

const MANIFEST_FILE = path.join(__dirname, '../../manifest.json');

test('manifest.json exists', () => {
  assert(fs.existsSync(MANIFEST_FILE), 'manifest.json not found');
});

if (fs.existsSync(MANIFEST_FILE)) {
  let manifest;
  test('manifest.json is valid JSON', () => {
    const raw = fs.readFileSync(MANIFEST_FILE, 'utf8');
    manifest = JSON.parse(raw);
  });

  if (manifest) {
    test('manifest has name field', () => {
      assert(manifest.name, 'manifest.json must have a name field');
    });
    test('manifest has icons array', () => {
      assert(Array.isArray(manifest.icons), 'manifest.json must have icons array');
    });
    test('manifest has start_url', () => {
      assert(manifest.start_url, 'manifest.json must have start_url');
    });
    test('manifest has theme_color', () => {
      assert(manifest.theme_color, 'manifest.json must have theme_color');
    });
  }
}

/* ============================================================
   TEST SUITE 8 — README.md
   ============================================================ */
console.log('\n📖 Suite 8: README.md');

const README_FILE = path.join(__dirname, '../../README.md');

test('README.md exists', () => {
  assert(fs.existsSync(README_FILE), 'README.md not found');
});

if (fs.existsSync(README_FILE)) {
  const readme = fs.readFileSync(README_FILE, 'utf8');
  test('README.md mentions S4S Coatings', () => {
    assertIncludes(readme, 'S4S', 'README.md must mention S4S');
  });
  test('README.md has installation section', () => {
    assertIncludes(readme.toLowerCase(), 'install', 'README.md must have installation info');
  });
}

/* ============================================================
   RESULTS SUMMARY
   ============================================================ */
console.log('\n' + '═'.repeat(52));
console.log(`  TOTAL:  ${results.total}`);
console.log(`  PASSED: ${results.passed} ✅`);
console.log(`  FAILED: ${results.failed} ❌`);
console.log('═'.repeat(52));

if (results.failed > 0) {
  process.exit(1);
} else {
  console.log('\n  🎉 All tests passed!\n');
  process.exit(0);
}
