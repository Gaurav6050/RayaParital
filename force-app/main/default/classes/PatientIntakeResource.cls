@RestResource(urlMapping='/PatientIntake/v1/*')
global without sharing class PatientIntakeResource {
  global class POCRequest {
    public String firstName;

    public String lastName;

    public String email;

    public String phone;

    public String supportType;

    // Only ZIP code is collected (address, city, state removed from form)
    public String zip;

    public String deliveryLocation;

    public Boolean deliveryUnknown;

    public String deliveryNotes;

    public String dob;

    public String babyDueDate;

    public List<String> selectedServices;

    public String doulaPreferences;

    public String accountId;

    public String formStatus;

    public String otherInsurance;

    // Insurance Fields

    public Boolean wantInsuranceCheck;

    public String insuranceProvider;

    public String memberId;

    public String paymentMethod;

    // File Data

    public String insuranceFrontBase64;

    public String insuranceFrontName;

    public String insuranceBackBase64;

    public String insuranceBackName;

    // Age Compliance Fields

    public String ageComplianceStatus;

    public Boolean isCaliforniaMinor;

    // Contact Preferences
    public String preferredContactMethod;
    public Boolean smsConsent;
  }

  @HttpPost
  global static String createPatient() {
    RestRequest req = RestContext.request;

    RestResponse res = RestContext.response;

    try {
      String requestBody = req.requestBody.toString();

      POCRequest data = (POCRequest) JSON.deserialize(
        requestBody,
        POCRequest.class
      );

      Id personAccountRecordTypeId = Schema.SObjectType.Account
        .getRecordTypeInfosByDeveloperName()
        .get('PersonAccount')
        .getRecordTypeId();

      Boolean isExisting = false;
      Account patient;
      // 1. Try to find by Email (PRIORITY for Returning Users)

      if (String.isNotBlank(data.email)) {
        List<Account> existingByEmail = [
          SELECT
            Id,
            FirstName,
            LastName,
            PersonEmail,
            Phone,
            PersonMailingStreet,
            PersonMailingCity,
            PersonMailingState,
            PersonMailingPostalCode,
            Support_Type__c,
            PersonBirthdate,
            Baby_Due_Date__c,
            Baby_Birth_Date__c,
            Loss_Date__c,
            Abortion_Date__c,
            Planned_Delivery_Location__c,
            Care_Location__c,
            Delivery_Unknown__c,
            Delivery_Notes__c,
            Services_Type__c,
            Doula_Qualities__c,
            Contact_Preference__c,
            SMS_Consent__c,
            Age_Compliance_Status__c,
            CA_Minor_Flag__c,
            Form_Status__c,
            Other_Insurance__c,
            EHR_Sync_Status__c,
            EHR_Patient_Id__c
          FROM Account
          WHERE
            RecordTypeId = :personAccountRecordTypeId
            AND PersonEmail = :data.email
          LIMIT 1
        ];

        if (!existingByEmail.isEmpty()) {
          patient = existingByEmail[0];
          isExisting = true; // Only flag as existing if found by Email
        }
      }

      // 2. Try to find by ID (Session Resume)

      if (patient == null && String.isNotBlank(data.accountId)) {
        List<Account> existingById = [
          SELECT Id
          FROM Account
          WHERE Id = :data.accountId
          LIMIT 1
        ];

        if (!existingById.isEmpty()) {
          patient = existingById[0];
          // Do NOT set isExisting = true here, as this is just the current session
        }
      }

      // 3. Create New if not found

      if (patient == null) {
        patient = new Account();

        patient.RecordTypeId = personAccountRecordTypeId;
      }

      patient.FirstName = data.firstName;

      patient.LastName = data.lastName;

      patient.PersonEmail = data.email;

      patient.Phone = data.phone;

      // Only ZIP code is collected from the form
      patient.PersonMailingPostalCode = data.zip;

      // Map Support Type

      // Map Support Type and normalize with stricter logic
      if (String.isNotBlank(data.supportType)) {
        String inputType = data.supportType.toLowerCase().trim();
        if (inputType.contains('birth')) {
          patient.Support_Type__c = 'Birth Support';
        } else if (
          inputType.contains('loss') || inputType.contains('miscarriage')
        ) {
          patient.Support_Type__c = 'Pregnancy Loss';
        } else if (inputType.contains('abortion')) {
          patient.Support_Type__c = 'Abortion Support';
        } else if (inputType.contains('postpartum')) {
          patient.Support_Type__c = 'Postpartum Support';
        } else {
          // Default fallback to 'Birth Support' if unknown, or leave blank to be safe?
          // Better to leave blank if unknown to avoid bad data, OR map strictly if it matches existing
          patient.Support_Type__c = data.supportType;
        }
      }

      if (String.isNotBlank(data.dob))
        patient.PersonBirthdate = Date.valueOf(data.dob);

      if (String.isNotBlank(data.babyDueDate)) {
        Date relevantDate = Date.valueOf(data.babyDueDate);
        String typeCheck = (String.isNotBlank(data.supportType))
          ? data.supportType.toLowerCase()
          : '';

        if (typeCheck.contains('birth')) {
          patient.Baby_Due_Date__c = relevantDate;
        } else if (typeCheck.contains('postpartum')) {
          patient.Baby_Birth_Date__c = relevantDate;
        } else if (
          typeCheck.contains('loss') || typeCheck.contains('miscarriage')
        ) {
          patient.Loss_Date__c = relevantDate;
        } else if (typeCheck.contains('abortion')) {
          patient.Abortion_Date__c = relevantDate;
        } else {
          // Default fallbacks
          patient.Baby_Due_Date__c = relevantDate;
        }
      }

      String typeCheck = (String.isNotBlank(data.supportType))
        ? data.supportType.toLowerCase()
        : '';

      if (typeCheck.contains('birth')) {
        patient.Planned_Delivery_Location__c = data.deliveryLocation;
      } else {
        // For Postpartum, Loss, Abortion (or others)
        patient.Care_Location__c = data.deliveryLocation;
      }

      patient.Delivery_Unknown__c = (data.deliveryUnknown == true);

      patient.Delivery_Notes__c = data.deliveryNotes;

      if (data.selectedServices != null && !data.selectedServices.isEmpty()) {
        patient.Services_Type__c = String.join(data.selectedServices, ';');
      }

      patient.Doula_Qualities__c = data.doulaPreferences;

      patient.Form_Status__c = data.formStatus;

      patient.Other_Insurance__c = data.otherInsurance;

      // Map Age Compliance Fields

      if (String.isNotBlank(data.ageComplianceStatus)) {
        patient.Age_Compliance_Status__c = data.ageComplianceStatus;
      }

      if (data.isCaliforniaMinor != null) {
        patient.CA_Minor_Flag__c = data.isCaliforniaMinor;
      }

      // Map Contact Preference
      if (String.isNotBlank(data.preferredContactMethod)) {
        if (data.preferredContactMethod == 'text') {
          patient.Contact_Preference__c = 'Text Message';
        } else if (data.preferredContactMethod == 'phone') {
          patient.Contact_Preference__c = 'Phone Call';
        } else if (data.preferredContactMethod == 'email') {
          patient.Contact_Preference__c = 'Email'; // Or rely on implicit if case matches
        } else {
          patient.Contact_Preference__c = data.preferredContactMethod;
        }
      }

      if (data.smsConsent != null) {
        patient.SMS_Consent__c = data.smsConsent;
      }

      upsert patient;

      // ============ EHR SYNC FOR NEW PATIENTS ============
      // Trigger EHR sync for new patients with completed forms
      // ============ EHR SYNC LOGIC ============
      // Trigger EHR sync for new patients OR existing patients who haven't been synced yet
      // Check if status is 'complete' (robust check)
      Boolean isFormComplete =
        String.isNotBlank(data.formStatus) &&
        data.formStatus.toLowerCase().contains('complete');
      Boolean needsSync =
        !isExisting || String.isBlank(patient.EHR_Patient_Id__c);

      if (isFormComplete && needsSync) {
        patient.EHR_Sync_Status__c = 'Pending';
        update patient;
        // Async callout to create patient in EHR and get EHR Patient ID
        EHRPatientService.syncPatientToEHR(patient.Id);
      }
      // ===================================================

      // Handle Insurance

      if (
        data.wantInsuranceCheck == true &&
        String.isNotBlank(data.insuranceProvider)
      ) {
        createInsuranceRecords(patient.Id, data);
      }

      // --- CRITICAL UPDATE: Fire Platform Event to trigger Outbound ---

      Patient_Journey_Event__e evt = new Patient_Journey_Event__e();

      evt.Record_Id__c = patient.Id;

      evt.Event_Type__c = 'INTAKE_SUBMISSION';

      EventBus.publish(evt);

      // ---------------------------------------------------------------

      // SAFE RESPONSE: No PII, just status flags (HIPAA Compliant)
      Map<String, Object> response = new Map<String, Object>{
        'status' => 'success',
        'id' => patient.Id,
        'isExisting' => String.valueOf(isExisting)
      };

      // REMOVED: The 'existingData' map block to prevent PII exposure before submission

      return JSON.serialize(response);
    } catch (Exception e) {
      res.statusCode = 500;

      return JSON.serialize(
        new Map<String, String>{
          'status' => 'error',
          'message' => e.getMessage() +
          ' | Trace: ' +
          e.getStackTraceString()
        }
      );
    }
  }

  private static void createInsuranceRecords(Id patientId, POCRequest data) {
    Map<String, String> payerMap = new Map<String, String>{
      'medi-cal' => 'Medi-Cal',
      'anthem' => 'Anthem Blue Cross',
      'kaiser' => 'Kaiser Permanente',
      'blueshield' => 'Blue Shield of California',
      'healthnet' => 'Health Net',
      'molina' => 'Molina Healthcare',
      'lacare' => 'L.A. Care Health Plan'
    };

    String payerName = payerMap.containsKey(data.insuranceProvider)
      ? payerMap.get(data.insuranceProvider)
      : 'Other';

    List<Account> payerAccts = [
      SELECT Id
      FROM Account
      WHERE Name = :payerName
      LIMIT 1
    ];

    Id payerId = (payerAccts.isEmpty()) ? null : payerAccts[0].Id;

    MemberPlan plan;

    List<MemberPlan> existingPlans = [
      SELECT
        Id,
        MemberId,
        PayerId,
        MemberNumber,
        Status,
        Payment_Method__c,
        EffectiveFrom
      FROM MemberPlan
      WHERE MemberId = :patientId AND PayerId = :payerId
      LIMIT 1
    ];

    if (!existingPlans.isEmpty()) {
      plan = existingPlans[0];
    } else {
      plan = new MemberPlan();

      plan.MemberId = patientId;

      plan.PayerId = payerId;
    }

    plan.Name = payerName + ' Plan';

    plan.MemberNumber = data.memberId;

    plan.Status = 'Pending Verification';

    plan.Payment_Method__c = 'Insurance';

    plan.EffectiveFrom = Date.today();

    upsert plan;

    // --- FILE HANDLING WITH DUPLICATE CHECK ---

    List<ContentVersion> filesToInsert = new List<ContentVersion>();

    Set<String> existingFileNames = new Set<String>();

    List<ContentDocumentLink> existingLinks = [
      SELECT ContentDocument.Title
      FROM ContentDocumentLink
      WHERE LinkedEntityId = :plan.Id
    ];

    for (ContentDocumentLink link : existingLinks) {
      existingFileNames.add(link.ContentDocument.Title);
    }

    // Only insert Front Card if it doesn't exist

    if (
      String.isNotBlank(data.insuranceFrontBase64) &&
      !existingFileNames.contains('Front_Card.jpg')
    ) {
      filesToInsert.add(
        createFile(plan.Id, data.insuranceFrontBase64, 'Front_Card.jpg')
      );
    }

    // Only insert Back Card if it doesn't exist

    if (
      String.isNotBlank(data.insuranceBackBase64) &&
      !existingFileNames.contains('Back_Card.jpg')
    ) {
      filesToInsert.add(
        createFile(plan.Id, data.insuranceBackBase64, 'Back_Card.jpg')
      );
    }

    if (!filesToInsert.isEmpty()) {
      insert filesToInsert;
    }
  }

  private static ContentVersion createFile(
    Id linkedEntityId,
    String base64Data,
    String fileName
  ) {
    ContentVersion cv = new ContentVersion();

    cv.VersionData = EncodingUtil.base64Decode(base64Data);

    cv.Title = fileName;

    cv.PathOnClient = fileName;

    cv.FirstPublishLocationId = linkedEntityId;

    return cv;
  }
}
