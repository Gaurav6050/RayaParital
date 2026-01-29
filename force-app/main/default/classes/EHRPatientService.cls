/**
 * EHR Patient Service
 * Handles synchronization of Patient Account data to Raya Health EHR system.
 *
 * Flow:
 * 1. Patient completes intake form -> Case (Care Episode) created in Salesforce
 * 2. This service is called with the Case ID
 * 3. It authenticates with Raya Health API (JWT)
 * 4. Creates/Updates patient in EHR using Case (Clinical) and Account (Demographic) data
 * 5. Updates Salesforce Account with EHR Patient ID
 *
 * @author Raya Health
 * @date 2026-01-28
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
   * Async method to sync a patient to EHR based on the current Intake Case
   *
   * @param caseId The Case ID representing the current Care Episode
   */
  @future(callout=true)
  public static void syncPatientToEHR(Id caseId) {
    syncPatientToEHRSync(caseId);
  }

  /**
   * Synchronous method for testing and Queueable execution
   */
  public static void syncPatientToEHRSync(Id caseId) {
    EHR_Integration_Log__c log = new EHR_Integration_Log__c();
    // We will populate Account_Id__c once we query the Case
    log.Integration_Date__c = DateTime.now();

    try {
      // 1. Authenticate to get JWT token
      String accessToken = authenticate();

      if (String.isBlank(accessToken)) {
        // Can't update Account sync status yet as we don't have the ID
        log.Status__c = 'Failed';
        log.Error_Message__c = 'Authentication failed - no token received';
        insertLog(log);
        return;
      }

      // 2. Query Case + Patient data
      Case episode = queryEpisode(caseId);

      if (episode == null) {
        log.Status__c = 'Failed';
        log.Error_Message__c = 'Case not found: ' + caseId;
        insertLog(log);
        return;
      }

      log.Account_Id__c = episode.AccountId;

      // 3. Build and send patient payload
      HttpResponse response = createPatientInEHR(accessToken, episode);

      // 4. Process response
      processEHRResponse(episode.AccountId, response, log);
    } catch (Exception e) {
      log.Status__c = 'Error';
      log.Error_Message__c = e.getMessage()?.abbreviate(32000);
      System.debug(
        'EHR Sync Exception: ' +
          e.getMessage() +
          ' | ' +
          e.getStackTraceString()
      );
    }

    insertLog(log);
  }

  // ==================== AUTHENTICATION ====================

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
    try {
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
    } catch (Exception e) {
      System.debug('EHR Auth Callout Error: ' + e.getMessage());
    }
    return null;
  }

  // ==================== PATIENT CREATION ====================

  /**
   * Creates patient in EHR system using Case data
   */
  private static HttpResponse createPatientInEHR(
    String accessToken,
    Case episode
  ) {
    HttpRequest req = new HttpRequest();
    req.setEndpoint(API_BASE_URL + PATIENTS_ENDPOINT);
    req.setMethod('POST');
    req.setHeader('Content-Type', 'application/json');
    req.setHeader('Accept', 'application/json');
    req.setHeader('Authorization', 'Bearer ' + accessToken);
    req.setTimeout(TIMEOUT_MS);

    Map<String, Object> payload = buildPatientPayload(episode);
    req.setBody(JSON.serialize(payload));

    Http http = new Http();
    return http.send(req);
  }

  /**
   * Builds the patient payload for EHR API
   * Maps Salesforce Case (Clinical) and Account (Demographic) fields
   */
  @TestVisible
  private static Map<String, Object> buildPatientPayload(Case episode) {
    Map<String, Object> payload = new Map<String, Object>();
    Account patient = episode.Account;

    // --- Demographics (From Account) ---
    payload.put('firstName', patient.FirstName);
    payload.put('lastName', patient.LastName);
    payload.put('email', patient.PersonEmail);
    payload.put('phoneNumber', (patient.Phone != null ? patient.Phone : ''));

    if (patient.PersonBirthdate != null) {
      DateTime dt = DateTime.newInstance(
        patient.PersonBirthdate.year(),
        patient.PersonBirthdate.month(),
        patient.PersonBirthdate.day()
      );
      payload.put('dateOfBirth', dt.format('yyyy-MM-dd'));
    }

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

    // Default gender
    payload.put('gender', 'female');

    // --- Clinical Data (From Case/Episode) ---

    // Due date (priority: Case > Account fallback)
    Date dueDate = episode.Baby_Due_Date__c;
    if (dueDate != null) {
      DateTime dueDateDt = DateTime.newInstance(
        dueDate.year(),
        dueDate.month(),
        dueDate.day()
      );
      payload.put('dueDate', dueDateDt.getTime());
    }

    // Pregnancy stage (From Case Support Type)
    if (String.isNotBlank(episode.Support_Type__c)) {
      payload.put(
        'pregnancyStage',
        mapSupportTypeToPregnancyStage(episode.Support_Type__c)
      );
      // Specialties
      payload.put(
        'patientSpecialties',
        mapSupportTypeToSpecialties(episode.Support_Type__c)
      );
    } else {
      payload.put('patientSpecialties', new List<Object>());
    }

    // Placeholders
    payload.put('profilePic', '');
    payload.put('ethnicity', '');
    payload.put('patientLanguages', new List<Object>());

    // --- Insurance Data ---
    List<MemberPlan> plans = [
      SELECT
        Id,
        Name,
        Payer.Name,
        MemberNumber,
        EffectiveFrom,
        EffectiveTo,
        Payment_Method__c
      FROM MemberPlan
      WHERE MemberId = :episode.AccountId
    ];

    if (!plans.isEmpty()) {
      List<Map<String, Object>> insuranceList = new List<Map<String, Object>>();
      for (MemberPlan plan : plans) {
        Map<String, Object> ins = new Map<String, Object>();
        ins.put('customInsurance', plan.Name); // Using Plan Name/Payer Name
        ins.put('insuranceId', plan.MemberNumber);
        ins.put('isPrimary', true); // Assuming first/only is primary for now

        if (plan.EffectiveFrom != null) {
          DateTime startDt = DateTime.newInstance(
            plan.EffectiveFrom.year(),
            plan.EffectiveFrom.month(),
            plan.EffectiveFrom.day()
          );
          ins.put('startDate', startDt.getTime());
        }
        if (plan.EffectiveTo != null) {
          DateTime endDt = DateTime.newInstance(
            plan.EffectiveTo.year(),
            plan.EffectiveTo.month(),
            plan.EffectiveTo.day()
          );
          ins.put('endDate', endDt.getTime());
        }

        // Images excluded per user request
        ins.put('insuranceFront', '');
        ins.put('insuranceBack', '');
        ins.put('documentUrl', '');

        insuranceList.add(ins);
      }
      payload.put('insurance', insuranceList);
    } else {
      payload.put('insurance', new List<Object>());
    }

    return payload;
  }

  private static String mapSupportTypeToPregnancyStage(String supportType) {
    if (String.isBlank(supportType))
      return null;
    // Keeping basic mapping logic safely null for now until enum values confirmed
    return null;
  }

  private static List<Object> mapSupportTypeToSpecialties(String supportType) {
    return new List<Object>();
  }

  // ==================== RESPONSE PROCESSING ====================

  private static void processEHRResponse(
    Id accountId,
    HttpResponse response,
    EHR_Integration_Log__c log
  ) {
    log.Status_Code__c = response.getStatusCode();
    log.Response_Body__c = response.getBody()?.abbreviate(32000);

    if (response.getStatusCode() >= 200 && response.getStatusCode() < 300) {
      // Success
      Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(
        response.getBody()
      );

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

      if (String.isNotBlank(ehrPatientId)) {
        Account updateAcc = new Account(
          Id = accountId,
          EHR_Patient_Id__c = ehrPatientId,
          EHR_Sync_Status__c = 'Synced',
          EHR_Last_Sync_Date__c = DateTime.now()
        );
        update updateAcc;
        log.EHR_Reference_Id__c = ehrPatientId;
      }

      log.Status__c = 'Success';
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
      System.debug('EHR Patient creation failed: ' + response.getStatusCode());
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Queries Case with parent Account fields
   */
  private static Case queryEpisode(Id caseId) {
    List<Case> episodes = [
      SELECT
        Id,
        Status,
        Origin,
        Subject,
        Support_Type__c,
        Baby_Due_Date__c,
        Baby_Birth_Date__c,
        Services_Type__c,
        Doula_Qualities__c,
        AccountId,
        Account.FirstName,
        Account.LastName,
        Account.PersonEmail,
        Account.Phone,
        Account.PersonBirthdate,
        Account.PersonMailingPostalCode
      FROM Case
      WHERE Id = :caseId
      LIMIT 1
    ];
    return episodes.isEmpty() ? null : episodes[0];
  }

  private static void updateAccountSyncStatus(Id accountId, String status) {
    try {
      Account acc = new Account(Id = accountId, EHR_Sync_Status__c = status);
      update acc;
    } catch (Exception e) {
      System.debug('Failed to update sync status: ' + e.getMessage());
    }
  }

  private static void insertLog(EHR_Integration_Log__c log) {
    try {
      insert log;
    } catch (Exception e) {
      System.debug('Failed to insert EHR log: ' + e.getMessage());
    }
  }
}
