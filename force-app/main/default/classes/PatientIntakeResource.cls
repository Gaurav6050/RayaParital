@RestResource(urlMapping='/PatientIntake/v1/*')
global without sharing class PatientIntakeResource {
  global class POCRequest {
    public String firstName;
    public String lastName;
    public String email;
    public String phone;

    public String supportType;
    // Only ZIP code is collected
    public String zip;

    public String deliveryLocation;
    public Boolean deliveryUnknown;
    public String deliveryNotes;

    public String dob;
    public String babyDueDate;

    public List<String> selectedServices;
    public String doulaPreferences;

    public String accountId;
    public String caseId;
    public String formStatus;
    public String otherInsurance;

    // Insurance Fields
    public Boolean wantInsuranceCheck;
    public String insuranceProvider;
    public String memberId;
    public String paymentMethod;
    public String insuranceStart; // YYYY-MM-DD
    public String insuranceEnd; // YYYY-MM-DD
    // File Base64
    public String insuranceFrontBase64;
    public String insuranceBackBase64;

    // Age / Compliance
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
          SELECT Id, FirstName, LastName, PersonEmail, Phone, EHR_Patient_Id__c
          FROM Account
          WHERE
            RecordTypeId = :personAccountRecordTypeId
            AND PersonEmail = :data.email
          LIMIT 1
        ];

        if (!existingByEmail.isEmpty()) {
          patient = existingByEmail[0];
          isExisting = true;
        }
      }

      // 2. Try to find by ID (Session Resume)
      if (patient == null && String.isNotBlank(data.accountId)) {
        List<Account> existingById = [
          SELECT Id, FirstName, LastName, PersonEmail, EHR_Patient_Id__c
          FROM Account
          WHERE Id = :data.accountId
          LIMIT 1
        ];

        if (!existingById.isEmpty()) {
          patient = existingById[0];
        }
      }

      // 3. Create/Upsert Account (Demographics ONLY)
      if (patient == null) {
        patient = new Account();
        patient.RecordTypeId = personAccountRecordTypeId;
      }

      patient.FirstName = data.firstName;
      patient.LastName = data.lastName;
      patient.PersonEmail = data.email;
      patient.Phone = data.phone;
      patient.PersonMailingPostalCode = data.zip;

      if (String.isNotBlank(data.dob))
        patient.PersonBirthdate = Date.valueOf(data.dob);

      // Contact Preferences on Account (User Level)
      if (String.isNotBlank(data.preferredContactMethod)) {
        if (data.preferredContactMethod == 'text') {
          patient.Contact_Preference__c = 'Text Message';
        } else if (data.preferredContactMethod == 'phone') {
          patient.Contact_Preference__c = 'Phone Call';
        } else if (data.preferredContactMethod == 'email') {
          patient.Contact_Preference__c = 'Email';
        } else {
          patient.Contact_Preference__c = data.preferredContactMethod;
        }
      }

      if (data.smsConsent != null) {
        patient.SMS_Consent__c = data.smsConsent;
      }

      // Age Compliance
      if (String.isNotBlank(data.ageComplianceStatus)) {
        patient.Age_Compliance_Status__c = data.ageComplianceStatus;
      }
      if (data.isCaliforniaMinor != null) {
        patient.CA_Minor_Flag__c = data.isCaliforniaMinor;
      }

      upsert patient;

      // 4. Find or Create CASE (Care Episode) for Clinical Data
      Case careCase;
      if (String.isNotBlank(data.caseId)) {
        careCase = new Case(Id = data.caseId);
      } else if (patient.Id != null) {
        // Try to find an existing 'New' (and NOT Complete) intake case for this patient
        // This handles "Draft -> Complete" flow, while forcing new Case for "Complete -> New" flow.
        List<Case> existingCases = [
          SELECT Id
          FROM Case
          WHERE
            AccountId = :patient.Id
            AND Status = 'New'
            AND Origin = 'Web Intake'
            AND CreatedDate = TODAY
            AND Form_Status__c != 'Complete'
          ORDER BY CreatedDate DESC
          LIMIT 1
        ];
        if (!existingCases.isEmpty()) {
          careCase = existingCases[0];
        }
      }

      if (careCase == null) {
        careCase = new Case();
        careCase.AccountId = patient.Id;
        careCase.Status = 'New';
        careCase.Origin = 'Web Intake';
      }

      careCase.Subject =
        'Care Request: ' +
        (String.isBlank(data.supportType) ? 'New Intake' : data.supportType);
      // RecordType logic removed per previous deployment check

      // Map Clinical Fields to CASE
      // Normalization Logic from previous version, adapted for Case
      if (String.isNotBlank(data.supportType)) {
        String inputType = data.supportType.toLowerCase().trim();
        if (inputType.contains('birth')) {
          careCase.Support_Type__c = 'Birth Support';
        } else if (
          inputType.contains('loss') || inputType.contains('miscarriage')
        ) {
          careCase.Support_Type__c = 'Pregnancy Loss';
        } else if (inputType.contains('abortion')) {
          careCase.Support_Type__c = 'Abortion Support';
        } else if (inputType.contains('postpartum')) {
          careCase.Support_Type__c = 'Postpartum Support';
        } else {
          careCase.Support_Type__c = data.supportType;
        }
      }

      if (String.isNotBlank(data.babyDueDate)) {
        Date relevantDate = Date.valueOf(data.babyDueDate);
        String typeCheck = (String.isNotBlank(data.supportType))
          ? data.supportType.toLowerCase()
          : '';

        // Map to specific Date fields on CASE
        if (typeCheck.contains('birth')) {
          careCase.Baby_Due_Date__c = relevantDate;
        } else if (typeCheck.contains('postpartum')) {
          careCase.Baby_Birth_Date__c = relevantDate;
        } else if (
          typeCheck.contains('loss') || typeCheck.contains('miscarriage')
        ) {
          careCase.Loss_Date__c = relevantDate;
        } else if (typeCheck.contains('abortion')) {
          careCase.Abortion_Date__c = relevantDate;
        } else {
          careCase.Baby_Due_Date__c = relevantDate; // Fallback
        }
      }

      // Location
      String typeCheck = (String.isNotBlank(data.supportType))
        ? data.supportType.toLowerCase()
        : '';
      if (typeCheck.contains('birth')) {
        careCase.Planned_Delivery_Location__c = data.deliveryLocation;
      } else {
        careCase.Care_Location__c = data.deliveryLocation; // Postpartum, etc.
      }
      careCase.Delivery_Unknown__c = (data.deliveryUnknown == true);
      careCase.Delivery_Notes__c = data.deliveryNotes;

      // Services & Qualities
      if (data.selectedServices != null && !data.selectedServices.isEmpty()) {
        careCase.Services_Type__c = String.join(data.selectedServices, ';');
      }
      careCase.Doula_Qualities__c = data.doulaPreferences;
      careCase.Form_Status__c = data.formStatus;
      careCase.Other_Insurance__c = data.otherInsurance;

      upsert careCase;

      // 5. EHR Sync
      // Trigger EHR sync if form is complete
      Boolean isFormComplete =
        String.isNotBlank(data.formStatus) &&
        data.formStatus.toLowerCase().contains('complete');
      Boolean needsSync =
        !isExisting || String.isBlank(patient.EHR_Patient_Id__c);
      // Note: We might want to always sync the CASE if it's new, regardless of Patient sync status.
      // For Phase 1, we sync the PATIENT. We will need to update Sync Service to handle Case.

      if (isFormComplete && needsSync) {
        patient.EHR_Sync_Status__c = 'Pending';
        update patient;
        // Async callout to create patient in EHR and get EHR Patient ID
        // Pass relevant CASE ID now
        EHRPatientService.syncPatientToEHR(careCase.Id);
      }

      // 6. Insurance
      if (
        data.wantInsuranceCheck == true &&
        String.isNotBlank(data.insuranceProvider)
      ) {
        createInsuranceRecords(patient.Id, data);
      }

      // 7. Platform Event
      Patient_Journey_Event__e evt = new Patient_Journey_Event__e();
      evt.Record_Id__c = patient.Id; // Keep as Patient ID for now, or change to Case Id?
      evt.Event_Type__c = 'INTAKE_SUBMISSION';
      EventBus.publish(evt);

      // Response
      Map<String, Object> response = new Map<String, Object>{
        'status' => 'success',
        'id' => patient.Id, // Frontend uses this for local storage identity
        'caseId' => careCase.Id, // Return Case ID for reference
        'isExisting' => String.valueOf(isExisting)
      };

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

    // Payer Account Lookup
    List<Account> payerAccts = [
      SELECT Id
      FROM Account
      WHERE Name = :payerName
      LIMIT 1
    ];
    Id payerId = (payerAccts.isEmpty()) ? null : payerAccts[0].Id;

    MemberPlan plan;
    List<MemberPlan> existingPlans = [
      SELECT Id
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

    plan.Name = payerName;
    plan.MemberNumber = data.memberId;
    plan.Status = 'Pending Verification';
    plan.Payment_Method__c = 'Insurance';
    plan.Payment_Method__c = 'Insurance';

    if (String.isNotBlank(data.insuranceStart)) {
      try {
        plan.EffectiveFrom = Date.valueOf(data.insuranceStart);
      } catch (Exception e) {
      }
    } else {
      plan.EffectiveFrom = Date.today(); // Fallback
    }

    if (String.isNotBlank(data.insuranceEnd)) {
      try {
        plan.EffectiveTo = Date.valueOf(data.insuranceEnd);
      } catch (Exception e) {
      }
    }

    upsert plan;

    // File Handling
    // ... (File attachment logic same as before, simplified for brevity in thought, but must retain)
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

    if (
      String.isNotBlank(data.insuranceFrontBase64) &&
      !existingFileNames.contains('Front_Card.jpg')
    ) {
      filesToInsert.add(
        createFile(plan.Id, data.insuranceFrontBase64, 'Front_Card.jpg')
      );
    }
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
