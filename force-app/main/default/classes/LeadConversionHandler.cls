/**
 * LeadConversionHandler - Handles post-conversion logic for B2B Partnership Leads
 *
 * After standard Salesforce Lead conversion creates a Person Account, this handler:
 * 1. Creates or finds existing Business Account from Lead.Organization_Name__c
 * 2. Maps partnership fields (Engagement Type, Priority, Relationship Origin)
 * 3. Creates AccountContactRelation linking Person Account Contact to Business Account
 *
 * Bulkified for 200+ records with minimal SOQL/DML operations.
 *
 * @author Auto-generated for B2B Partnership Management
 * @version 1.0
 */
public with sharing class LeadConversionHandler {
  // Recursion guard - static variable to prevent re-entry
  public static Boolean isRunning = false;

  // Constants
  private static final String ACR_ROLE = 'Primary POC';
  private static final String BUSINESS_RECORD_TYPE = 'Business_Account'; // Adjust if different

  /**
   * Main entry point - called from LeadTrigger after conversion
   * @param leadIds Set of Lead IDs that were just converted
   */
  public static void handlePostConversion(Set<Id> leadIds) {
    if (leadIds == null || leadIds.isEmpty()) {
      return;
    }

    isRunning = true;

    try {
      // 1. Query converted Leads with all required fields
      List<Lead> convertedLeads = queryConvertedLeads(leadIds);
      if (convertedLeads.isEmpty()) {
        return;
      }

      // 2. Filter Leads that have Organization_Name__c (required for Business Account)
      List<Lead> leadsWithOrg = new List<Lead>();
      Set<String> orgNames = new Set<String>();

      for (Lead lead : convertedLeads) {
        if (String.isNotBlank(lead.Organization_Name__c)) {
          leadsWithOrg.add(lead);
          orgNames.add(lead.Organization_Name__c.toLowerCase().trim());
        }
      }

      if (leadsWithOrg.isEmpty()) {
        // No Leads with Organization Name - nothing to do
        return;
      }

      // 3. Find existing Business Accounts by name (case-insensitive)
      Map<String, Account> existingAccounts = queryExistingBusinessAccounts(
        orgNames
      );

      // 4. Create missing Business Accounts
      Map<String, Account> allBusinessAccounts = createMissingBusinessAccounts(
        leadsWithOrg,
        existingAccounts
      );

      // 5. Query existing ACRs to prevent duplicates
      Set<String> existingACRKeys = queryExistingACRs(
        leadsWithOrg,
        allBusinessAccounts
      );

      // 6. Create AccountContactRelations
      createAccountContactRelations(
        leadsWithOrg,
        allBusinessAccounts,
        existingACRKeys
      );
    } catch (Exception e) {
      // Log error but don't fail the conversion
      System.debug(
        LoggingLevel.ERROR,
        'LeadConversionHandler Error: ' + e.getMessage()
      );
      System.debug(
        LoggingLevel.ERROR,
        'Stack Trace: ' + e.getStackTraceString()
      );
    } finally {
      isRunning = false;
    }
  }

  /**
   * Query converted Leads with all fields needed for mapping
   */
  private static List<Lead> queryConvertedLeads(Set<Id> leadIds) {
    return [
      SELECT
        Id,
        FirstName,
        LastName,
        Company,
        Organization_Name__c,
        Engagement_Type__c,
        Priority_Level__c,
        Relationship_Origin__c,
        Account_Type_CRM__c,
        Market_County__c,
        Sub_Entity_Program__c,
        Strategic_Alignment__c,
        Proposed_Collaboration__c,
        Revenue_Funding_Path__c,
        Risks_Dependencies__c,
        CRM_Notes__c,
        Internal_Lead__c,
        ConvertedAccountId,
        ConvertedContactId,
        IsConverted
      FROM Lead
      WHERE Id IN :leadIds AND IsConverted = TRUE AND ConvertedAccountId != NULL
    ];
  }

  /**
   * Query existing Business Accounts by name (case-insensitive match)
   */
  private static Map<String, Account> queryExistingBusinessAccounts(
    Set<String> orgNamesLower
  ) {
    Map<String, Account> accountMap = new Map<String, Account>();

    // Build list of org names for SOQL IN clause
    Set<String> orgNamesForQuery = new Set<String>();
    for (String name : orgNamesLower) {
      orgNamesForQuery.add(name);
    }

    // Query - can't do case-insensitive directly, so we normalize after
    for (Account acc : [
      SELECT
        Id,
        Name,
        Partner_Engagement_Type__c,
        Partner_Priority__c,
        Partner_Relationship_Origin__c
      FROM Account
      WHERE IsPersonAccount = FALSE
      ORDER BY CreatedDate DESC
    ]) {
      String normalizedName = acc.Name.toLowerCase().trim();
      if (
        orgNamesLower.contains(normalizedName) &&
        !accountMap.containsKey(normalizedName)
      ) {
        accountMap.put(normalizedName, acc);
      }
    }

    return accountMap;
  }

  /**
   * Create Business Accounts for orgs that don't exist yet
   */
  private static Map<String, Account> createMissingBusinessAccounts(
    List<Lead> leads,
    Map<String, Account> existingAccounts
  ) {
    Map<String, Account> allAccounts = new Map<String, Account>(
      existingAccounts
    );
    List<Account> accountsToInsert = new List<Account>();
    Map<String, Lead> orgNameToLead = new Map<String, Lead>();

    // Collect orgs that need to be created
    for (Lead lead : leads) {
      String normalizedOrgName = lead.Organization_Name__c.toLowerCase().trim();

      if (
        !allAccounts.containsKey(normalizedOrgName) &&
        !orgNameToLead.containsKey(normalizedOrgName)
      ) {
        orgNameToLead.put(normalizedOrgName, lead);
      }
    }

    // Create new Business Accounts
    for (String normalizedOrgName : orgNameToLead.keySet()) {
      Lead lead = orgNameToLead.get(normalizedOrgName);
      Account newAcc = mapLeadToBusinessAccount(lead);
      accountsToInsert.add(newAcc);
    }

    // Single DML for all new accounts
    if (!accountsToInsert.isEmpty()) {
      insert accountsToInsert;

      // Add to map
      for (Account acc : accountsToInsert) {
        allAccounts.put(acc.Name.toLowerCase().trim(), acc);
      }
    }

    return allAccounts;
  }

  /**
   * Map Lead fields to new Business Account
   */
  private static Account mapLeadToBusinessAccount(Lead lead) {
    Account acc = new Account();

    // Core fields
    acc.Name = lead.Organization_Name__c.left(255);
    acc.Type = lead.Account_Type_CRM__c;
    acc.BillingCity = lead.Market_County__c;

    // Partnership fields (the 3 essential ones)
    acc.Partner_Engagement_Type__c = lead.Engagement_Type__c;
    acc.Partner_Priority__c = lead.Priority_Level__c;
    acc.Partner_Relationship_Origin__c = lead.Relationship_Origin__c;

    // Consolidate other Lead data into Description
    List<String> descriptionParts = new List<String>();

    if (String.isNotBlank(lead.Sub_Entity_Program__c)) {
      descriptionParts.add('Sub-Entity/Program: ' + lead.Sub_Entity_Program__c);
    }
    if (String.isNotBlank(lead.Strategic_Alignment__c)) {
      descriptionParts.add(
        'Strategic Alignment: ' + lead.Strategic_Alignment__c
      );
    }
    if (String.isNotBlank(lead.Proposed_Collaboration__c)) {
      descriptionParts.add(
        'Proposed Collaboration: ' + lead.Proposed_Collaboration__c
      );
    }
    if (String.isNotBlank(lead.Revenue_Funding_Path__c)) {
      descriptionParts.add(
        'Revenue/Funding Path: ' + lead.Revenue_Funding_Path__c
      );
    }
    if (String.isNotBlank(lead.Risks_Dependencies__c)) {
      descriptionParts.add('Risks/Dependencies: ' + lead.Risks_Dependencies__c);
    }
    if (String.isNotBlank(lead.CRM_Notes__c)) {
      descriptionParts.add('Notes: ' + lead.CRM_Notes__c);
    }

    if (!descriptionParts.isEmpty()) {
      acc.Description = String.join(descriptionParts, '\n\n');
    }

    // Set owner if Internal Lead specified
    if (lead.Internal_Lead__c != null) {
      acc.OwnerId = lead.Internal_Lead__c;
    }

    return acc;
  }

  /**
   * Query existing AccountContactRelations to prevent duplicates
   * Returns Set of composite keys: "ContactId:AccountId"
   */
  private static Set<String> queryExistingACRs(
    List<Lead> leads,
    Map<String, Account> businessAccounts
  ) {
    Set<String> existingKeys = new Set<String>();
    Set<Id> contactIds = new Set<Id>();
    Set<Id> accountIds = new Set<Id>();

    for (Lead lead : leads) {
      if (lead.ConvertedContactId != null) {
        contactIds.add(lead.ConvertedContactId);
      }
      String normalizedOrgName = lead.Organization_Name__c.toLowerCase().trim();
      if (businessAccounts.containsKey(normalizedOrgName)) {
        accountIds.add(businessAccounts.get(normalizedOrgName).Id);
      }
    }

    if (contactIds.isEmpty() || accountIds.isEmpty()) {
      return existingKeys;
    }

    for (AccountContactRelation acr : [
      SELECT ContactId, AccountId
      FROM AccountContactRelation
      WHERE ContactId IN :contactIds AND AccountId IN :accountIds
    ]) {
      existingKeys.add(acr.ContactId + ':' + acr.AccountId);
    }

    return existingKeys;
  }

  /**
   * Create AccountContactRelations linking Person Account Contacts to Business Accounts
   */
  private static void createAccountContactRelations(
    List<Lead> leads,
    Map<String, Account> businessAccounts,
    Set<String> existingACRKeys
  ) {
    List<AccountContactRelation> acrsToInsert = new List<AccountContactRelation>();

    for (Lead lead : leads) {
      if (lead.ConvertedContactId == null) {
        continue;
      }

      String normalizedOrgName = lead.Organization_Name__c.toLowerCase().trim();
      Account businessAccount = businessAccounts.get(normalizedOrgName);

      if (businessAccount == null) {
        continue;
      }

      // Check for existing ACR
      String acrKey = lead.ConvertedContactId + ':' + businessAccount.Id;
      if (existingACRKeys.contains(acrKey)) {
        continue; // Skip - already exists
      }

      // Create new ACR
      AccountContactRelation acr = new AccountContactRelation();
      acr.ContactId = lead.ConvertedContactId;
      acr.AccountId = businessAccount.Id;
      acr.Roles = ACR_ROLE;
      acr.IsActive = true;

      acrsToInsert.add(acr);
    }

    // Single DML for all ACRs
    if (!acrsToInsert.isEmpty()) {
      insert acrsToInsert;
    }
  }
}
