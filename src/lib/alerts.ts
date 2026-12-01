// Mock Alerting Service (Simulating Twilio & EmailJS for Phase 2 Demo)

export const sendTwilioSMS = async (guardianPhone: string, patientName: string, data: any) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`[TWILIO SMS SENT] To: ${guardianPhone}`);
      console.log(`Body: EMERGENCY DISPATCH ACTIVE for ${patientName}. Case ID: ${data.caseId}. Ambulance: ${data.ambulanceNumber} en route to ${data.assignedHospital}.`);
      resolve({ status: 'success', message: 'SMS Sent successfully' });
    }, 1500); // simulate network delay
  });
};

export const sendDoctorEmail = async (doctorEmail: string, patientName: string, vitals: any, dispatchData: any) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`[EMAILJS SENT] To: ${doctorEmail}`);
      console.log(`Subject: CRITICAL ALERT: ${patientName} - Hospital Pre-Arrival`);
      console.log(`Body: BPM: ${vitals.bpm}, SpO2: ${vitals.spo2}%. Routing to ${dispatchData.assignedHospital}.`);
      resolve({ status: 'success', message: 'Email Sent successfully' });
    }, 2000); // simulate network delay
  });
};
