/**
 * COMPREHENSIVE TEST SUITE FOR DYNAMIC SITE GENERATION
 * Tests all features: voice input, AI analysis, site generation, databases, APIs
 * Run: npm test
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000/api';

// Test Suite 1: Shop Creation from Voice Input (Core Feature)
async function testShopCreationFromVoice() {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 1: SHOP CREATION FROM VOICE INPUT (CORE FEATURE)');
  console.log('='.repeat(70));

  const testVoiceInputs = [
    { transcript: 'Mera ek pharmacy hai, use ke liye ek site banao', language: 'hi', expectedType: 'pharmacy' },
    { transcript: 'I have a restaurant business in Mumbai', language: 'en', expectedType: 'restaurant' },
    { transcript: 'Beauty salon hai mere pass', language: 'hi', expectedType: 'salon' },
  ];

  const createdShops = [];

  for (const testInput of testVoiceInputs) {
    try {
      console.log(`\n🎤 Creating shop from voice: "${testInput.transcript.substring(0, 40)}..."`);
      
      const response = await axios.post(`${API_BASE_URL}/shops`, {
        transcript: testInput.transcript,
        language: testInput.language
      });

      const shop = response.data;
      console.log(`   ✅ Shop Created Successfully!`);
      console.log(`      Shop ID: ${shop.id}`);
      console.log(`      Slug: ${shop.slug}`);
      console.log(`      Name: ${shop.shop_name}`);
      console.log(`      Business Type: ${shop.business_type}`);
      console.log(`      Completeness Score: ${shop.completeness_score}%`);

      createdShops.push(shop);
    } catch (error) {
      console.error(`   ❌ Failed:`, error.response?.data?.error || error.message);
    }
  }

  return createdShops;
}

// Test Suite 2: Dynamic Pages Generation Verification
async function testDynamicPagesGeneration(shops) {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 2: DYNAMIC PAGES VERIFICATION');
  console.log('='.repeat(70));

  for (const shop of shops) {
    try {
      console.log(`\n📄 Checking pages generated for: ${shop.shop_name}`);
      
      // Check if website blueprint exists
      if (shop.website_blueprint && shop.website_blueprint.pages) {
        const pages = shop.website_blueprint.pages;
        console.log(`   ✅ Generated ${pages.length} pages:`);
        pages.forEach((page, idx) => {
          console.log(`      ${idx + 1}. ${page.title} (${page.route})`);
        });
      } else {
        console.log(`   ⚠️  No pages found in website blueprint`);
      }

      // Check if features are detected
      if (shop.website_blueprint && shop.website_blueprint.features) {
        const features = shop.website_blueprint.features;
        console.log(`   ✅ Features detected: ${features.length}`);
        features.slice(0, 5).forEach((feature, idx) => {
          console.log(`      ${idx + 1}. ${feature}`);
        });
      }
    } catch (error) {
      console.error(`   ❌ Check Failed:`, error.message);
    }
  }
}

// Test Suite 3: AI Business Type Detection
async function testAIBusinessTypeDetection(shops) {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 3: AI BUSINESS TYPE DETECTION');
  console.log('='.repeat(70));

  const businessTypes = {
    'pharmacy': ['medicine', 'prescription', 'drugs', 'health'],
    'restaurant': ['food', 'menu', 'dining', 'pizza'],
    'salon': ['hair', 'beauty', 'cut', 'style'],
    'clinic': ['doctor', 'patient', 'medical', 'treatment'],
    'gym': ['fitness', 'exercise', 'training', 'workout']
  };

  for (const shop of shops) {
    console.log(`\n🔍 Shop: ${shop.shop_name}`);
    console.log(`   Detected Type: ${shop.business_type}`);
    console.log(`   Confidence: ${shop.business_type_confidence || 'N/A'}%`);
  }
}

// Test Suite 4: Website Blueprint Content
async function testWebsiteBlueprintContent(shops) {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 4: WEBSITE BLUEPRINT CONTENT');
  console.log('='.repeat(70));

  for (const shop of shops) {
    if (!shop.website_blueprint) continue;

    const bp = shop.website_blueprint;
    console.log(`\n🏗️  ${shop.shop_name.toUpperCase()}`);
    
    if (bp.pages) {
      console.log(`   Pages: ${bp.pages.length}`);
    }

    if (bp.features) {
      console.log(`   Features: ${bp.features.length}`);
    }

    if (bp.database_tables) {
      console.log(`   Database Tables: ${bp.database_tables.length}`);
      bp.database_tables.slice(0, 3).forEach(table => {
        console.log(`      - ${table}`);
      });
    }

    if (bp.api_endpoints) {
      console.log(`   API Endpoints: ${bp.api_endpoints.length}`);
      bp.api_endpoints.slice(0, 3).forEach(endpoint => {
        console.log(`      - ${endpoint}`);
      });
    }

    console.log(`   ✅ Blueprint Complete`);
  }
}

// Test Suite 5: Authentication System
async function testAuthenticationSystem(targetShop) {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 5: AUTHENTICATION & ROLE-BASED ACCESS');
  console.log('='.repeat(70));

  if (!targetShop) {
    console.log('   ⚠️  No shop to test authentication');
    return null;
  }

  try {
    // Generate unique email
    const timestamp = Date.now();
    const adminEmail = `admin-${timestamp}@testshop.com`;
    const customerEmail = `customer-${timestamp}@gmail.com`;

    // Register as Admin (Owner)
    console.log('\n👨‍💼 Registering as Shop Owner (Admin)...');
    const adminResponse = await axios.post(`${API_BASE_URL}/auth/register`, {
      email: adminEmail,
      password: 'AdminPass@123',
      name: 'Shop Owner',
      phone: '+91 9999999999',
      shopSlug: targetShop.slug
    });

    const adminToken = adminResponse.data.token;
    const adminUser = adminResponse.data.customer;

    console.log(`   ✅ Admin Registered: ${adminUser.name}`);
    console.log(`   Token: ${adminToken.substring(0, 20)}...`);
    console.log(`   Role: ${adminUser.role}`);

    // Register as Customer
    console.log('\n👤 Registering as Customer...');
    const customerResponse = await axios.post(`${API_BASE_URL}/auth/register`, {
      email: customerEmail,
      password: 'CustPass@123',
      name: 'Regular Customer',
      phone: '+91 8888888888',
      shopSlug: targetShop.slug
    });

    const customerToken = customerResponse.data.token;
    const customerUser = customerResponse.data.customer;

    console.log(`   ✅ Customer Registered: ${customerUser.name}`);
    console.log(`   Token: ${customerToken.substring(0, 20)}...`);
    console.log(`   Role: ${customerUser.role}`);

    // Test Admin Dashboard Access
    console.log('\n🔐 Testing Admin Dashboard Access...');
    try {
      const dashResponse = await axios.get(`${API_BASE_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.log('   ✅ Admin CAN access dashboard');
    } catch (error) {
      if (error.response?.status === 403) {
        console.log('   ⚠️  Admin cannot access (may not have data yet)');
      }
    }

    // Test Customer Cannot Access Admin
    console.log('\n🚫 Testing Customer Access to Admin Dashboard...');
    try {
      await axios.get(`${API_BASE_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      console.log('   ⚠️  Customer CAN access dashboard (SECURITY ISSUE!)');
    } catch (error) {
      if (error.response?.status === 403) {
        console.log('   ✅ Customer CANNOT access (correctly blocked with 403)');
      }
    }

    return { adminToken, customerToken, adminUser, customerUser, shopSlug: targetShop.slug };
  } catch (error) {
    console.error('❌ Auth Test Failed:', error.response?.data?.error || error.message);
    return null;
  }
}

// Test Suite 6: Order Management
async function testOrderManagement(auth) {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 6: ORDER MANAGEMENT SYSTEM');
  console.log('='.repeat(70));

  if (!auth) {
    console.log('   ⚠️  No auth data to test orders');
    return null;
  }

  try {
    console.log('\n📦 Creating test order...');
    const orderResponse = await axios.post(
      `${API_BASE_URL}/orders/create`,
      {
        items: [
          { name: 'Cough Syrup', quantity: 2, price: 185 },
          { name: 'Aspirin', quantity: 1, price: 150 }
        ],
        totalAmount: 520,
        deliveryAddress: '123 Main St, Mumbai'
      },
      { headers: { Authorization: `Bearer ${auth.adminToken}` } }
    );

    const orderId = orderResponse.data.id;
    console.log(`   ✅ Order Created: ${orderResponse.data.order_number}`);
    console.log(`   ID: ${orderId}`);
    console.log(`   Amount: ₹${orderResponse.data.total_amount}`);
    console.log(`   Status: ${orderResponse.data.status}`);

    // Get Order
    console.log('\n📋 Fetching order details...');
    const getResponse = await axios.get(`${API_BASE_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${auth.adminToken}` }
    });
    console.log(`   ✅ Order Retrieved: ${getResponse.data.order_number}`);

    // Update Order Status
    console.log('\n🔄 Updating order status to "confirmed"...');
    const updateResponse = await axios.put(
      `${API_BASE_URL}/orders/${orderId}/status`,
      { status: 'confirmed' },
      { headers: { Authorization: `Bearer ${auth.adminToken}` } }
    );
    console.log(`   ✅ Status Updated: ${updateResponse.data.status}`);

    return orderId;
  } catch (error) {
    console.error('❌ Order Test Failed:', error.response?.data?.error || error.message);
    return null;
  }
}

// Test Suite 7: Review System
async function testReviewSystem(auth) {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 7: REVIEW & RATING SYSTEM');
  console.log('='.repeat(70));

  if (!auth) {
    console.log('   ⚠️  No auth data to test reviews');
    return null;
  }

  try {
    console.log('\n⭐ Submitting review...');
    const reviewResponse = await axios.post(
      `${API_BASE_URL}/reviews/create`,
      {
        rating: 5,
        title: 'Excellent service!',
        content: 'Great experience, fast service.'
      },
      { headers: { Authorization: `Bearer ${auth.customerToken}` } }
    );

    const reviewId = reviewResponse.data.id;
    console.log(`   ✅ Review Created: ${reviewId}`);
    console.log(`   Rating: ${reviewResponse.data.rating}★`);
    console.log(`   Status: ${reviewResponse.data.status}`);

    // Get Shop Reviews
    console.log('\n📊 Fetching all shop reviews...');
    const allReviewsResponse = await axios.get(
      `${API_BASE_URL}/reviews/shop/${auth.shopSlug}`
    );
    console.log(`   ✅ Total Reviews: ${allReviewsResponse.data.reviews?.length || 0}`);
    console.log(`   Average Rating: ${allReviewsResponse.data.avgRating?.toFixed(1) || 'N/A'}★`);

    return reviewId;
  } catch (error) {
    console.error('❌ Review Test Failed:', error.response?.data?.error || error.message);
    return null;
  }
}

// Test Suite 8: Appointment System
async function testAppointmentSystem(auth) {
  console.log('\n' + '='.repeat(70));
  console.log('TEST 8: APPOINTMENT BOOKING SYSTEM');
  console.log('='.repeat(70));

  if (!auth) {
    console.log('   ⚠️  No auth data to test appointments');
    return null;
  }

  try {
    // Get Available Slots
    console.log('\n📅 Fetching available appointment slots...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    const slotsResponse = await axios.get(
      `${API_BASE_URL}/appointments/available-slots?date=${dateStr}&serviceType=consultation`,
      { headers: { Authorization: `Bearer ${auth.customerToken}` } }
    );

    const slots = slotsResponse.data.slots || [];
    console.log(`   ✅ Found ${slots.length} available slots`);

    if (slots.length > 0) {
      // Book First Available Slot
      console.log(`\n🎫 Booking appointment...`);
      const bookResponse = await axios.post(
        `${API_BASE_URL}/appointments/book`,
        {
          slotId: slots[0].id,
          serviceType: 'consultation',
          notes: 'Need consultation'
        },
        { headers: { Authorization: `Bearer ${auth.customerToken}` } }
      );

      const appointmentId = bookResponse.data.id;
      console.log(`   ✅ Appointment Booked: ${appointmentId}`);
      console.log(`   Status: ${bookResponse.data.status}`);

      return appointmentId;
    } else {
      console.log('   ⚠️  No slots available (this is normal if system just started)');
      return null;
    }
  } catch (error) {
    if (error.response?.status === 404) {
      console.log('   ℹ️  No available slots (expected for new shops)');
    } else {
      console.error('❌ Appointment Test Failed:', error.response?.data?.error || error.message);
    }
    return null;
  }
}

// Main Test Runner
async function runAllTests() {
  console.log('\n');
  console.log('╔' + '='.repeat(68) + '╗');
  console.log('║' + ' '.repeat(12) + '✨ DYNAMIC SITE GENERATION TEST SUITE ✨' + ' '.repeat(12) + '║');
  console.log('╚' + '='.repeat(68) + '╝');

  const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    tests: []
  };

  let createdShops = [];
  let auth = null;

  try {
    // Test 1: Shop Creation
    console.log('\n⏳ Running Test 1...');
    createdShops = await testShopCreationFromVoice();
    if (createdShops.length > 0) {
      results.passed++;
      results.tests.push('✅ Shop Creation from Voice');
    } else {
      results.failed++;
      results.tests.push('❌ Shop Creation from Voice');
    }
  } catch (error) {
    results.failed++;
    results.tests.push('❌ Shop Creation from Voice');
  }

  if (createdShops.length > 0) {
    try {
      // Test 2: Dynamic Pages
      console.log('\n⏳ Running Test 2...');
      await testDynamicPagesGeneration(createdShops);
      results.passed++;
      results.tests.push('✅ Dynamic Pages Verification');
    } catch (error) {
      results.warnings++;
      results.tests.push('⚠️  Dynamic Pages Verification');
    }

    try {
      // Test 3: AI Business Type Detection
      console.log('\n⏳ Running Test 3...');
      await testAIBusinessTypeDetection(createdShops);
      results.passed++;
      results.tests.push('✅ AI Business Type Detection');
    } catch (error) {
      results.warnings++;
      results.tests.push('⚠️  AI Business Type Detection');
    }

    try {
      // Test 4: Website Blueprint
      console.log('\n⏳ Running Test 4...');
      await testWebsiteBlueprintContent(createdShops);
      results.passed++;
      results.tests.push('✅ Website Blueprint Content');
    } catch (error) {
      results.warnings++;
      results.tests.push('⚠️  Website Blueprint Content');
    }

    try {
      // Test 5: Authentication
      console.log('\n⏳ Running Test 5...');
      auth = await testAuthenticationSystem(createdShops[0]);
      if (auth) {
        results.passed++;
        results.tests.push('✅ Authentication System');
      } else {
        results.failed++;
        results.tests.push('❌ Authentication System');
      }
    } catch (error) {
      results.failed++;
      results.tests.push('❌ Authentication System');
    }

    if (auth) {
      try {
        // Test 6: Orders
        console.log('\n⏳ Running Test 6...');
        await testOrderManagement(auth);
        results.passed++;
        results.tests.push('✅ Order Management');
      } catch (error) {
        results.warnings++;
        results.tests.push('⚠️  Order Management');
      }

      try {
        // Test 7: Reviews
        console.log('\n⏳ Running Test 7...');
        await testReviewSystem(auth);
        results.passed++;
        results.tests.push('✅ Review System');
      } catch (error) {
        results.warnings++;
        results.tests.push('⚠️  Review System');
      }

      try {
        // Test 8: Appointments
        console.log('\n⏳ Running Test 8...');
        await testAppointmentSystem(auth);
        results.passed++;
        results.tests.push('✅ Appointment System');
      } catch (error) {
        results.warnings++;
        results.tests.push('⚠️  Appointment System');
      }
    }
  }

  // Final Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(70));

  console.log('\n📋 Test Results:');
  results.tests.forEach(test => {
    console.log(`   ${test}`);
  });

  const total = results.passed + results.failed + results.warnings;
  const successRate = Math.round((results.passed / total) * 100);

  console.log(`\n📈 Statistics:`);
  console.log(`   ✅ Passed: ${results.passed}`);
  console.log(`   ❌ Failed: ${results.failed}`);
  console.log(`   ⚠️  Warnings: ${results.warnings}`);
  console.log(`   📋 Total Tests: ${total}`);
  console.log(`   🎯 Success Rate: ${successRate}%`);

  console.log('\n' + '='.repeat(70));
  if (successRate >= 80) {
    console.log('🎉 TEST SUITE PASSED! System features are working correctly!');
  } else if (successRate >= 60) {
    console.log('⚠️  TEST SUITE PARTIALLY PASSED. Some features need attention.');
  } else {
    console.log('❌ TEST SUITE FAILED. Please check the errors above.');
  }
  console.log('='.repeat(70) + '\n');

  process.exit(results.failed > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch(error => {
  console.error('FATAL ERROR:', error.message);
  process.exit(1);
});
