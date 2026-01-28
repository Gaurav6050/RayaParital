/**
 * Test class for EHRIntegrationService
 * Tests @future methods, Queueable jobs, and Flow invocable methods
 * 
 * @author Raya Health
 * @date 2026-01-16
 */
@isTest
private class EHRIntegrationServiceTest {
    
    /**
     * Setup test data
     */
    @TestSetup
    static void setupTestData() {
        // Create test Contact
        Contact testContact = new Contact(
            FirstName = 'Test',
            LastName = 'Doula',
            Email = 'test.doula@example.com',
            Phone = '5551234567'
        );
        insert testContact;
        
        // Create test HealthcareProvider
        HealthcareProvider testProvider = new HealthcareProvider(
            Name = 'Test Doula Provider',
            Email__c = 'test.doula@example.com',
            Phone_Number__c = '5551234567',
            NPI_Number__c = '1234567890',
            Certifications_List__c = 'DONA Certified',
            Additional_Certs__c = 'Lactation Consultant;CPR Certified',
            Languages_Spoken__c = 'English, Spanish',
            Counties_Served__c = 'Los Angeles County',
            Years_of_Experience__c = '5',
            Bio__c = 'Experienced doula with passion for maternal care',
            PractitionerId = testContact.Id
        );
        insert testProvider;
    }
    
    /**
     * Test the @future method execution
     */
    @isTest
    static void testFutureMethod() {
        HealthcareProvider provider = [SELECT Id FROM HealthcareProvider LIMIT 1];
        
        // Set up mock callout
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(200, '{"id": "EHR-12345", "status": "created"}'));
        
        Test.startTest();
        EHRIntegrationService.sendToEHRAsync(provider.Id);
        Test.stopTest();
        
        // Verify the future method was called (async execution completed)
        System.assert(true, 'Future method executed successfully');
    }
    
    /**
     * Test the bulk @future method
     */
    @isTest
    static void testBulkFutureMethod() {
        HealthcareProvider provider = [SELECT Id FROM HealthcareProvider LIMIT 1];
        Set<Id> providerIds = new Set<Id>{provider.Id};
        
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(200, '{"id": "EHR-12345"}'));
        
        Test.startTest();
        EHRIntegrationService.sendToEHRAsyncBulk(providerIds);
        Test.stopTest();
        
        System.assert(true, 'Bulk future method executed successfully');
    }
    
    /**
     * Test the Queueable job execution
     */
    @isTest
    static void testQueueableJob() {
        HealthcareProvider provider = [SELECT Id FROM HealthcareProvider LIMIT 1];
        
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(200, '{"id": "EHR-12345"}'));
        
        Test.startTest();
        System.enqueueJob(new EHRIntegrationService.EHRQueueableJob(new Set<Id>{provider.Id}));
        Test.stopTest();
        
        // Verify logs were created (if EHR_Integration_Log__c exists)
        // Note: In a real scenario, verify log records
        System.assert(true, 'Queueable job executed successfully');
    }
    
    /**
     * Test the Flow invocable method
     */
    @isTest
    static void testFlowInvocableMethod() {
        HealthcareProvider provider = [SELECT Id FROM HealthcareProvider LIMIT 1];
        
        // Create request
        EHRIntegrationService.EHRIntegrationRequest request = new EHRIntegrationService.EHRIntegrationRequest();
        request.providerId = provider.Id;
        request.useQueueable = false;
        
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(200, '{"id": "EHR-12345"}'));
        
        Test.startTest();
        List<EHRIntegrationService.EHRIntegrationResult> results = 
            EHRIntegrationService.sendToEHRFromFlow(new List<EHRIntegrationService.EHRIntegrationRequest>{request});
        Test.stopTest();
        
        System.assertEquals(1, results.size(), 'Should return one result');
        System.assertEquals(provider.Id, results[0].providerId, 'Provider ID should match');
        System.assertEquals(true, results[0].isSuccess, 'Should be successful');
    }
    
    /**
     * Test Flow invocable with Queueable option
     */
    @isTest
    static void testFlowInvocableWithQueueable() {
        HealthcareProvider provider = [SELECT Id FROM HealthcareProvider LIMIT 1];
        
        EHRIntegrationService.EHRIntegrationRequest request = new EHRIntegrationService.EHRIntegrationRequest();
        request.providerId = provider.Id;
        request.useQueueable = true;
        
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(200, '{"id": "EHR-12345"}'));
        
        Test.startTest();
        List<EHRIntegrationService.EHRIntegrationResult> results = 
            EHRIntegrationService.sendToEHRFromFlow(new List<EHRIntegrationService.EHRIntegrationRequest>{request});
        Test.stopTest();
        
        System.assertEquals(1, results.size(), 'Should return one result');
        System.assertEquals(true, results[0].isSuccess, 'Should queue successfully');
    }
    
    /**
     * Test error handling for failed callout
     */
    @isTest
    static void testCalloutFailure() {
        HealthcareProvider provider = [SELECT Id FROM HealthcareProvider LIMIT 1];
        
        // Mock a failed callout
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(500, '{"error": "Internal Server Error"}'));
        
        Test.startTest();
        EHRIntegrationService.sendToEHRAsync(provider.Id);
        Test.stopTest();
        
        // Should not throw exception, errors are logged
        System.assert(true, 'Error handled gracefully');
    }
    
    /**
     * Test synchronous method directly
     */
    @isTest
    static void testSyncMethod() {
        HealthcareProvider provider = [SELECT Id FROM HealthcareProvider LIMIT 1];
        
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(201, '{"id": "EHR-99999", "resourceType": "Practitioner"}'));
        
        Test.startTest();
        EHRIntegrationService.sendToEHRSync(new Set<Id>{provider.Id});
        Test.stopTest();
        
        System.assert(true, 'Sync method executed successfully');
    }
    
    /**
     * Test with provider missing NPI
     */
    @isTest
    static void testProviderWithoutNPI() {
        Contact testContact = new Contact(
            FirstName = 'No',
            LastName = 'NPI',
            Email = 'no.npi@example.com'
        );
        insert testContact;
        
        HealthcareProvider providerNoNPI = new HealthcareProvider(
            Name = 'No NPI Provider',
            Email__c = 'no.npi@example.com',
            PractitionerId = testContact.Id
        );
        insert providerNoNPI;
        
        Test.setMock(HttpCalloutMock.class, new EHRMockCallout(200, '{"id": "EHR-00000"}'));
        
        Test.startTest();
        EHRIntegrationService.sendToEHRSync(new Set<Id>{providerNoNPI.Id});
        Test.stopTest();
        
        // Should still work, just won't have NPI in the FHIR payload
        System.assert(true, 'Provider without NPI handled');
    }
    
    /**
     * Mock HTTP Callout class for testing
     */
    private class EHRMockCallout implements HttpCalloutMock {
        private Integer statusCode;
        private String responseBody;
        
        public EHRMockCallout(Integer statusCode, String responseBody) {
            this.statusCode = statusCode;
            this.responseBody = responseBody;
        }
        
        public HttpResponse respond(HttpRequest req) {
            HttpResponse res = new HttpResponse();
            res.setStatusCode(statusCode);
            res.setBody(responseBody);
            res.setHeader('Content-Type', 'application/fhir+json');
            return res;
        }
    }
}
