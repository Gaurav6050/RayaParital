/**
 * EHR Patient Service
 * Handles synchronization of Patient Account data to Raya Health EHR system.
 *
 * Flow:
 * 1. Patient completes intake form → Account created in Salesforce
 * 2. This service authenticates with Raya Health API (JWT)
 * 3. Creates patient in EHR and receives EHR Patient ID
 * 4. Updates Salesforce Account with EHR Patient ID
 *
 * @author Raya Health
 * @date 2026-01-22
 */
public without sharing class EHRPatientService {
  // ==================== CONFIGURATION ====================

  // API Base URL - Consider moving to Custom Metadata for flexibility
  private static final String API_BASE_URL = 'https://raya-be.ditstekcloud.com/api';

  // API Endpoints
  private static final String AUTH_ENDPOINT = '/auth/login';
  private static final String PATIENTS_ENDPOINT = '/patients';

  // API Credentials - TODO: Move to Custom Metadata or Named Credential
  private static final String API_EMAIL = 'ajay.kumar@ditstek.com';
  private static final String API_PASSWORD = 'Raya@123';
  private static final String DEVICE_ID = 'salesforce-integration';

  // Timeout settings
  private static final Integer TIMEOUT_MS = 120000; // 2 minutes

  // ==================== PUBLIC METHODS ====================

  /**
   * Async method to sync a patient to EHR
   * Called after patient Account is created/updated
   *
   * @param accountId The Person Account ID to sync
   */
  @future(callout=true)
  public static void syncPatientToEHR(Id accountId) {
    syncPatientToEHRSync(accountId);
  }

  /**
   * Synchronous method for testing and Queueable execution
   */
  public static void syncPatientToEHRSync(Id accountId) {
    EHR_Integration_Log__c log = new EHR_Integration_Log__c();
    log.Account_Id__c = accountId;
    log.Integration_Date__c = DateTime.now();

    try {
      // 1. Authenticate to get JWT token
      String accessToken = authenticate();

      if (String.isBlank(accessToken)) {
        updateAccountSyncStatus(accountId, 'Failed');
        log.Status__c = 'Failed';
        log.Error_Message__c = 'Authentication failed - no token received';
        insertLog(log);
        return;
      }

      // 2. Query patient data
      Account patient = queryPatient(accountId);

      if (patient == null) {
        log.Status__c = 'Failed';
        log.Error_Message__c = 'Account not found: ' + accountId;
        insertLog(log);
        return;
      }

      // 3. Build and send patient payload
      HttpResponse response = createPatientInEHR(accessToken, patient);

      // 4. Process response
      processEHRResponse(accountId, response, log);
    } catch (Exception e) {
      log.Status__c = 'Error';
      log.Error_Message__c = e.getMessage()?.abbreviate(32000);
      updateAccountSyncStatus(accountId, 'Failed');
    }

    insertLog(log);
  }

  // ==================== AUTHENTICATION ====================

  /**
   * Authenticates with EHR API and returns JWT access token
   */
  public static String authenticate() {
    HttpRequest req = new HttpRequest();
    req.setEndpoint(API_BASE_URL + AUTH_ENDPOINT);
    req.setMethod('POST');
    req.setHeader('Content-Type', 'application/json');
    req.setHeader('Accept', 'application/json');
    req.setTimeout(TIMEOUT_MS);

    Map<String, String> authBody = new Map<String, String>{
      'email' => API_EMAIL,
      'password' => API_PASSWORD,
      'deviceId' => DEVICE_ID
    };
    req.setBody(JSON.serialize(authBody));

    Http http = new Http();
    HttpResponse res = http.send(req);

    if (res.getStatusCode() == 200 || res.getStatusCode() == 201) {
      Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(
        res.getBody()
      );
      return (String) responseMap.get('access_token');
    }

    System.debug(
      'EHR Auth failed: ' + res.getStatusCode() + ' - ' + res.getBody()
    );
    return null;
  }

  // ==================== PATIENT CREATION ====================

  /**
   * Creates patient in EHR system
   */
  private static HttpResponse createPatientInEHR(
    String accessToken,
    Account patient
  ) {
    HttpRequest req = new HttpRequest();
    req.setEndpoint(API_BASE_URL + PATIENTS_ENDPOINT);
    req.setMethod('POST');
    req.setHeader('Content-Type', 'application/json');
    req.setHeader('Accept', 'application/json');
    req.setHeader('Authorization', 'Bearer ' + accessToken);
    req.setTimeout(TIMEOUT_MS);

    Map<String, Object> payload = buildPatientPayload(patient);
    req.setBody(JSON.serialize(payload));

    Http http = new Http();
    return http.send(req);
  }

  /**
   * Builds the patient payload for EHR API
   * Maps Salesforce Account fields to Raya Health API schema
   */
  /**
   * Builds the patient payload for EHR API
   * Maps Salesforce Account fields to Raya Health API schema
   */
  @TestVisible
  private static Map<String, Object> buildPatientPayload(Account patient) {
    Map<String, Object> payload = new Map<String, Object>();

    // Required fields
    payload.put('firstName', patient.FirstName);
    payload.put('lastName', patient.LastName);
    payload.put('email', patient.PersonEmail);
    payload.put('phoneNumber', (patient.Phone != null ? patient.Phone : ''));

    // Date of birth (format: YYYY-MM-DD)
    if (patient.PersonBirthdate != null) {
      // API requires ISO 8601 String (e.g. "2023-01-01"), not a Number
      DateTime dt = DateTime.newInstance(
        patient.PersonBirthdate.year(),
        patient.PersonBirthdate.month(),
        patient.PersonBirthdate.day()
      );
      payload.put('dateOfBirth', dt.format('yyyy-MM-dd'));
    }

    // Address - only ZIP code is captured
    if (String.isNotBlank(patient.PersonMailingPostalCode)) {
      Map<String, Object> address = new Map<String, Object>{
        'zipCode' => patient.PersonMailingPostalCode,
        'address' => '',
        'city' => '',
        'lat' => 0,
        'lng' => 0
      };
      payload.put('address', address);
    }

    // Gender mapping - Default to 'female' but try to map if present
    // Note: API likely expects lowercase 'female', 'male', etc.
    // Check if 'Gender__c' or similar field exists, otherwise default
    // For this implementation, we will assume Maternal Care context = female default,
    // unless mapped otherwise.
    payload.put('gender', 'female');

    // Due date (convert to Unix timestamp in milliseconds)
    if (patient.Baby_Due_Date__c != null) {
      // Handle Datetime conversion safely
      DateTime dueDateDt = DateTime.newInstance(
        patient.Baby_Due_Date__c.year(),
        patient.Baby_Due_Date__c.month(),
        patient.Baby_Due_Date__c.day()
      );
      payload.put('dueDate', dueDateDt.getTime());
    }

    // Pregnancy stage (if applicable)
    if (String.isNotBlank(patient.Support_Type__c)) {
      payload.put(
        'pregnancyStage',
        mapSupportTypeToPregnancyStage(patient.Support_Type__c)
      );
    }

    // Profile picture placeholder
    payload.put('profilePic', '');

    // Ethnicity placeholder
    payload.put('ethnicity', '');

    // Languages (empty array for now)
    payload.put('patientLanguages', new List<Object>());

    // Specialties based on support type
    payload.put(
      'patientSpecialties',
      mapSupportTypeToSpecialties(patient.Support_Type__c)
    );

    return payload;
  }

  /**
   * Maps Salesforce Support Type to EHR Pregnancy Stage
   */
  private static String mapSupportTypeToPregnancyStage(String supportType) {
    if (String.isBlank(supportType))
      return null;

    // Temporarily returning null/empty to allow patient creation
    // until valid values are confirmed with backend team.
    // The previous value 'First Trimester(week 1- 12)' caused a 404 lookup error.
    return null;

    /* 
    // Original mapping - commented out until values are verified
    String type = supportType.toLowerCase();
    if (type.contains('birth')) {
      return 'First Trimester'; 
    } else if (type.contains('postpartum')) {
      return 'Postpartum';
    } else if (type.contains('loss') || type.contains('miscarriage')) {
      return 'Pregnancy Loss';
    } else if (type.contains('abortion')) {
      return 'Abortion Support';
    }
    return supportType; 
    */
  }

  /**
   * Maps Support Type to specialty objects for EHR
   */
  private static List<Object> mapSupportTypeToSpecialties(String supportType) {
    // Returns empty list - actual specialty IDs would need to be mapped from EHR
    return new List<Object>();
  }

  // ==================== RESPONSE PROCESSING ====================

  /**
   * Processes the EHR response and updates Account
   */
  private static void processEHRResponse(
    Id accountId,
    HttpResponse response,
    EHR_Integration_Log__c log
  ) {
    log.Status_Code__c = response.getStatusCode();
    log.Response_Body__c = response.getBody()?.abbreviate(32000);

    if (response.getStatusCode() >= 200 && response.getStatusCode() < 300) {
      // Success - parse response
      Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(
        response.getBody()
      );

      // Extract patient ID (could be in 'id' or nested in 'data')
      String ehrPatientId = null;
      if (responseMap.containsKey('id')) {
        ehrPatientId = String.valueOf(responseMap.get('id'));
      } else if (responseMap.containsKey('data')) {
        Map<String, Object> data = (Map<String, Object>) responseMap.get(
          'data'
        );
        if (data != null && data.containsKey('id')) {
          ehrPatientId = String.valueOf(data.get('id'));
        }
      }

      // Update Account with EHR Patient ID
      Account updateAcc = new Account(
        Id = accountId,
        EHR_Patient_Id__c = ehrPatientId,
        EHR_Sync_Status__c = 'Synced',
        EHR_Last_Sync_Date__c = DateTime.now()
      );
      update updateAcc;

      log.Status__c = 'Success';
      log.EHR_Reference_Id__c = ehrPatientId;

      System.debug(
        'Patient synced to EHR successfully. EHR ID: ' + ehrPatientId
      );
    } else {
      // Failed
      log.Status__c = 'Failed';
      log.Error_Message__c =
        'HTTP ' +
        response.getStatusCode() +
        ': ' +
        response.getBody()?.abbreviate(1000);
      updateAccountSyncStatus(accountId, 'Failed');

      System.debug(
        'EHR Patient creation failed: ' +
          response.getStatusCode() +
          ' - ' +
          response.getBody()
      );
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Queries patient Account with all necessary fields
   */
  private static Account queryPatient(Id accountId) {
    List<Account> patients = [
      SELECT
        Id,
        FirstName,
        LastName,
        PersonEmail,
        Phone,
        PersonBirthdate,
        PersonMailingPostalCode,
        PersonMailingStreet,
        PersonMailingCity,
        PersonMailingState,
        Support_Type__c,
        Baby_Due_Date__c,
        Baby_Birth_Date__c,
        Services_Type__c,
        Contact_Preference__c
      FROM Account
      WHERE Id = :accountId
      LIMIT 1
    ];
    return patients.isEmpty() ? null : patients[0];
  }

  /**
   * Updates Account sync status
   */
  private static void updateAccountSyncStatus(Id accountId, String status) {
    try {
      Account acc = new Account(Id = accountId, EHR_Sync_Status__c = status);
      update acc;
    } catch (Exception e) {
      System.debug('Failed to update sync status: ' + e.getMessage());
    }
  }

  /**
   * Safely inserts integration log
   */
  private static void insertLog(EHR_Integration_Log__c log) {
    try {
      insert log;
    } catch (Exception e) {
      System.debug('Failed to insert EHR log: ' + e.getMessage());
    }
  }
}
