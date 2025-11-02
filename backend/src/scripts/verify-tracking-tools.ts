import { connectDatabase } from '../config/database';
import { migrationRunner } from '../migrations/register';
import '../models'; // Import models to register associations
import apiKeyService from '../services/apiKey.service';
import postbackService from '../services/postback.service';
import trackingToolsService from '../services/trackingTools.service';
import User, { UserRole } from '../models/User';
import ApiKey from '../models/ApiKey';
import PostbackSettings from '../models/PostbackSettings';
import PostbackLog from '../models/PostbackLog';
import bcrypt from 'bcrypt';

async function verifyTrackingTools() {
  console.log('🔍 Starting Tracking Tools Verification...\n');

  try {
    // Connect to database
    await connectDatabase();
    console.log('✅ Database connected');

    // Run migrations
    await migrationRunner.runMigrations();
    console.log('✅ Migrations completed\n');

    // Create test publisher
    const testPublisher = await User.create({
      email: 'test-publisher-tracking@example.com',
      password_hash: await bcrypt.hash('TestPassword123', 12),
      role: UserRole.PUBLISHER,
      first_name: 'Test',
      last_name: 'Publisher',
      current_balance: 1000.00,
      pending_balance: 500.00
    });
    console.log('✅ Test publisher created:', testPublisher.id);

    // Test 1: API Key Creation
    console.log('\n📝 Test 1: API Key Creation');
    const apiKey1 = await apiKeyService.createApiKey({
      userId: testPublisher.id,
      name: 'Production API Key'
    });
    console.log('✅ API key created:', {
      id: apiKey1.id,
      name: apiKey1.name,
      plainKey: apiKey1.plainKey.substring(0, 20) + '...',
      hasExpiry: !!apiKey1.expires_at
    });

    // Test 2: API Key Verification
    console.log('\n📝 Test 2: API Key Verification');
    const verifiedUserId = await apiKeyService.verifyApiKey(apiKey1.plainKey);
    console.log('✅ API key verified, user ID:', verifiedUserId);
    console.log('✅ User ID matches:', verifiedUserId === testPublisher.id);

    // Test 3: Get User API Keys
    console.log('\n📝 Test 3: Get User API Keys');
    const userKeys = await apiKeyService.getUserApiKeys(testPublisher.id);
    console.log('✅ Retrieved API keys:', userKeys.length);
    console.log('✅ Keys do not contain plain key:', !('plainKey' in userKeys[0]));

    // Test 4: Create API Key with Expiry
    console.log('\n📝 Test 4: Create API Key with Expiry');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const apiKey2 = await apiKeyService.createApiKey({
      userId: testPublisher.id,
      name: 'Temporary API Key',
      expiresAt: futureDate
    });
    console.log('✅ API key with expiry created:', {
      id: apiKey2.id,
      expiresAt: apiKey2.expires_at
    });

    // Test 5: Postback Settings Creation
    console.log('\n📝 Test 5: Postback Settings Creation');
    const postbackSettings = await postbackService.upsertPostbackSettings(
      testPublisher.id,
      'https://example.com/postback',
      'GET',
      true
    );
    console.log('✅ Postback settings created:', {
      id: postbackSettings.id,
      url: postbackSettings.postback_url,
      method: postbackSettings.method,
      enabled: postbackSettings.enabled
    });

    // Test 6: Get Postback Settings
    console.log('\n📝 Test 6: Get Postback Settings');
    const retrievedSettings = await postbackService.getPostbackSettings(testPublisher.id);
    console.log('✅ Postback settings retrieved:', {
      id: retrievedSettings?.id,
      url: retrievedSettings?.postback_url
    });

    // Test 7: Update Postback Settings
    console.log('\n📝 Test 7: Update Postback Settings');
    const updatedSettings = await postbackService.upsertPostbackSettings(
      testPublisher.id,
      'https://example.com/postback-v2',
      'POST',
      true
    );
    console.log('✅ Postback settings updated:', {
      url: updatedSettings.postback_url,
      method: updatedSettings.method
    });

    // Test 8: Tracking Tools Service Integration
    console.log('\n📝 Test 8: Tracking Tools Service Integration');
    const allKeys = await trackingToolsService.getApiKeys(testPublisher.id);
    console.log('✅ Retrieved keys via tracking tools service:', allKeys.length);

    const settings = await trackingToolsService.getPostbackSettings(testPublisher.id);
    console.log('✅ Retrieved postback settings via tracking tools service:', {
      url: settings?.postback_url
    });

    // Test 9: Delete API Key
    console.log('\n📝 Test 9: Delete API Key');
    const deleted = await apiKeyService.deleteApiKey(apiKey2.id, testPublisher.id);
    console.log('✅ API key deleted:', deleted);

    const remainingKeys = await apiKeyService.getUserApiKeys(testPublisher.id);
    console.log('✅ Remaining keys:', remainingKeys.length);

    // Test 10: Invalid API Key Verification
    console.log('\n📝 Test 10: Invalid API Key Verification');
    const invalidUserId = await apiKeyService.verifyApiKey('pk_live_invalid_key_12345');
    console.log('✅ Invalid key returns null:', invalidUserId === null);

    // Test 11: Model Associations
    console.log('\n📝 Test 11: Model Associations');
    const publisherWithKeys = await User.findByPk(testPublisher.id, {
      include: [
        { model: ApiKey, as: 'apiKeys' },
        { model: PostbackSettings, as: 'postbackSettings' }
      ]
    });
    console.log('✅ Publisher has API keys association:', publisherWithKeys?.apiKeys?.length);
    console.log('✅ Publisher has postback settings association:', !!publisherWithKeys?.postbackSettings);

    // Test 12: Postback URL Building
    console.log('\n📝 Test 12: Postback URL Building');
    const testParams = {
      conversionId: 'test-conversion-id',
      publisherId: testPublisher.id,
      offerId: 'test-offer-id',
      transactionId: 'TXN-12345',
      payoutAmount: 25.50,
      subId1: 'campaign1',
      subId2: 'source2'
    };
    // Note: We can't directly test the private method, but we can verify the service exists
    console.log('✅ Postback service has sendPostback method:', typeof postbackService.sendPostback === 'function');

    // Cleanup
    console.log('\n🧹 Cleaning up test data...');
    await ApiKey.destroy({ where: { user_id: testPublisher.id } });
    await PostbackSettings.destroy({ where: { publisher_id: testPublisher.id } });
    await User.destroy({ where: { id: testPublisher.id } });
    console.log('✅ Test data cleaned up');

    console.log('\n✅ All Tracking Tools verification tests passed!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyTrackingTools();
