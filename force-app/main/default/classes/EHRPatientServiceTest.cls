/**
 * Test class for EHRPatientService
 * Tests patient sync to Raya Health EHR with mock HTTP callouts
 *
 * @author Raya Health
 * @date 2026-01-22
 */
@isTest
private class EHRPatientServiceTest {
  /**
   * Setup test data
   */
  @TestSetup
  static void setupTestData() {
    // Get Person Account record type
    Id personAccountRecordTypeId = Schema.SObjectType.Account
      .getRecordTypeInfosByDeveloperName()
      .get('PersonAccount')
      .getRecordTypeId();

    // Create test patient Account
    Account testPatient = new Account(
      FirstName = 'Test',
      LastName = 'Patient',
      PersonEmail = 'test.patient@example.com',
      Phone = '5551234567',
      PersonBirthdate = Date.valueOf('1990-05-15'),
      PersonMailingPostalCode = '90210',
      RecordTypeId = personAccountRecordTypeId,
      Support_Type__c = 'Birth Support',
      Baby_Due_Date__c = Date.today().addDays(90)
    );
    insert testPatient;
  }

  /**
   * Test successful patient sync to EHR
   */
  @isTest
  static void testSyncPatientSuccess() {
    Account patient = [
      SELECT Id
      FROM Account
      WHERE PersonEmail = 'test.patient@example.com'
      LIMIT 1
    ];

    // Mock successful auth and patient creation
    Test.setMock(HttpCalloutMock.class, new EHRPatientMockSuccess());

    Test.startTest();
    EHRPatientService.syncPatientToEHR(patient.Id);
    Test.stopTest();

    // Verify Account was updated
    Account updatedPatient = [
      SELECT Id, EHR_Patient_Id__c, EHR_Sync_Status__c, EHR_Last_Sync_Date__c
      FROM Account
      WHERE Id = :patient.Id
    ];

    System.assertEquals(
      'ehr-patient-uuid-12345',
      updatedPatient.EHR_Patient_Id__c,
      'EHR Patient ID should be populated'
    );
    System.assertEquals(
      'Synced',
      updatedPatient.EHR_Sync_Status__c,
      'Sync status should be Synced'
    );
    System.assertNotEquals(
      null,
      updatedPatient.EHR_Last_Sync_Date__c,
      'Last sync date should be populated'
    );
  }

  /**
   * Test sync with authentication failure
   */
  @isTest
  static void testSyncPatientAuthFailure() {
    Account patient = [
      SELECT Id
      FROM Account
      WHERE PersonEmail = 'test.patient@example.com'
      LIMIT 1
    ];

    // Mock auth failure
    Test.setMock(HttpCalloutMock.class, new EHRPatientMockAuthFailure());

    Test.startTest();
    EHRPatientService.syncPatientToEHR(patient.Id);
    Test.stopTest();

    // Verify Account sync status is Failed
    Account updatedPatient = [
      SELECT Id, EHR_Patient_Id__c, EHR_Sync_Status__c
      FROM Account
      WHERE Id = :patient.Id
    ];

    System.assertEquals(
      null,
      updatedPatient.EHR_Patient_Id__c,
      'EHR Patient ID should not be set on failure'
    );
    System.assertEquals(
      'Failed',
      updatedPatient.EHR_Sync_Status__c,
      'Sync status should be Failed'
    );
  }

  /**
   * Test sync with patient creation failure
   */
  @isTest
  static void testSyncPatientCreationFailure() {
    Account patient = [
      SELECT Id
      FROM Account
      WHERE PersonEmail = 'test.patient@example.com'
      LIMIT 1
    ];

    // Mock patient creation failure (auth succeeds)
    Test.setMock(HttpCalloutMock.class, new EHRPatientMockCreateFailure());

    Test.startTest();
    EHRPatientService.syncPatientToEHR(patient.Id);
    Test.stopTest();

    Account updatedPatient = [
      SELECT Id, EHR_Sync_Status__c
      FROM Account
      WHERE Id = :patient.Id
    ];

    System.assertEquals(
      'Failed',
      updatedPatient.EHR_Sync_Status__c,
      'Sync status should be Failed on creation error'
    );
  }

  /**
   * Test buildPatientPayload method
   */
  @isTest
  static void testBuildPatientPayload() {
    Account patient = [
      SELECT
        Id,
        FirstName,
        LastName,
        PersonEmail,
        Phone,
        PersonBirthdate,
        PersonMailingPostalCode,
        Support_Type__c,
        Baby_Due_Date__c
      FROM Account
      WHERE PersonEmail = 'test.patient@example.com'
      LIMIT 1
    ];

    Test.startTest();
    Map<String, Object> payload = EHRPatientService.buildPatientPayload(
      patient
    );
    Test.stopTest();

    System.assertEquals(
      'Test',
      payload.get('firstName'),
      'First name should match'
    );
    System.assertEquals(
      'Patient',
      payload.get('lastName'),
      'Last name should match'
    );
    System.assertEquals(
      'test.patient@example.com',
      payload.get('email'),
      'Email should match'
    );
    System.assertEquals(
      '5551234567',
      payload.get('phoneNumber'),
      'Phone should match'
    );
    System.assertNotEquals(
      null,
      payload.get('address'),
      'Address should be present'
    );
  }

  /**
   * Test authenticate method
   */
  @isTest
  static void testAuthenticate() {
    Test.setMock(HttpCalloutMock.class, new EHRPatientMockSuccess());

    Test.startTest();
    String token = EHRPatientService.authenticate();
    Test.stopTest();

    System.assertNotEquals(null, token, 'Token should be returned');
    System.assert(
      token.startsWith('mock_jwt_token'),
      'Token should be the mock token'
    );
  }

  /**
   * Test sync with non-existent Account
   */
  @isTest
  static void testSyncNonExistentAccount() {
    // Use a fake Account ID that doesn't exist
    Id fakeAccountId = '001000000000000AAA';

    Test.setMock(HttpCalloutMock.class, new EHRPatientMockSuccess());

    Test.startTest();
    // Should not throw exception
    EHRPatientService.syncPatientToEHRSync(fakeAccountId);
    Test.stopTest();

    // Verify no exception was thrown
    System.assert(true, 'Method should handle non-existent account gracefully');
  }

  // ==================== MOCK CLASSES ====================

  /**
   * Mock for successful auth and patient creation
   */
  private class EHRPatientMockSuccess implements HttpCalloutMock {
    public HttpResponse respond(HttpRequest req) {
      HttpResponse res = new HttpResponse();
      res.setHeader('Content-Type', 'application/json');

      if (req.getEndpoint().contains('/auth/login')) {
        // Auth response
        res.setStatusCode(200);
        res.setBody(
          '{"access_token": "mock_jwt_token_12345", "refresh_token": "mock_refresh"}'
        );
      } else if (req.getEndpoint().contains('/patients')) {
        // Patient creation response
        res.setStatusCode(201);
        res.setBody(
          '{"id": "ehr-patient-uuid-12345", "message": "Patient created successfully"}'
        );
      } else {
        res.setStatusCode(404);
        res.setBody('{"error": "Not found"}');
      }

      return res;
    }
  }

  /**
   * Mock for authentication failure
   */
  private class EHRPatientMockAuthFailure implements HttpCalloutMock {
    public HttpResponse respond(HttpRequest req) {
      HttpResponse res = new HttpResponse();
      res.setHeader('Content-Type', 'application/json');
      res.setStatusCode(401);
      res.setBody('{"error": "Invalid credentials"}');
      return res;
    }
  }

  /**
   * Mock for auth success but patient creation failure
   */
  private class EHRPatientMockCreateFailure implements HttpCalloutMock {
    private Integer callCount = 0;

    public HttpResponse respond(HttpRequest req) {
      HttpResponse res = new HttpResponse();
      res.setHeader('Content-Type', 'application/json');

      if (req.getEndpoint().contains('/auth/login')) {
        res.setStatusCode(200);
        res.setBody('{"access_token": "mock_jwt_token_12345"}');
      } else {
        res.setStatusCode(500);
        res.setBody(
          '{"error": "Internal server error", "message": "Failed to create patient"}'
        );
      }

      return res;
    }
  }
}
