import React, { useState, useEffect } from 'react';
import {
  Cloud,
  Mail,
  FileText,
  Presentation,
  ClipboardList,
  Send,
  Trash2,
  ExternalLink,
  LogOut,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Loader2,
  FileDown,
  FileSpreadsheet
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  initAuth,
  googleSignIn,
  logout
} from '../lib/workspaceAuth';
import {
  listDriveFiles,
  uploadDriveFile,
  deleteDriveFile,
  createNEMTFeedbackForm,
  createNEMTSlides,
  createNEMTSpreadsheet,
  sendGmailMessage,
  GoogleDriveFile,
  GoogleForm,
  GooglePresentation,
  GoogleSpreadsheet
} from '../lib/workspaceApi';
import { TripRequest, Driver } from '../types';

interface WorkspaceHubProps {
  activeTrip: TripRequest | null;
  trips: TripRequest[];
  drivers: Driver[];
}

export const WorkspaceHub: React.FC<WorkspaceHubProps> = ({
  activeTrip,
  trips,
  drivers
}) => {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);

  // API Lists / Results states
  const [driveFiles, setDriveFiles] = useState<GoogleDriveFile[]>([]);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  const [lastForm, setLastForm] = useState<GoogleForm | null>(null);
  const [isCreatingForm, setIsCreatingForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [lastPresentation, setLastPresentation] = useState<GooglePresentation | null>(null);
  const [isCreatingSlides, setIsCreatingSlides] = useState(false);
  const [slidesError, setSlidesError] = useState<string | null>(null);

  const [lastSpreadsheet, setLastSpreadsheet] = useState<GoogleSpreadsheet | null>(null);
  const [isCreatingSheets, setIsCreatingSheets] = useState(false);
  const [sheetsError, setSheetsError] = useState<string | null>(null);

  // Gmail email form states
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sentLogs, setSentLogs] = useState<{ id: string; to: string; subject: string; time: string }[]>([]);

  // Action status feedbacks
  const [isUploadingManifest, setIsUploadingManifest] = useState(false);
  const [manifestSuccess, setManifestSuccess] = useState(false);

  // Initialize auth
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsLoadingAuth(false);
        // Pre-fetch files if token exists
        fetchDriveFiles(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsLoadingAuth(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoadingAuth(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        fetchDriveFiles(result.accessToken);
      }
    } catch (err: any) {
      console.error('Workspace Login Error:', err);
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to sign out of Google Workspace?')) {
      await logout();
      setUser(null);
      setToken(null);
      setNeedsAuth(true);
      setDriveFiles([]);
      setLastForm(null);
      setLastPresentation(null);
      setLastSpreadsheet(null);
    }
  };

  // Google Drive Action: List Files
  const fetchDriveFiles = async (accessToken: string) => {
    if (!accessToken) return;
    setIsLoadingDrive(true);
    setDriveError(null);
    try {
      const files = await listDriveFiles(accessToken);
      setDriveFiles(files);
    } catch (err: any) {
      setDriveError(err.message || 'Failed to sync Google Drive files');
    } finally {
      setIsLoadingDrive(false);
    }
  };

  // Google Drive Action: Upload Active Manifest HTML
  const handleUploadActiveManifest = async () => {
    if (!token || !activeTrip) return;

    const patientName = activeTrip.customerName || 'NEMT Patient';
    const fileName = `OnRoute-Compliance-Manifest-${patientName.replace(/\s+/g, '-')}-${activeTrip.id}.html`;

    const confirmUpload = window.confirm(
      `Save and upload digital compliance certificate for ${patientName} to your Google Drive?\n\nThis will create a new file named: ${fileName}`
    );
    if (!confirmUpload) return;

    setIsUploadingManifest(true);
    setManifestSuccess(false);

    try {
      // Generate styled HTML manifest
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>OnRoute Compliance Certificate</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #0E4257; padding: 30px; line-height: 1.6; }
            .header { border-bottom: 2px solid #1C6E8C; padding-bottom: 15px; margin-bottom: 25px; }
            .title { font-size: 24px; font-weight: bold; color: #1C6E8C; margin: 0; }
            .subtitle { font-size: 14px; color: #3BA99C; margin: 5px 0 0 0; text-transform: uppercase; font-weight: bold; }
            .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; margin-bottom: 25px; }
            .section { background: #f4f7f9; padding: 15px; border-radius: 8px; border: 1px solid #e1e7ec; }
            .section-title { font-weight: bold; font-size: 14px; text-transform: uppercase; margin-bottom: 10px; color: #1C6E8C; border-bottom: 1px solid #d1d9e0; padding-bottom: 5px;}
            .item { font-size: 13px; margin-bottom: 6px; }
            .label { font-weight: bold; color: #5c727d; }
            .checklist-item { display: flex; align-items: center; gap: 8px; font-size: 13px; margin: 6px 0; }
            .checked { color: #10B981; font-weight: bold; }
            .unchecked { color: #EF4444; text-decoration: line-through; }
            .signature-box { border: 1px dashed #1C6E8C; height: 60px; display: flex; align-items: center; justify-content: center; font-style: italic; background: white; margin-top: 10px; }
            .photo-box { border: 1px solid #ccc; max-width: 100%; height: auto; border-radius: 6px; margin-top: 10px; text-align: center; background: #eee; }
            .footer { font-size: 11px; text-align: center; margin-top: 40px; color: #7f8c8d; border-top: 1px solid #eee; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">OnRoute Transportation Services</h1>
            <p class="subtitle">Official NEMT Electronic Compliance & Boarding Certificate</p>
          </div>
          
          <div class="grid">
            <div class="section">
              <h2 class="section-title">Passenger Profile</h2>
              <div class="item"><span class="label">Patient Name:</span> ${activeTrip.customerName}</div>
              <div class="item"><span class="label">Caregiver Track:</span> ${activeTrip.caregiver?.enabled ? 'Active (' + activeTrip.caregiver.relationship + ')' : 'None'}</div>
              <div class="item"><span class="label">Contact Phone:</span> ${activeTrip.customerPhone}</div>
              <div class="item"><span class="label">Route From:</span> ${activeTrip.fromAddress}</div>
              <div class="item"><span class="label">Route To:</span> ${activeTrip.toAddress}</div>
            </div>
            
            <div class="section">
              <h2 class="section-title">Ride Dispatch Details</h2>
              <div class="item"><span class="label">Service Type:</span> ${activeTrip.serviceType.toUpperCase()}</div>
              <div class="item"><span class="label">Trip Fare:</span> $${activeTrip.totalFare.toFixed(2)}</div>
              <div class="item"><span class="label">Distance:</span> ${activeTrip.estimatedMiles} miles</div>
              <div class="item"><span class="label">Status:</span> ${activeTrip.status.toUpperCase()}</div>
              <div class="item"><span class="label">Intake Notes:</span> ${activeTrip.notes || 'No notes added'}</div>
            </div>
          </div>

          <div class="section" style="margin-bottom: 25px;">
            <h2 class="section-title">Completed Care Checklist Compliance</h2>
            <div class="checklist-item">
              <span class="${activeTrip.careChecklist?.helpToDoor ? 'checked' : 'unchecked'}">✔ Door-to-door handoff executed</span>
            </div>
            <div class="checklist-item">
              <span class="${activeTrip.careChecklist?.carryInside ? 'checked' : 'unchecked'}">✔ Groceries/Medication carried inside</span>
            </div>
            <div class="checklist-item">
              <span class="${activeTrip.careChecklist?.wellnessCheck ? 'checked' : 'unchecked'}">✔ Warm wellness checklist completed</span>
            </div>
            <div class="checklist-item">
              <span class="${activeTrip.careChecklist?.companionSeat ? 'checked' : 'unchecked'}">✔ Caregiver seat secured</span>
            </div>
          </div>

          <div class="grid">
            <div class="section">
              <h2 class="section-title">Digital Proof of Delivery Signature</h2>
              ${activeTrip.signature 
                ? `<div class="signature-box" style="font-size: 18px; color: #1C6E8C; font-family: cursive;">${activeTrip.signature}</div>`
                : '<div class="signature-box" style="color: #EF4444;">No signature collected yet.</div>'
              }
            </div>
            <div class="section">
              <h2 class="section-title">Safety Validation Photo</h2>
              ${activeTrip.proofPhoto 
                ? `<div style="text-align:center;"><img src="${activeTrip.proofPhoto}" style="max-height: 80px; border-radius:4px; border:1px solid #1C6E8C;" /></div>`
                : '<div class="signature-box" style="color: #EF4444;">No photo proof captured.</div>'
              }
            </div>
          </div>

          <div class="footer">
            © 2026 OnRoute Transportation Services, Inc. • Pasco County NEMT Division • Certificate ID: ${activeTrip.id}
          </div>
        </body>
        </html>
      `;

      await uploadDriveFile(token, fileName, 'text/html', htmlContent);
      setManifestSuccess(true);
      fetchDriveFiles(token);
      setTimeout(() => setManifestSuccess(false), 5000);
    } catch (err: any) {
      alert(`Failed to save certificate: ${err.message}`);
    } finally {
      setIsUploadingManifest(false);
    }
  };

  // Google Drive Action: Delete File
  const handleDeleteFile = async (fileId: string, fileName: string) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${fileName}" from Google Drive?\n\nThis operation is permanent and cannot be undone.`
    );
    if (!confirmDelete) return;

    try {
      await deleteDriveFile(token!, fileId);
      setDriveFiles(prev => prev.filter(f => f.id !== fileId));
      alert('File deleted successfully from Google Drive.');
    } catch (err: any) {
      alert(`Failed to delete file: ${err.message}`);
    }
  };

  // Google Forms Action: Create Feedback Form
  const handleCreateForm = async () => {
    if (!token) return;

    const confirmForm = window.confirm(
      "Create a brand new NEMT Passenger Feedback Google Form?\n\nThis form will include safety rating scales and door-to-door escort verification questions."
    );
    if (!confirmForm) return;

    setIsCreatingForm(true);
    setFormError(null);
    try {
      const formObj = await createNEMTFeedbackForm(token, "OnRoute NEMT Passenger Experience Survey");
      setLastForm(formObj);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create Google Form');
    } finally {
      setIsCreatingForm(false);
    }
  };

  // Google Slides Action: Create Slides
  const handleCreateSlides = async () => {
    if (!token) return;

    const confirmSlides = window.confirm(
      "Generate a customized Google Slides training presentation for OnRoute NEMT Drivers?\n\nThis deck will detail escort protocols, compliance rules, and safety checklist standards."
    );
    if (!confirmSlides) return;

    setIsCreatingSlides(true);
    setSlidesError(null);
    try {
      const slidesObj = await createNEMTSlides(token, "OnRoute NEMT Safety & Compliance Guidelines");
      setLastPresentation(slidesObj);
    } catch (err: any) {
      setSlidesError(err.message || 'Failed to create Google Slides');
    } finally {
      setIsCreatingSlides(false);
    }
  };

  // Google Sheets Action: Create Spreadsheet Log
  const handleCreateSpreadsheet = async () => {
    if (!token) return;

    const confirmSheets = window.confirm(
      "Export active trip logs and dispatcher handshakes into a formatted Google Sheet?\n\nThis will write headers and record all live dispatches, mileage, and fares directly to your Drive."
    );
    if (!confirmSheets) return;

    setIsCreatingSheets(true);
    setSheetsError(null);
    try {
      const sheetsObj = await createNEMTSpreadsheet(
        token,
        `OnRoute NEMT Dispatch Log - ${new Date().toLocaleDateString()}`,
        trips,
        drivers
      );
      setLastSpreadsheet(sheetsObj);
    } catch (err: any) {
      setSheetsError(err.message || 'Failed to create Google Spreadsheet');
    } finally {
      setIsCreatingSheets(false);
    }
  };

  // Gmail Action: Pre-populate and Send Email
  const fillEmailTemplate = (templateType: 'booking' | 'pod') => {
    if (!activeTrip) {
      alert('Please ensure there is an active simulated trip first.');
      return;
    }

    const patient = activeTrip.customerName || 'NEMT Patient';
    const driver = drivers.find(d => d.id === activeTrip.driverId)?.name || 'OnRoute Approved Driver';

    if (templateType === 'booking') {
      setEmailSubject(`OnRoute NEMT Ride Scheduled: ${patient}`);
      setEmailTo(activeTrip.customerPhone ? `${patient.toLowerCase().replace(/\s+/g, '')}@example.com` : 'caregiver@example.com');
      setEmailBody(`
        <div style="font-family: Arial, sans-serif; color: #0E4257; padding: 20px; border: 1px solid #e1e7ec; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #1C6E8C;">OnRoute Dispatch Confirmation</h2>
          <p>Hello Caregiver,</p>
          <p>We are pleased to confirm that a non-emergency medical transportation (NEMT) ride has been scheduled for <strong>${patient}</strong>.</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <tr>
              <td style="padding: 8px; font-weight: bold; background: #f4f7f9; width: 30%;">Pickup From:</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee;">${activeTrip.fromAddress}</td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: bold; background: #f4f7f9;">Destination:</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee;">${activeTrip.toAddress}</td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: bold; background: #f4f7f9;">Assigned Driver:</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee;">${driver}</td>
            </tr>
          </table>
          <p style="margin-top: 20px;">Our drivers provide full door-to-door assistance. Please let us know if there are specific boarding needs.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;" />
          <p style="font-size: 11px; color: #7f8c8d; text-align: center;">OnRoute Transportation Inc • Pasco County Division • Hotline (727) 555-ONRT</p>
        </div>
      `);
    } else {
      setEmailSubject(`OnRoute NEMT Compliance Receipt: ${patient}`);
      setEmailTo(activeTrip.customerPhone ? `${patient.toLowerCase().replace(/\s+/g, '')}@example.com` : 'caregiver@example.com');
      setEmailBody(`
        <div style="font-family: Arial, sans-serif; color: #0E4257; padding: 20px; border: 1px solid #e1e7ec; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #1C6E8C; border-bottom: 2px solid #3BA99C; padding-bottom: 10px;">OnRoute Ride Completed</h2>
          <p>Dear Family Representative / Caregiver,</p>
          <p>This is to confirm that <strong>${patient}</strong> has been safely escorted and dropped off at <strong>${activeTrip.toAddress}</strong>.</p>
          
          <div style="background: #f4f7f9; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h4 style="margin: 0 0 10px 0; color: #1C6E8C;">Completed Care Handoff:</h4>
            <ul style="margin: 0; padding-left: 20px;">
              <li>Door-to-door physically completed: ${activeTrip.careChecklist?.helpToDoor ? '✔ Yes' : '✘ No'}</li>
              <li>Settle inside Assistance: ${activeTrip.careChecklist?.carryInside ? '✔ Yes' : '✘ No'}</li>
              <li>Warm wellness confirmation: ${activeTrip.careChecklist?.wellnessCheck ? '✔ Yes' : '✘ No'}</li>
            </ul>
          </div>

          <p>Digital signature captured: <strong>${activeTrip.signature || 'Collected Digitally'}</strong></p>
          <p>Thank you for choosing OnRoute. We treat your loved ones with the compassion they deserve.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;" />
          <p style="font-size: 11px; color: #7f8c8d; text-align: center;">OnRoute Transportation Inc • Pasco County Division</p>
        </div>
      `);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !emailTo || !emailSubject || !emailBody) {
      alert('Please fill out all email form fields.');
      return;
    }

    const confirmSend = window.confirm(
      `Send this email notification via your Google Gmail account to: ${emailTo}?\n\nSubject: ${emailSubject}`
    );
    if (!confirmSend) return;

    setIsSendingEmail(true);
    setEmailSuccess(false);
    setEmailError(null);

    try {
      await sendGmailMessage(token, emailTo, emailSubject, emailBody);
      setEmailSuccess(true);
      const newLog = {
        id: Math.random().toString(36).substring(2, 9),
        to: emailTo,
        subject: emailSubject,
        time: new Date().toLocaleTimeString()
      };
      setSentLogs(prev => [newLog, ...prev]);

      // Reset form fields
      setEmailSubject('');
      setEmailBody('');
      setTimeout(() => setEmailSuccess(false), 5000);
    } catch (err: any) {
      setEmailError(err.message || 'Failed to send email via Gmail API');
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-[580px] text-left">
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-[#1C6E8C] to-[#0E4257] p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cloud className="text-emerald-300 shrink-0" size={24} />
            <h2 className="text-xl font-extrabold tracking-tight">OnRoute Workspace Integration</h2>
          </div>
          <p className="text-xs text-slate-200 mt-1">
            Authorize your corporate Google Workspace account to upload ride manifests to Drive, mail Caregiver logs using Gmail, and generate Slides or Feedback Forms dynamically.
          </p>
        </div>

        {/* Auth Profile Section */}
        {user ? (
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xs py-1.5 px-3 rounded-2xl border border-white/20">
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || 'Google User'} className="w-8 h-8 rounded-full border border-emerald-400" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center font-bold text-white text-xs">
                {user.displayName?.[0] || 'U'}
              </div>
            )}
            <div className="text-left">
              <p className="text-xs font-black leading-none text-white">{user.displayName || 'Authorized User'}</p>
              <p className="text-[10px] text-emerald-300 font-medium leading-none mt-1 truncate max-w-[150px]">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 hover:bg-white/10 rounded-lg text-red-300 hover:text-red-400 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <div>
            {isLoadingAuth ? (
              <div className="flex items-center gap-2 text-xs bg-white/10 py-2 px-4 rounded-xl">
                <Loader2 className="animate-spin text-emerald-300" size={14} />
                <span>Checking login state...</span>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="gsi-material-button bg-white text-slate-700 font-bold hover:bg-slate-50 transition-all border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-2.5 shadow-md cursor-pointer text-xs"
              >
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4 shrink-0">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
                <span>Authorize with Google Account</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* CORE INTEGRATION DASHBOARD */}
      {needsAuth ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#f4f7f9]">
          <div className="bg-[#1C6E8C]/10 text-[#1C6E8C] p-4 rounded-full mb-4 animate-bounce">
            <Cloud size={32} />
          </div>
          <h3 className="text-base font-extrabold text-[#0E4257]">Google Workspace Authorization Required</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
            Please sign in with your corporate Google Account to safely unlock OnRoute's dispatch file transfers, automated mailroom, compliance deck building, and customer feedback surveys.
          </p>
          <button
            onClick={handleLogin}
            className="mt-4 bg-[#1C6E8C] hover:bg-[#0E4257] text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
          >
            <Cloud size={14} />
            <span>Securely Connect to Workspace Now</span>
          </button>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 bg-[#f4f7f9] overflow-y-auto">
          
          {/* LEFT PANEL: DRIVE MANAGEMENT & GOOGLE SLIDES / FORMS ACTIONS (7 columns) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* GOOGLE DRIVE CARD */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Cloud className="text-[#3BA99C] shrink-0" size={18} />
                  <span className="text-xs font-black text-[#0E4257] uppercase tracking-wider">Google Drive Document Repository</span>
                </div>
                <button
                  onClick={() => token && fetchDriveFiles(token)}
                  disabled={isLoadingDrive}
                  className="p-1 hover:bg-slate-100 rounded text-slate-500 transition-colors cursor-pointer"
                  title="Sync files"
                >
                  <RefreshCw size={13} className={isLoadingDrive ? "animate-spin" : ""} />
                </button>
              </div>

              {/* Upload Active Manifest Button */}
              {activeTrip ? (
                <div className="bg-emerald-50/70 border border-emerald-500/20 rounded-xl p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="text-left">
                    <p className="text-[10px] font-black uppercase text-[#3BA99C] tracking-wider leading-none">Active Trip Compliance Manifest</p>
                    <p className="text-xs text-slate-700 font-extrabold mt-1">Manifest for ${activeTrip.customerName || 'NEMT Patient'}</p>
                    <p className="text-[10px] text-slate-500 font-medium">Status: {activeTrip.status.toUpperCase()} • {activeTrip.serviceType.toUpperCase()} Service</p>
                  </div>
                  <button
                    onClick={handleUploadActiveManifest}
                    disabled={isUploadingManifest}
                    className="w-full sm:w-auto bg-[#3BA99C] hover:bg-[#1C6E8C] text-white py-1.5 px-3 rounded-lg text-[10px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                  >
                    {isUploadingManifest ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <FileDown size={12} />
                    )}
                    <span>{isUploadingManifest ? "Saving..." : manifestSuccess ? "Manifest Uploaded!" : "Upload to Drive"}</span>
                  </button>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl p-3 text-center border border-dashed border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400">No active dispatch simulation currently running. Create a ride request first.</p>
                </div>
              )}

              {/* List of Drive Files */}
              <div className="space-y-2">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Uploaded Ride Compliance Manifests</span>
                
                {isLoadingDrive ? (
                  <div className="flex items-center justify-center py-6 gap-2 text-xs text-slate-500">
                    <Loader2 size={14} className="animate-spin text-[#1C6E8C]" />
                    <span>Loading files from Google Drive...</span>
                  </div>
                ) : driveError ? (
                  <div className="bg-red-50 border border-red-500/20 text-red-700 text-xs p-3 rounded-xl flex items-center gap-2">
                    <AlertTriangle size={14} className="shrink-0 text-red-500" />
                    <span>{driveError}</span>
                  </div>
                ) : driveFiles.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs font-bold border border-dashed border-slate-200 rounded-xl">
                    No matching compliance certificates found on your Drive yet.
                  </div>
                ) : (
                  <div className="max-h-[190px] overflow-y-auto space-y-1.5 pr-1">
                    {driveFiles.map(file => (
                      <div key={file.id} className="flex justify-between items-center bg-slate-50 hover:bg-slate-100 p-2 rounded-xl border border-slate-200 transition-colors text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          {file.iconLink ? (
                            <img src={file.iconLink} alt="icon" className="w-4 h-4 shrink-0" referrerPolicy="no-referrer" />
                          ) : (
                            <FileText className="text-slate-400 shrink-0" size={14} />
                          )}
                          <div className="text-left min-w-0">
                            <p className="font-extrabold text-slate-800 truncate leading-snug">{file.name}</p>
                            <p className="text-[9px] text-slate-500 font-mono">ID: {file.id.substring(0, 8)}... • {new Date(file.createdTime).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-slate-200 hover:bg-[#1C6E8C] hover:text-white text-slate-600 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Open File in Google Drive"
                          >
                            <ExternalLink size={12} />
                          </a>
                          <button
                            onClick={() => handleDeleteFile(file.id, file.name)}
                            className="bg-slate-200 hover:bg-red-600 hover:text-white text-red-600 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Delete file"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* DYNAMIC FORMS, SLIDES & SHEETS GENERATION CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              {/* GOOGLE FORMS GENERATOR */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-left">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <ClipboardList className="text-purple-500 shrink-0" size={16} />
                  <span className="text-[10px] font-black text-[#0E4257] uppercase tracking-wider">Patient Feedback Forms</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Create responsive NEMT feedback surveys pre-configured with safety and care evaluation matrices.
                </p>

                {lastForm ? (
                  <div className="bg-purple-50 border border-purple-500/20 p-2.5 rounded-xl space-y-1 text-[10px]">
                    <p className="font-black text-purple-700 uppercase">Live Form Generated!</p>
                    <p className="font-extrabold text-slate-800 leading-tight truncate">{lastForm.title}</p>
                    <div className="flex gap-1.5 mt-2">
                      <a
                        href={lastForm.responderUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center bg-purple-600 hover:bg-purple-700 text-white font-bold py-1 px-2 rounded-md flex items-center justify-center gap-1 transition-all"
                      >
                        <ExternalLink size={10} />
                        <span>Open Live Survey</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleCreateForm}
                    disabled={isCreatingForm}
                    className="w-full bg-purple-100 hover:bg-purple-200 text-purple-700 border border-purple-200 py-1.5 px-3 rounded-xl text-[10px] font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    {isCreatingForm ? (
                      <Loader2 size={12} className="animate-spin text-purple-700" />
                    ) : (
                      <ClipboardList size={12} />
                    )}
                    <span>{isCreatingForm ? "Generating Form..." : "Create NEMT Evaluation Form"}</span>
                  </button>
                )}
                {formError && (
                  <p className="text-[9px] font-bold text-red-600">{formError}</p>
                )}
              </div>

              {/* GOOGLE SLIDES GENERATOR */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-left">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <Presentation className="text-amber-500 shrink-0" size={16} />
                  <span className="text-[10px] font-black text-[#0E4257] uppercase tracking-wider">Compliance Training Slides</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Generate customized compliance & safety training presentation decks for NEMT drivers.
                </p>

                {lastPresentation ? (
                  <div className="bg-amber-50 border border-amber-500/20 p-2.5 rounded-xl space-y-1 text-[10px]">
                    <p className="font-black text-amber-700 uppercase">Training Deck Ready!</p>
                    <p className="font-extrabold text-slate-800 leading-tight truncate">{lastPresentation.title}</p>
                    <div className="flex gap-1.5 mt-2">
                      <a
                        href={lastPresentation.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center bg-amber-500 hover:bg-amber-600 text-white font-bold py-1 px-2 rounded-md flex items-center justify-center gap-1 transition-all"
                      >
                        <ExternalLink size={10} />
                        <span>Open Slides Editor</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleCreateSlides}
                    disabled={isCreatingSlides}
                    className="w-full bg-amber-100 hover:bg-amber-200 text-amber-700 border border-amber-200 py-1.5 px-3 rounded-xl text-[10px] font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    {isCreatingSlides ? (
                      <Loader2 size={12} className="animate-spin text-amber-700" />
                    ) : (
                      <Presentation size={12} />
                    )}
                    <span>{isCreatingSlides ? "Building Slides..." : "Generate Driver Safety Slides"}</span>
                  </button>
                )}
                {slidesError && (
                  <p className="text-[9px] font-bold text-red-600">{slidesError}</p>
                )}
              </div>

              {/* GOOGLE SHEETS GENERATOR */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-left">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <FileSpreadsheet className="text-emerald-500 shrink-0" size={16} />
                  <span className="text-[10px] font-black text-[#0E4257] uppercase tracking-wider">Dispatch Google Sheets</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Export live dispatch records and fare statistics into a formatted spreadsheet log in real-time.
                </p>

                {lastSpreadsheet ? (
                  <div className="bg-emerald-50 border border-emerald-500/20 p-2.5 rounded-xl space-y-1 text-[10px]">
                    <p className="font-black text-emerald-700 uppercase">Spreadsheet Created!</p>
                    <p className="font-extrabold text-slate-800 leading-tight truncate">{lastSpreadsheet.title}</p>
                    <div className="flex gap-1.5 mt-2">
                      <a
                        href={lastSpreadsheet.spreadsheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-2 rounded-md flex items-center justify-center gap-1 transition-all"
                      >
                        <ExternalLink size={10} />
                        <span>Open Sheets Editor</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleCreateSpreadsheet}
                    disabled={isCreatingSheets}
                    className="w-full bg-emerald-100 hover:bg-emerald-200 text-emerald-700 border border-emerald-200 py-1.5 px-3 rounded-xl text-[10px] font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    {isCreatingSheets ? (
                      <Loader2 size={12} className="animate-spin text-emerald-700" />
                    ) : (
                      <FileSpreadsheet size={12} />
                    )}
                    <span>{isCreatingSheets ? "Logging to Sheets..." : "Export Dispatches to Sheets"}</span>
                  </button>
                )}
                {sheetsError && (
                  <p className="text-[9px] font-bold text-red-600">{sheetsError}</p>
                )}
              </div>

            </div>

          </div>

          {/* RIGHT PANEL: GMAIL DISPATCH & RECEIPT MAILROOM (5 columns) */}
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Mail className="text-sky-500 shrink-0" size={18} />
                <span className="text-xs font-black text-[#0E4257] uppercase tracking-wider">Gmail Caregiver Notification Hub</span>
              </div>

              {/* Template Quick Fills */}
              {activeTrip ? (
                <div className="space-y-1.5">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">Auto-Fill Notifications for Active Trip</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => fillEmailTemplate('booking')}
                      className="flex-1 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-100 rounded-lg py-1 px-2 text-[10px] font-black text-center transition-colors cursor-pointer"
                    >
                      Fill Pick-up Details
                    </button>
                    <button
                      onClick={() => fillEmailTemplate('pod')}
                      className="flex-1 bg-[#3BA99C]/10 hover:bg-[#3BA99C]/20 text-[#3BA99C] border border-[#3BA99C]/20 rounded-lg py-1 px-2 text-[10px] font-black text-center transition-colors cursor-pointer"
                    >
                      Fill Completion Receipt
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl p-2.5 text-center border border-dashed border-slate-200">
                  <p className="text-[9px] font-bold text-slate-400">Create an active ride request to unlock automatic notification autofills.</p>
                </div>
              )}

              {/* Email Composition Form */}
              <form onSubmit={handleSendEmail} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">To (Caregiver Email)</label>
                  <input
                    type="email"
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    placeholder="caregiver@example.com"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-[#1C6E8C] focus:bg-white outline-hidden font-extrabold text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">Subject Line</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="OnRoute NEMT Booking Receipt"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-[#1C6E8C] focus:bg-white outline-hidden font-extrabold text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">Email Message (HTML supported)</label>
                  <textarea
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Message contents describing handoff metrics..."
                    required
                    rows={4}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-[#1C6E8C] focus:bg-white outline-hidden font-medium text-slate-700 min-h-[90px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingEmail}
                  className="w-full bg-[#1C6E8C] hover:bg-[#0E4257] text-white py-2 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                >
                  {isSendingEmail ? (
                    <Loader2 size={13} className="animate-spin text-white" />
                  ) : (
                    <Send size={13} />
                  )}
                  <span>{isSendingEmail ? "Transmitting..." : emailSuccess ? "Message Transmitted!" : "Transmit Notification Email"}</span>
                </button>
              </form>
              
              {emailError && (
                <p className="text-[10px] font-bold text-red-600 bg-red-50 p-2 rounded-lg border border-red-500/20">{emailError}</p>
              )}
            </div>

            {/* Sent Email Log History */}
            <div className="space-y-2 border-t border-slate-100 pt-3 mt-auto">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">Session Transmission History</span>
              {sentLogs.length === 0 ? (
                <p className="text-[9px] text-slate-400 font-bold italic">No emails sent in this active simulator session.</p>
              ) : (
                <div className="max-h-[110px] overflow-y-auto space-y-1 pr-1">
                  {sentLogs.map(log => (
                    <div key={log.id} className="flex justify-between items-center bg-slate-50 p-1.5 rounded-lg border border-slate-200 text-[10px]">
                      <div className="text-left min-w-0">
                        <p className="font-extrabold text-slate-700 truncate">To: {log.to}</p>
                        <p className="text-slate-500 truncate">{log.subject}</p>
                      </div>
                      <div className="text-right shrink-0 pl-2">
                        <span className="bg-emerald-100 text-emerald-800 text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase">SENT</span>
                        <p className="text-[8px] text-slate-400 font-mono mt-0.5">{log.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}
    </div>
  );
};
