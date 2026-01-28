/**
 * Trigger for HealthcareProvider object
 * Handles real-time EHR integration when records are created or updated
 */
trigger HealthcareProviderTrigger on HealthcareProvider (after insert, after update) {
    
    // Collect IDs for EHR sync
    Set<Id> providerIdsForEHR = new Set<Id>();
    
    if (Trigger.isAfter) {
        if (Trigger.isInsert) {
            // Send all new providers to EHR
            providerIdsForEHR.addAll(Trigger.newMap.keySet());
        } else if (Trigger.isUpdate) {
            // Only sync if key fields have changed
            for (HealthcareProvider newProvider : Trigger.new) {
                HealthcareProvider oldProvider = Trigger.oldMap.get(newProvider.Id);
                
                if (hasRelevantChanges(newProvider, oldProvider)) {
                    providerIdsForEHR.add(newProvider.Id);
                }
            }
        }
    }
    
    // Queue EHR integration if there are records to sync
    if (!providerIdsForEHR.isEmpty()) {
        // Use Queueable for better control and retry logic
        System.enqueueJob(new EHRIntegrationService.EHRQueueableJob(providerIdsForEHR));
    }
    
    /**
     * Check if any EHR-relevant fields have changed
     */
    private Boolean hasRelevantChanges(HealthcareProvider newRec, HealthcareProvider oldRec) {
        return newRec.Name != oldRec.Name ||
               newRec.Email__c != oldRec.Email__c ||
               newRec.Phone_Number__c != oldRec.Phone_Number__c ||
               newRec.NPI_Number__c != oldRec.NPI_Number__c ||
               newRec.Certifications_List__c != oldRec.Certifications_List__c ||
               newRec.Additional_Certs__c != oldRec.Additional_Certs__c ||
               newRec.Specialties__c != oldRec.Specialties__c ||
               newRec.Languages_Spoken__c != oldRec.Languages_Spoken__c ||
               newRec.CPR_Certified__c != oldRec.CPR_Certified__c ||
               newRec.HIPAA_Certified__c != oldRec.HIPAA_Certified__c;
    }
}
