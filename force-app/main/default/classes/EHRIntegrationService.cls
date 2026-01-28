/**
 * EHR Integration Service
 * Handles real-time synchronization of HealthcareProvider data to external EHR systems.
 * 
 * Provides multiple async execution patterns:
 * - @future methods for simple fire-and-forget callouts
 * - Queueable for complex processing with chaining support
 * - Invocable methods for Flow integration
 * 
 * @author Raya Health
 * @date 2026-01-16
 */
public with sharing class EHRIntegrationService {

    // ==================== CONFIGURATION ====================
    
    // Named Credential for EHR API (configure in Setup > Named Credentials)
    private static final String EHR_NAMED_CREDENTIAL = 'EHR_System';
    
    // EHR API endpoints
    private static final String EHR_PRACTITIONER_ENDPOINT = '/api/fhir/r4/Practitioner';
    
    // Retry configuration
    private static final Integer MAX_RETRIES = 3;
    private static final Integer RETRY_DELAY_MS = 1000;

    // ==================== INVOCABLE METHOD (FOR FLOW) ====================
    
    /**
     * Invocable method that can be called from Salesforce Flows
     * Sends HealthcareProvider data to EHR system
     */
    @InvocableMethod(
        label='Send Provider to EHR' 
        description='Sends HealthcareProvider record to external EHR system in real-time'
        category='EHR Integration'
    )
    public static List<EHRIntegrationResult> sendToEHRFromFlow(List<EHRIntegrationRequest> requests) {
        List<EHRIntegrationResult> results = new List<EHRIntegrationResult>();
        
        for (EHRIntegrationRequest req : requests) {
            EHRIntegrationResult result = new EHRIntegrationResult();
            result.providerId = req.providerId;
            
            try {
                // Queue the async job for callout
                if (req.useQueueable) {
                    System.enqueueJob(new EHRQueueableJob(new Set<Id>{req.providerId}));
                } else {
                    sendToEHRAsync(req.providerId);
                }
                result.isSuccess = true;
                result.message = 'Successfully queued for EHR sync';
            } catch (Exception e) {
                result.isSuccess = false;
                result.message = 'Error: ' + e.getMessage();
            }
            
            results.add(result);
        }
        
        return results;
    }
    
    /**
     * Request wrapper for Flow invocable method
     */
    public class EHRIntegrationRequest {
        @InvocableVariable(label='Provider Record ID' required=true)
        public Id providerId;
        
        @InvocableVariable(label='Use Queueable (for complex processing)' required=false)
        public Boolean useQueueable = false;
    }
    
    /**
     * Result wrapper for Flow invocable method
     */
    public class EHRIntegrationResult {
        @InvocableVariable(label='Provider ID')
        public Id providerId;
        
        @InvocableVariable(label='Success')
        public Boolean isSuccess;
        
        @InvocableVariable(label='Message')
        public String message;
        
        @InvocableVariable(label='EHR Reference ID')
        public String ehrReferenceId;
    }

    // ==================== @FUTURE METHOD ====================
    
    /**
     * Future method for async HTTP callout to EHR
     * Use this for simple fire-and-forget scenarios
     * 
     * @param providerId The HealthcareProvider record ID to sync
     */
    @future(callout=true)
    public static void sendToEHRAsync(Id providerId) {
        sendToEHRSync(new Set<Id>{providerId});
    }
    
    /**
     * Future method for bulk async HTTP callout to EHR
     * 
     * @param providerIds Set of HealthcareProvider record IDs to sync
     */
    @future(callout=true)
    public static void sendToEHRAsyncBulk(Set<Id> providerIds) {
        sendToEHRSync(providerIds);
    }

    // ==================== QUEUEABLE JOB ====================
    
    /**
     * Queueable job for EHR integration
     * Use this for complex processing, chaining, or when you need more control
     */
    public class EHRQueueableJob implements Queueable, Database.AllowsCallouts {
        private Set<Id> providerIds;
        private Integer retryCount;
        
        public EHRQueueableJob(Set<Id> providerIds) {
            this.providerIds = providerIds;
            this.retryCount = 0;
        }
        
        public EHRQueueableJob(Set<Id> providerIds, Integer retryCount) {
            this.providerIds = providerIds;
            this.retryCount = retryCount;
        }
        
        public void execute(QueueableContext context) {
            List<EHR_Integration_Log__c> logs = new List<EHR_Integration_Log__c>();
            
            for (Id providerId : providerIds) {
                try {
                    EHRCalloutResult result = performCallout(providerId);
                    logs.add(createLogRecord(providerId, result));
                } catch (Exception e) {
                    // Retry logic
                    if (retryCount < MAX_RETRIES) {
                        System.enqueueJob(new EHRQueueableJob(
                            new Set<Id>{providerId}, 
                            retryCount + 1
                        ));
                    } else {
                        logs.add(createErrorLog(providerId, e));
                    }
                }
            }
            
            // Insert logs if object exists
            if (!logs.isEmpty()) {
                try {
                    insert logs;
                } catch (Exception e) {
                    System.debug('Could not insert EHR logs: ' + e.getMessage());
                }
            }
        }
    }

    // ==================== CORE SYNC LOGIC ====================
    
    /**
     * Synchronous method that performs the actual EHR callout
     * Called by both @future and Queueable implementations
     */
    public static void sendToEHRSync(Set<Id> providerIds) {
        // Query HealthcareProvider records with all necessary fields
        List<HealthcareProvider> providers = [
            SELECT Id, Name, Email__c, Phone_Number__c, NPI_Number__c,
                   Certifications_List__c, Additional_Certs__c, Specialties__c,
                   CPR_Certified__c, HIPAA_Certified__c, Languages_Spoken__c,
                   Counties_Served__c, Years_of_Experience__c, Bio__c,
                   PractitionerId, CreatedDate, LastModifiedDate
            FROM HealthcareProvider
            WHERE Id IN :providerIds
        ];
        
        for (HealthcareProvider provider : providers) {
            try {
                performCallout(provider.Id);
            } catch (Exception e) {
                System.debug('EHR Integration Error for ' + provider.Id + ': ' + e.getMessage());
                // Could publish platform event for monitoring here
            }
        }
    }
    
    /**
     * Performs the actual HTTP callout to the EHR system
     */
    private static EHRCalloutResult performCallout(Id providerId) {
        // Query the provider
        HealthcareProvider provider = [
            SELECT Id, Name, Email__c, Phone_Number__c, NPI_Number__c,
                   Certifications_List__c, Additional_Certs__c, Specialties__c,
                   CPR_Certified__c, HIPAA_Certified__c, Languages_Spoken__c,
                   Counties_Served__c, Years_of_Experience__c, Bio__c,
                   PractitionerId, CreatedDate, LastModifiedDate
            FROM HealthcareProvider
            WHERE Id = :providerId
            LIMIT 1
        ];
        
        // Build FHIR Practitioner resource
        String fhirPayload = buildFHIRPractitioner(provider);
        
        // Make HTTP callout
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:' + EHR_NAMED_CREDENTIAL + EHR_PRACTITIONER_ENDPOINT);
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/fhir+json');
        req.setHeader('Accept', 'application/fhir+json');
        req.setTimeout(120000); // 2 minute timeout
        req.setBody(fhirPayload);
        
        Http http = new Http();
        HttpResponse res = http.send(req);
        
        EHRCalloutResult result = new EHRCalloutResult();
        result.statusCode = res.getStatusCode();
        result.responseBody = res.getBody();
        result.isSuccess = (res.getStatusCode() >= 200 && res.getStatusCode() < 300);
        
        // Parse EHR reference ID from response if available
        if (result.isSuccess && String.isNotBlank(res.getBody())) {
            try {
                Map<String, Object> responseMap = (Map<String, Object>)JSON.deserializeUntyped(res.getBody());
                result.ehrReferenceId = (String)responseMap.get('id');
            } catch (Exception e) {
                // Response parsing failed, but callout succeeded
            }
        }
        
        return result;
    }

    // ==================== FHIR TRANSFORMATION ====================
    
    /**
     * Transforms HealthcareProvider to FHIR R4 Practitioner resource
     * Reference: https://www.hl7.org/fhir/practitioner.html
     */
    private static String buildFHIRPractitioner(HealthcareProvider provider) {
        Map<String, Object> practitioner = new Map<String, Object>();
        
        // Resource type
        practitioner.put('resourceType', 'Practitioner');
        
        // Identifier (NPI)
        if (String.isNotBlank(provider.NPI_Number__c)) {
            List<Object> identifiers = new List<Object>();
            identifiers.add(new Map<String, Object>{
                'system' => 'http://hl7.org/fhir/sid/us-npi',
                'value' => provider.NPI_Number__c
            });
            // Add Salesforce ID as secondary identifier
            identifiers.add(new Map<String, Object>{
                'system' => 'urn:salesforce:healthcareprovider',
                'value' => provider.Id
            });
            practitioner.put('identifier', identifiers);
        }
        
        // Active status
        practitioner.put('active', true);
        
        // Name
        if (String.isNotBlank(provider.Name)) {
            List<String> nameParts = provider.Name.split(' ', 2);
            Map<String, Object> nameObj = new Map<String, Object>{
                'use' => 'official',
                'family' => nameParts.size() > 1 ? nameParts[1] : nameParts[0],
                'given' => new List<String>{nameParts[0]}
            };
            practitioner.put('name', new List<Object>{nameObj});
        }
        
        // Telecom (phone, email)
        List<Object> telecom = new List<Object>();
        if (String.isNotBlank(provider.Phone_Number__c)) {
            telecom.add(new Map<String, Object>{
                'system' => 'phone',
                'value' => provider.Phone_Number__c,
                'use' => 'work'
            });
        }
        if (String.isNotBlank(provider.Email__c)) {
            telecom.add(new Map<String, Object>{
                'system' => 'email',
                'value' => provider.Email__c,
                'use' => 'work'
            });
        }
        if (!telecom.isEmpty()) {
            practitioner.put('telecom', telecom);
        }
        
        // Qualification (certifications)
        List<Object> qualifications = new List<Object>();
        if (String.isNotBlank(provider.Certifications_List__c)) {
            qualifications.add(new Map<String, Object>{
                'code' => new Map<String, Object>{
                    'text' => provider.Certifications_List__c
                }
            });
        }
        if (String.isNotBlank(provider.Additional_Certs__c)) {
            for (String cert : provider.Additional_Certs__c.split(';')) {
                qualifications.add(new Map<String, Object>{
                    'code' => new Map<String, Object>{
                        'text' => cert.trim()
                    }
                });
            }
        }
        if (!qualifications.isEmpty()) {
            practitioner.put('qualification', qualifications);
        }
        
        // Communication (languages)
        if (String.isNotBlank(provider.Languages_Spoken__c)) {
            List<Object> communication = new List<Object>();
            for (String lang : provider.Languages_Spoken__c.split('[,;]')) {
                communication.add(new Map<String, Object>{
                    'coding' => new List<Object>{
                        new Map<String, Object>{
                            'display' => lang.trim()
                        }
                    }
                });
            }
            practitioner.put('communication', communication);
        }
        
        // Extensions for custom fields
        List<Object> extensions = new List<Object>();
        
        if (String.isNotBlank(provider.Counties_Served__c)) {
            extensions.add(new Map<String, Object>{
                'url' => 'urn:raya:counties-served',
                'valueString' => provider.Counties_Served__c
            });
        }
        
        if (String.isNotBlank(provider.Years_of_Experience__c)) {
            extensions.add(new Map<String, Object>{
                'url' => 'urn:raya:years-experience',
                'valueString' => provider.Years_of_Experience__c
            });
        }
        
        if (String.isNotBlank(provider.Bio__c)) {
            extensions.add(new Map<String, Object>{
                'url' => 'urn:raya:bio',
                'valueString' => provider.Bio__c
            });
        }
        
        if (!extensions.isEmpty()) {
            practitioner.put('extension', extensions);
        }
        
        return JSON.serialize(practitioner);
    }

    // ==================== HELPER CLASSES ====================
    
    /**
     * Wrapper for callout results
     */
    public class EHRCalloutResult {
        public Integer statusCode;
        public String responseBody;
        public Boolean isSuccess;
        public String ehrReferenceId;
        public String errorMessage;
    }
    
    /**
     * Creates a log record for successful integration
     */
    private static EHR_Integration_Log__c createLogRecord(Id providerId, EHRCalloutResult result) {
        return new EHR_Integration_Log__c(
            Provider_Id__c = providerId,
            Status__c = result.isSuccess ? 'Success' : 'Failed',
            Status_Code__c = result.statusCode,
            Response_Body__c = result.responseBody?.abbreviate(32000),
            EHR_Reference_Id__c = result.ehrReferenceId,
            Integration_Date__c = DateTime.now()
        );
    }
    
    /**
     * Creates a log record for failed integration
     */
    private static EHR_Integration_Log__c createErrorLog(Id providerId, Exception e) {
        return new EHR_Integration_Log__c(
            Provider_Id__c = providerId,
            Status__c = 'Error',
            Error_Message__c = e.getMessage()?.abbreviate(32000),
            Integration_Date__c = DateTime.now()
        );
    }
}
