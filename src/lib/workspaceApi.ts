/**
 * Google Workspace APIs Integration for OnRoute Onboard
 */
import { TripRequest, Driver } from '../types';

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  webViewLink: string;
  iconLink?: string;
  createdTime: string;
}

export interface GoogleForm {
  formId: string;
  responderUri: string;
  title: string;
}

export interface GooglePresentation {
  presentationId: string;
  title: string;
  webViewLink: string;
}

export interface GoogleSpreadsheet {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
}

// 1. Gmail API Implementation
export const sendGmailMessage = async (
  token: string,
  to: string,
  subject: string,
  htmlBody: string
): Promise<{ id: string; threadId: string }> => {
  const emailLines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    '',
    htmlBody
  ];
  
  const email = emailLines.join('\r\n');
  const base64Encoded = btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: base64Encoded
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to send email via Gmail');
  }

  return response.json();
};

// 2. Google Drive API Implementation
export const listDriveFiles = async (token: string): Promise<GoogleDriveFile[]> => {
  const query = encodeURIComponent("mimeType = 'text/html' or mimeType = 'application/json' or name contains 'OnRoute'");
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files?pageSize=12&fields=files(id,name,mimeType,webViewLink,iconLink,createdTime)&orderBy=createdTime%20desc&q=${query}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to list Drive files');
  }

  const data = await response.json();
  return data.files || [];
};

export const uploadDriveFile = async (
  token: string,
  name: string,
  mimeType: string,
  content: string
): Promise<GoogleDriveFile> => {
  // Step A: Create metadata
  const metaResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name,
      mimeType
    })
  });

  if (!metaResponse.ok) {
    const errorData = await metaResponse.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to initialize file metadata on Drive');
  }

  const meta = await metaResponse.json();
  const fileId = meta.id;

  // Step B: Upload media content
  const mediaResponse = await fetch(
    `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': mimeType
      },
      body: content
    }
  );

  if (!mediaResponse.ok) {
    const errorData = await mediaResponse.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to upload content to Drive file');
  }

  // Step C: Retrieve the webViewLink for direct previewing/sharing
  const finalResponse = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?fields=id,name,mimeType,webViewLink,iconLink,createdTime`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!finalResponse.ok) {
    return {
      id: fileId,
      name,
      mimeType,
      webViewLink: `https://drive.google.com/open?id=${fileId}`,
      createdTime: new Date().toISOString()
    };
  }

  return finalResponse.json();
};

export const deleteDriveFile = async (token: string, fileId: string): Promise<void> => {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to delete Drive file');
  }
};

// 3. Google Forms API Implementation
export const createNEMTFeedbackForm = async (
  token: string,
  title: string
): Promise<GoogleForm> => {
  // Create blank form
  const response = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      info: {
        title,
        documentTitle: title
      }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create Google Form');
  }

  const form = await response.json();
  const formId = form.formId;

  // Add questions to the form
  const updateResponse = await fetch(`https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        {
          createItem: {
            item: {
              title: "Patient Experience & Assistance Rating",
              description: "How would you rate the driver's door-to-door handoff and assistance?",
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: "RADIO",
                    options: [
                      { value: "5 - Excellent, highly compassionate" },
                      { value: "4 - Good & supportive" },
                      { value: "3 - Satisfactory" },
                      { value: "2 - Average" },
                      { value: "1 - Poor, needs training" }
                    ]
                  }
                }
              }
            },
            location: {
              index: 0
            }
          }
        },
        {
          createItem: {
            item: {
              title: "Ride Safety & Comfort Feedback",
              description: "Did the driver follow smooth acceleration/braking protocols?",
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: "RADIO",
                    options: [
                      { value: "Yes, felt completely safe" },
                      { value: "Mostly safe, slightly fast" },
                      { value: "No, felt bumpy/uncomfortable" }
                    ]
                  }
                }
              }
            },
            location: {
              index: 1
            }
          }
        },
        {
          createItem: {
            item: {
              title: "Caregiver & Family Satisfaction",
              description: "Was the boarding checklist executed as expected?",
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: "RADIO",
                    options: [
                      { value: "Yes, perfectly done" },
                      { value: "Partial checklist followed" },
                      { value: "No, ignored checklist" }
                    ]
                  }
                }
              }
            },
            location: {
              index: 2
            }
          }
        },
        {
          createItem: {
            item: {
              title: "Additional Notes or Driver Commendations",
              questionItem: {
                question: {
                  textQuestion: {
                    paragraph: true
                  }
                }
              }
            },
            location: {
              index: 3
            }
          }
        }
      ]
    })
  });

  if (!updateResponse.ok) {
    const errorData = await updateResponse.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to populate Google Form with NEMT questions');
  }

  return {
    formId,
    responderUri: form.responderUri || `https://docs.google.com/forms/d/e/${formId}/viewform`,
    title
  };
};

// 4. Google Slides API Implementation
export const createNEMTSlides = async (
  token: string,
  title: string
): Promise<GooglePresentation> => {
  // Step A: Create blank presentation
  const response = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create Google Slides presentation');
  }

  const presentation = await response.json();
  const presentationId = presentation.presentationId;

  // Step B: Let's fetch the slides layout to find title slide ID or modify slides
  // We can perform a batchUpdate to add a slide and some text.
  const slideId1 = 'slide_safety_1';
  const slideId2 = 'slide_safety_2';
  
  const updateResponse = await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        // Slide 1: Patient Escort Protocol
        {
          createSlide: {
            objectId: slideId1,
            insertionIndex: 1,
            slideLayoutReference: {
              predefinedLayout: "TITLE_AND_BODY"
            }
          }
        },
        // Slide 2: Compliance Checklist Requirements
        {
          createSlide: {
            objectId: slideId2,
            insertionIndex: 2,
            slideLayoutReference: {
              predefinedLayout: "TITLE_AND_BODY"
            }
          }
        },
        // Populate Slide 1 content
        {
          insertText: {
            objectId: slideId1,
            text: "\nOnRoute Patient Escort Protocol\n\n• Door-to-door physical support is mandatory for senior riders.\n• Always match caregiver contact details prior to departure.\n• Verify physical handoff before completing the ride."
          }
        },
        // Populate Slide 2 content
        {
          insertText: {
            objectId: slideId2,
            text: "\nNEMT Fleet Compliance & Safety Standards\n\n• Acceleration and braking must stay within safety parameters (Smooth acceleration active).\n• Electronic Proof of Boarding (Photo & Signature) is required for billing.\n• Report any route obstacles immediately via Flight Deck."
          }
        }
      ]
    })
  });

  if (!updateResponse.ok) {
    console.warn('Failed to populate Slides with customized shapes, blank presentation created.');
  }

  return {
    presentationId,
    title,
    webViewLink: `https://docs.google.com/presentation/d/${presentationId}/edit`
  };
};

// 5. Google Sheets API Implementation
export const createNEMTSpreadsheet = async (
  token: string,
  title: string,
  trips: TripRequest[],
  drivers: Driver[]
): Promise<GoogleSpreadsheet> => {
  // Step A: Create the spreadsheet
  const response = await fetch('https://sheets.googleapis.com/v1/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: {
        title
      }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create Google Spreadsheet');
  }

  const sheet = await response.json();
  const spreadsheetId = sheet.spreadsheetId;
  const spreadsheetUrl = sheet.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // Step B: Append headers and trip rows
  const headers = ['Trip ID', 'Passenger', 'Contact', 'Service Type', 'Distance (mi)', 'Fare ($)', 'Status', 'Driver', 'Date Scheduled'];
  const rows = trips.map(trip => {
    const driverName = drivers.find(d => d.id === trip.driverId)?.name || 'Unassigned';
    return [
      trip.id,
      trip.customerName || 'NEMT Patient',
      trip.customerPhone || 'N/A',
      trip.serviceType.toUpperCase(),
      trip.estimatedMiles,
      trip.totalFare,
      trip.status.toUpperCase(),
      driverName,
      trip.createdAt
    ];
  });

  const values = [headers, ...rows];

  const appendResponse = await fetch(
    `https://sheets.googleapis.com/v1/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        range: 'Sheet1!A1',
        majorDimension: 'ROWS',
        values
      })
    }
  );

  if (!appendResponse.ok) {
    console.warn('Failed to populate Google Sheets with trip values, created empty sheet.');
  }

  return {
    spreadsheetId,
    title,
    spreadsheetUrl
  };
};

