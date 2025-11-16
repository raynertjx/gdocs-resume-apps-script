/**
 * Automated Redacted Resume Exporter (GitHub Sync Template)
 * * This script runs periodically (e.g., every minute) to:
 * 1. Create a temporary copy of the master Google Doc.
 * 2. Search for the defined phone number pattern and replace it with "XXXXXXXXXXXX".
 * 3. Export the copy as a PDF and convert it to Base64.
 * 4. Check the current PDF content on GitHub and commit only if the content has changed.
 */

// --- ⚙️ CONFIGURATION: FILL IN ALL PLACEHOLDERS BELOW 🛠️ ---
// 1. Google Doc ID of the original master resume.
// (Found in the URL: /document/d/THIS_ID/edit)
const MASTER_DOC_ID = 'YOUR_GOOGLE_DOC_ID_HERE'; 

// 2. FOLDER ID to store the temporary PDF for processing (used for automatic cleanup).
// (Found in the Drive folder URL: /folders/THIS_ID)
const TEMP_FOLDER_ID = 'YOUR_DRIVE_TEMP_FOLDER_ID_HERE'; 

// 3. GitHub Credentials and Repository Details
const GITHUB_TOKEN = 'YOUR_GITHUB_PERSONAL_ACCESS_TOKEN'; // MUST have 'Contents: Read and write' scope
const REPO_OWNER = 'YOUR_GITHUB_USERNAME'; 
const REPO_NAME = 'YOUR_REPOSITORY_NAME'; 
const REPO_PATH = 'public/resume_redacted.pdf'; // Path in your repo where the file will be saved

// 4. The specific phone number pattern (used to find the text to replace). This assumes that the phone number
// in your resume looks like "[COUNTRY_CODE] [PHONE NUMBER]", where there is a space between them.
const PHONE_NUMBER_PATTERN = '\\+{COUNTRY CODE}[\\s\\xa0]+{PHONE NUMBER}'

// 5. The replacement text for the redaction.
const REDACTION_REPLACEMENT = 'XXXXXXXXXXXX';

// 6. The desired filename for the intermediate PDF (used for conversion).
const TEMP_PDF_NAME = 'temp_redacted_pdf.pdf'; 
// -------------------------------------------------------------

/**
 * Executes the full redaction, comparison, and GitHub update workflow.
 */
function syncRedactedResume() {
  // Check if all configuration variables have been updated
  if (GITHUB_TOKEN.includes('YOUR_') || MASTER_DOC_ID.includes('YOUR_')) {
    Logger.log('ERROR: Please update all placeholder variables in the CONFIGURATION section.');
    return;
  }

  const tempFolder = DriveApp.getFolderById(TEMP_FOLDER_ID);
  
  // 1. --- Redaction and Base64 Conversion ---
  const { newFileContentBase64, tempDocId } = generateRedactedPdfBase64(tempFolder);
  
  if (!newFileContentBase64) {
    Logger.log('PDF generation failed or was empty.');
    return;
  }

  // 2. --- GitHub Content Check and Commit ---
  try {
    const githubApiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${REPO_PATH}`;
    const headers = { 'Authorization': `token ${GITHUB_TOKEN}` };

    // A. Fetch current file details from GitHub
    const currentFileResponse = UrlFetchApp.fetch(githubApiUrl, {
      method: 'GET',
      headers: headers,
      muteHttpExceptions: true
    });

    let currentFileContentBase64 = null;
    let sha = null;

    if (currentFileResponse.getResponseCode() === 200) {
      const currentFile = JSON.parse(currentFileResponse.getContentText());
      sha = currentFile.sha;
      // Remove newlines from GitHub's Base64 content for clean comparison
      currentFileContentBase64 = currentFile.content.replace(/\n/g, ''); 
    }

    // B. Compare new content with current content
    if (currentFileContentBase64 && newFileContentBase64 === currentFileContentBase64) {
      Logger.log('Content unchanged. Skipping commit to GitHub.');
      return;
    }

    // C. Prepare and execute commit (PUT request)
    // Edit commit message here if you would like
    const commitMessage = 'update resume pdf from google';
    
    const payload = {
      message: commitMessage,
      content: newFileContentBase64,
      sha: sha 
    };

    const commitOptions = {
      method: 'PUT',
      headers: headers,
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };

    const commitResponse = UrlFetchApp.fetch(githubApiUrl, commitOptions);
    
    if (commitResponse.getResponseCode() === 200 || commitResponse.getResponseCode() === 201) {
      Logger.log('Successfully committed new PDF to GitHub.');
    } else {
      Logger.log(`GitHub Commit Failed: ${commitResponse.getResponseCode()} - ${commitResponse.getContentText()}`);
    }
    
  } catch (e) {
    Logger.log('Error during GitHub sync: ' + e.toString());
  } finally {
    // 3. --- Cleanup ---
    if (tempDocId) {
        DriveApp.getFileById(tempDocId).setTrashed(true);
        Logger.log('Temporary document copy deleted: ' + tempDocId);
    }
  }
}

/**
 * Generates the redacted PDF from the master document and returns its Base64 string.
 */
function generateRedactedPdfBase64(tempFolder) {
  let tempDocId = null;
  
  try {
    const tempFile = DriveApp.getFileById(MASTER_DOC_ID);
    if (tempFile.getMimeType() !== MimeType.GOOGLE_DOCS) {
      Logger.log('Error: Master file is not a Google Doc.');
      return {};
    }
    
    // Create a temporary copy for safe editing
    const tempDoc = tempFile.makeCopy(tempFolder);
    tempDocId = tempDoc.getId();
    const docCopy = DocumentApp.openById(tempDocId);
    const body = docCopy.getBody();
    
    // --- TEXT REPLACEMENT LOGIC ---
    // This replaces the phone number pattern with 'XXXXXXXXXXXX'
    body.replaceText(PHONE_NUMBER_PATTERN, REDACTION_REPLACEMENT);
    Logger.log('Redaction replacement successful: ' + REDACTION_REPLACEMENT);
    
    // Save changes to the temporary document
    docCopy.saveAndClose();
    
    // Export the temporary document as a PDF blob
    const pdfBlob = tempDoc.getAs('application/pdf').setName(TEMP_PDF_NAME);
    
    // Convert the PDF Blob into a Base64 encoded string
    const base64Content = Utilities.base64Encode(pdfBlob.getBytes());
    
    return { newFileContentBase64: base64Content, tempDocId: tempDocId };
    
  } catch (e) {
    Logger.log('Error in generateRedactedPdfBase64: ' + e.toString());
    return { tempDocId: tempDocId };
  }
}

// NOTE: This is the entry point for time-driven triggers.
function createRedactedResume() {
  syncRedactedResume();
}
