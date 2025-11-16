# Automated Redacted Resume Exporter (GitHub Sync Template)

A Google Apps Script that automatically creates a redacted version of your resume from a Google Doc, exports it as a PDF, and syncs it to GitHub only when changes are detected.

## Overview

This script automates the process of:
1. Creating a temporary copy of your master Google Doc resume
2. Redacting sensitive information (phone numbers) by replacing them with `XXXXXXXXXXXX`
3. Exporting the redacted version as a PDF
4. Comparing the new PDF with the current version on GitHub
5. Committing to GitHub only if the content has changed (avoiding unnecessary commits)

## Features

- 🔒 **Automatic Redaction**: Removes sensitive phone numbers before export
- 🔄 **Smart Sync**: Only commits to GitHub when content actually changes
- 🧹 **Auto Cleanup**: Automatically deletes temporary files after processing
- ⏰ **Scheduled Execution**: Can run automatically on a schedule (e.g., every minute)

## Prerequisites

- A Google Account with access to Google Drive and Google Docs
- A GitHub account with a repository where you want to store the PDF
- A GitHub Personal Access Token with `Contents: Read and write` scope

## Setup Instructions

### 1. Create a Google Apps Script Project

1. Go to [Google Apps Script](https://script.google.com/)
2. Click "New Project"
3. Copy the contents of `main.gs` into the script editor

### 2. Configure the Script

Open `main.gs` and fill in all the configuration variables in the `CONFIGURATION` section:

#### Required Configuration:

- **`MASTER_DOC_ID`**: Your master resume Google Doc ID
  - Found in the URL: `https://docs.google.com/document/d/THIS_ID/edit`
  
- **`TEMP_FOLDER_ID`**: A Google Drive folder ID for temporary files
  - Found in the folder URL: `https://drive.google.com/drive/folders/THIS_ID`
  - Create a dedicated folder for temporary files (they'll be auto-deleted)

- **`GITHUB_TOKEN`**: Your GitHub Personal Access Token
  - Create one at: GitHub Settings → Developer settings → Personal access tokens
  - Required scope: `repo` (or at minimum: `Contents: Read and write`)

- **`REPO_OWNER`**: Your GitHub username

- **`REPO_NAME`**: The name of your repository

- **`REPO_PATH`**: The path in your repo where the PDF will be saved
  - Example: `public/resume_redacted.pdf`

- **`PHONE_NUMBER_PATTERN`**: Regex pattern to match your phone number
  - Default format: `\\+{COUNTRY CODE}[\\s\\xa0]+{PHONE NUMBER}`
  - Example: If your phone is `+65 99999999`, use: `\\+65[\\s\\xa0]+99999999`
  - Note: Use `\\` to escape special regex characters

- **`REDACTION_REPLACEMENT`**: Text to replace phone numbers with (default: `XXXXXXXXXXXX`)

- **`TEMP_PDF_NAME`**: Name for the temporary PDF file (default: `temp_redacted_pdf.pdf`)

### 3. Set Up GitHub Repository

Ensure your repository exists and the target path is accessible. The script will create the file if it doesn't exist, or update it if it does.

### 4. Set Up Automated Triggers (Optional)

To run the script automatically:

1. In the Apps Script editor, click on the clock icon (Triggers) in the left sidebar
2. Click "Add Trigger"
3. Configure:
   - **Function to run**: `syncRedactedResume`
   - **Event source**: Time-driven
   - **Type of time-based trigger**: Choose your preferred interval (e.g., "Minutes timer", "Every minute")
4. Click "Save"

### 5. Test the Script

1. In the Apps Script editor, select the `syncRedactedResume` function from the dropdown
2. Click the "Run" button (▶️)
3. Check the execution log for any errors
4. Verify that the PDF appears in your GitHub repository

## Usage

### Manual Execution

Run the `syncRedactedResume()` function directly from the Apps Script editor.

### Automated Execution

Once triggers are set up, the script will run automatically at the specified interval. It will:
- Check for changes in your master resume
- Only commit to GitHub if the redacted PDF content has changed
- Log all actions to the execution log

## How It Works

1. **Document Copy**: Creates a temporary copy of your master resume document
2. **Redaction**: Uses regex to find and replace phone numbers with the redaction text
3. **PDF Export**: Converts the redacted document to PDF and encodes it as Base64
4. **GitHub Comparison**: Fetches the current PDF from GitHub and compares Base64 content
5. **Conditional Commit**: Only commits if the content has changed
6. **Cleanup**: Deletes the temporary document copy

## Troubleshooting

### Script Fails with Configuration Error
- Ensure all placeholder values (containing `YOUR_`) have been replaced with actual values

### GitHub Commit Fails
- Verify your GitHub token has the correct permissions
- Check that the repository path is correct
- Ensure the token hasn't expired

### Phone Number Not Being Redacted
- Verify your `PHONE_NUMBER_PATTERN` regex matches your phone number format exactly
- Check the execution log for any replacement messages
- Test your regex pattern separately if needed

### PDF Not Appearing in GitHub
- Check the execution log for error messages
- Verify the repository name and path are correct
- Ensure the GitHub token has write access to the repository

## Security Notes

- ⚠️ **Never commit your `main.gs` file with actual credentials to version control**
- Store sensitive values (like `GITHUB_TOKEN`) securely
- Consider using Google Apps Script's Properties Service for storing secrets
- The script creates temporary files that are automatically deleted, but ensure your temp folder permissions are appropriate

## License

This project is provided as-is for personal use.

## Contributing

Feel free to fork this project and adapt it to your needs. Suggestions and improvements are welcome!

