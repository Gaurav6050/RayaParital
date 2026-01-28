/**
 * LeadTrigger - Handles post-conversion logic for B2B Partnership Leads
 *
 * Fires after standard Lead conversion to:
 * 1. Create/find Business Account from Organization_Name__c
 * 2. Create AccountContactRelation linking Person Account to Business Account
 *
 * @author Auto-generated for B2B Partnership Management
 * @version 1.0
 */
trigger LeadTrigger on Lead(after update) {
  // Recursion guard - prevent re-entry during same transaction
  if (LeadConversionHandler.isRunning) {
    return;
  }

  // Collect IDs of Leads that were just converted (false → true transition)
  Set<Id> convertedLeadIds = new Set<Id>();

  for (Lead newLead : Trigger.new) {
    Lead oldLead = Trigger.oldMap.get(newLead.Id);

    // Only process when IsConverted changes from false to true
    if (newLead.IsConverted && !oldLead.IsConverted) {
      convertedLeadIds.add(newLead.Id);
    }
  }

  // Delegate to handler if there are converted Leads
  if (!convertedLeadIds.isEmpty()) {
    LeadConversionHandler.handlePostConversion(convertedLeadIds);
  }
}
