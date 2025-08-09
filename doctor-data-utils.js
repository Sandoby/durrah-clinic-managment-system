/**
 * Simple Doctor Data Management
 * Handles data storage and retrieval for doctors and patients
 */

class DoctorDataManager {
  constructor() {
    this.currentUser = null;
    this.currentDoctorId = null;
    this.isAdminView = false;
    this.initialize();
  }

  initialize() {
    console.log('🔧 Initializing Doctor Data Manager...');
    
    // Get current user from session
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
    
    if (this.currentUser.role === 'admin') {
      this.isAdminView = true;
      this.currentDoctorId = null;
      console.log('👑 Admin view initialized');
    } else if (this.currentUser.role === 'doctor') {
      this.isAdminView = false;
      this.currentDoctorId = this.currentUser.userId || this.currentUser.id || this.currentUser.username;
      console.log('👨‍⚕️ Doctor view initialized for:', this.currentDoctorId);
    } else {
      // Try to get from URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      const doctorId = urlParams.get('doctor');
      if (doctorId) {
        this.isAdminView = false;
        this.currentDoctorId = doctorId;
        console.log('🔗 Doctor view from URL:', doctorId);
      } else {
        this.isAdminView = true;
        this.currentDoctorId = null;
        console.log('📊 Default admin view');
      }
    }
  }

  // Get all doctors
  getAllDoctors() {
    const doctors = JSON.parse(localStorage.getItem('doctors') || '[]');
    const systemUsers = JSON.parse(localStorage.getItem('systemUsers') || '[]');
    const systemDoctors = systemUsers.filter(u => u.role === 'doctor');
    
    // Combine and deduplicate doctors
    const allDoctors = [...doctors, ...systemDoctors];
    
    // Remove duplicates based on ID
    const uniqueDoctors = [];
    const seenIds = new Set();
    
    allDoctors.forEach(doctor => {
      if (!seenIds.has(doctor.id)) {
        seenIds.add(doctor.id);
        uniqueDoctors.push(doctor);
      }
    });
    
    console.log(`✅ Loaded ${uniqueDoctors.length} unique doctors (${doctors.length} from doctors array, ${systemDoctors.length} from system users)`);
    return uniqueDoctors;
  }

  // Get all patients (admin view)
  getAllPatients() {
    const allDoctors = this.getAllDoctors();
    let allPatients = [];
    
    allDoctors.forEach(doctor => {
      const doctorPatients = this.getDoctorPatients(doctor.id);
      doctorPatients.forEach(patient => {
        patient.doctorName = doctor.name;
        patient.doctorId = doctor.id;
      });
      allPatients = allPatients.concat(doctorPatients);
    });
    
    // Remove duplicates
    const uniquePatients = [];
    const seenIds = new Set();
    
    allPatients.forEach(patient => {
      if (!seenIds.has(patient.id)) {
        seenIds.add(patient.id);
        uniquePatients.push(patient);
      }
    });
    
    console.log(`✅ Loaded ${uniquePatients.length} unique patients`);
    return uniquePatients;
  }

  // Get patients for specific doctor
  getDoctorPatients(doctorId) {
    if (!doctorId) return [];
    
    const patientsKey = `patients_${doctorId}`;
    const patients = JSON.parse(localStorage.getItem(patientsKey) || '[]');
    console.log(`✅ Loaded ${patients.length} patients for doctor ${doctorId}`);
    return patients;
  }

  // Get current doctor's patients
  getCurrentDoctorPatients() {
    if (this.isAdminView) {
      return this.getAllPatients();
    } else {
      return this.getDoctorPatients(this.currentDoctorId);
    }
  }

  // Add a new patient
  addPatient(patientData) {
    if (this.isAdminView && !patientData.doctorId) {
      console.error('❌ Admin must specify doctorId when adding patients');
      return false;
    }
    
    const targetDoctorId = patientData.doctorId || this.currentDoctorId;
    if (!targetDoctorId) {
      console.error('❌ No doctor ID for adding patient');
      return false;
    }
    
    // Generate unique ID
    patientData.id = Date.now();
    patientData.doctorId = targetDoctorId;
    patientData.createdAt = new Date().toISOString();
    
    // Get existing patients
    const patients = this.getDoctorPatients(targetDoctorId);
    
    // Add new patient
    patients.push(patientData);
    
    // Save
    const patientsKey = `patients_${targetDoctorId}`;
    localStorage.setItem(patientsKey, JSON.stringify(patients));
    
    console.log(`✅ Added patient ${patientData.name} for doctor ${targetDoctorId}`);
    return true;
  }

  // Get all appointments (admin view)
  getAllAppointments() {
    const allDoctors = this.getAllDoctors();
    let allAppointments = [];
    
    allDoctors.forEach(doctor => {
      const doctorAppointments = this.getDoctorAppointments(doctor.id);
      doctorAppointments.forEach(appointment => {
        appointment.doctorName = doctor.name;
        appointment.doctorId = doctor.id;
      });
      allAppointments = allAppointments.concat(doctorAppointments);
    });
    
    // Remove duplicates
    const uniqueAppointments = [];
    const seenIds = new Set();
    
    allAppointments.forEach(appointment => {
      if (!seenIds.has(appointment.id)) {
        seenIds.add(appointment.id);
        uniqueAppointments.push(appointment);
      }
    });
    
    console.log(`✅ Loaded ${uniqueAppointments.length} unique appointments`);
    return uniqueAppointments;
  }

  // Get appointments for specific doctor
  getDoctorAppointments(doctorId) {
    if (!doctorId) return [];
    
    const appointmentsKey = `appointments_${doctorId}`;
    const appointments = JSON.parse(localStorage.getItem(appointmentsKey) || '[]');
    console.log(`✅ Loaded ${appointments.length} appointments for doctor ${doctorId}`);
    return appointments;
  }

  // Get current doctor's appointments
  getCurrentDoctorAppointments() {
    if (this.isAdminView) {
      return this.getAllAppointments();
    } else {
      return this.getDoctorAppointments(this.currentDoctorId);
    }
  }

  // Add a new appointment
  addAppointment(appointmentData) {
    if (this.isAdminView && !appointmentData.doctorId) {
      console.error('❌ Admin must specify doctorId when adding appointments');
      return false;
    }
    
    const targetDoctorId = appointmentData.doctorId || this.currentDoctorId;
    if (!targetDoctorId) {
      console.error('❌ No doctor ID for adding appointment');
      return false;
    }
    
    // Generate unique ID
    appointmentData.id = Date.now();
    appointmentData.doctorId = targetDoctorId;
    appointmentData.createdAt = new Date().toISOString();
    
    // Get existing appointments
    const appointments = this.getDoctorAppointments(targetDoctorId);
    
    // Add new appointment
    appointments.push(appointmentData);
    
    // Save
    const appointmentsKey = `appointments_${targetDoctorId}`;
    localStorage.setItem(appointmentsKey, JSON.stringify(appointments));
    
    console.log(`✅ Added appointment for ${appointmentData.patientName} with doctor ${targetDoctorId}`);
    return true;
  }

  // Get all payments (admin view)
  getAllPayments() {
    const allDoctors = this.getAllDoctors();
    let allPayments = [];
    
    allDoctors.forEach(doctor => {
      const doctorPayments = this.getDoctorPayments(doctor.id);
      doctorPayments.forEach(payment => {
        payment.doctorName = doctor.name;
        payment.doctorId = doctor.id;
      });
      allPayments = allPayments.concat(doctorPayments);
    });
    
    // Remove duplicates
    const uniquePayments = [];
    const seenIds = new Set();
    
    allPayments.forEach(payment => {
      if (!seenIds.has(payment.id)) {
        seenIds.add(payment.id);
        uniquePayments.push(payment);
      }
    });
    
    console.log(`✅ Loaded ${uniquePayments.length} unique payments`);
    return uniquePayments;
  }

  // Get payments for specific doctor
  getDoctorPayments(doctorId) {
    if (!doctorId) return [];
    
    const paymentsKey = `payments_${doctorId}`;
    const payments = JSON.parse(localStorage.getItem(paymentsKey) || '[]');
    console.log(`✅ Loaded ${payments.length} payments for doctor ${doctorId}`);
    return payments;
  }

  // Get current doctor's payments
  getCurrentDoctorPayments() {
    if (this.isAdminView) {
      return this.getAllPayments();
    } else {
      return this.getDoctorPayments(this.currentDoctorId);
    }
  }

  // Add a new payment
  addPayment(paymentData) {
    if (this.isAdminView && !paymentData.doctorId) {
      console.error('❌ Admin must specify doctorId when adding payments');
      return false;
    }
    
    const targetDoctorId = paymentData.doctorId || this.currentDoctorId;
    if (!targetDoctorId) {
      console.error('❌ No doctor ID for adding payment');
      return false;
    }
    
    // Generate unique ID
    paymentData.id = Date.now();
    paymentData.doctorId = targetDoctorId;
    paymentData.createdAt = new Date().toISOString();
    
    // Ensure payment has a proper date format
    if (!paymentData.date) {
      paymentData.date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    } else if (typeof paymentData.date === 'string' && paymentData.date.includes('T')) {
      // Convert ISO string to YYYY-MM-DD format
      paymentData.date = paymentData.date.split('T')[0];
    }
    
    console.log(`📅 Payment date set to: ${paymentData.date}`);
    
    // Get existing payments
    const payments = this.getDoctorPayments(targetDoctorId);
    
    // Add new payment
    payments.push(paymentData);
    
    // Save
    const paymentsKey = `payments_${targetDoctorId}`;
    localStorage.setItem(paymentsKey, JSON.stringify(payments));
    
    console.log(`✅ Added payment ${paymentData.amount} for ${paymentData.patientName} with doctor ${targetDoctorId}`);
    return true;
  }

  // Get doctor info
  getDoctorInfo(doctorId = null) {
    const targetDoctorId = doctorId || this.currentDoctorId;
    if (!targetDoctorId) return null;
    
    const allDoctors = this.getAllDoctors();
    return allDoctors.find(d => d.id === targetDoctorId);
  }

  // Get context info
  getContextInfo() {
    return {
      isAdmin: this.isAdminView,
      doctorId: this.currentDoctorId,
      currentUser: this.currentUser
    };
  }

  // Update page header
  updatePageHeader(defaultTitle = '') {
    const headerTitle = document.getElementById('pageTitle');
    if (headerTitle) {
      if (this.isAdminView) {
        headerTitle.textContent = defaultTitle || 'لوحة التحكم';
      } else {
        const doctorInfo = this.getDoctorInfo();
        if (doctorInfo) {
          headerTitle.textContent = `${defaultTitle || 'لوحة التحكم'} - ${doctorInfo.name}`;
        } else {
          headerTitle.textContent = defaultTitle || 'لوحة التحكم';
        }
      }
    }
  }

  // Calculate monthly revenue
  calculateMonthlyRevenue(payments = null) {
    const allPayments = payments || this.getCurrentDoctorPayments();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    let monthlyRevenue = 0;
    
    console.log(`📊 Calculating monthly revenue for ${currentMonth + 1}/${currentYear}`);
    console.log(`📊 Total payments to check: ${allPayments.length}`);
    
    allPayments.forEach((payment, index) => {
      const amount = parseFloat(payment.amount) || 0;
      
      // Parse payment date
      let paymentDate;
      if (payment.date) {
        if (typeof payment.date === 'string') {
          if (payment.date.includes('T')) {
            paymentDate = new Date(payment.date);
          } else if (payment.date.includes('-')) {
            paymentDate = new Date(payment.date + 'T00:00:00');
          } else {
            paymentDate = new Date(payment.date);
          }
        } else {
          paymentDate = new Date(payment.date);
        }
      }
      
      if (paymentDate && !isNaN(paymentDate.getTime())) {
        const paymentMonth = paymentDate.getMonth();
        const paymentYear = paymentDate.getFullYear();
        
        console.log(`📅 Payment ${index + 1}: ${payment.patientName} - ${amount} ج.م - Date: ${payment.date} (${paymentMonth + 1}/${paymentYear})`);
        
        if (paymentMonth === currentMonth && paymentYear === currentYear) {
          monthlyRevenue += amount;
          console.log(`✅ Added to monthly revenue: ${amount} ج.م`);
        } else {
          console.log(`❌ Not in current month: ${paymentMonth + 1}/${paymentYear} vs ${currentMonth + 1}/${currentYear}`);
        }
      } else {
        console.log(`❌ Invalid date for payment ${index + 1}: ${payment.date}`);
      }
    });
    
    console.log(`💰 Final monthly revenue: ${monthlyRevenue} ج.م`);
    return monthlyRevenue;
  }

  // Calculate today's appointments
  calculateTodayAppointments(appointments = null) {
    const allAppointments = appointments || this.getCurrentDoctorAppointments();
    const today = new Date().toISOString().split('T')[0];
    
    const todayAppointments = allAppointments.filter(app => app.date === today);
    console.log(`📅 Today's appointments: ${todayAppointments.length}`);
    return todayAppointments.length;
  }

  // Calculate upcoming appointments
  calculateUpcomingAppointments(appointments = null) {
    const allAppointments = appointments || this.getCurrentDoctorAppointments();
    const today = new Date().toISOString().split('T')[0];
    
    const upcomingAppointments = allAppointments.filter(app => app.date > today);
    console.log(`📅 Upcoming appointments: ${upcomingAppointments.length}`);
    return upcomingAppointments.length;
  }

  // Get patient by ID
  getPatientById(patientId) {
    const allPatients = this.getCurrentDoctorPatients();
    return allPatients.find(p => p.id == patientId);
  }

  // Update patient
  updatePatient(patientId, patientData) {
    const patients = this.getCurrentDoctorPatients();
    const patientIndex = patients.findIndex(p => p.id == patientId);
    
    if (patientIndex === -1) {
      console.error('❌ Patient not found');
      return false;
    }
    
    patients[patientIndex] = { ...patients[patientIndex], ...patientData };
    
    if (this.isAdminView) {
      // For admin, we need to find which doctor this patient belongs to
      const patient = patients[patientIndex];
      if (patient.doctorId) {
        const doctorPatients = this.getDoctorPatients(patient.doctorId);
        const doctorPatientIndex = doctorPatients.findIndex(p => p.id == patientId);
        if (doctorPatientIndex !== -1) {
          doctorPatients[doctorPatientIndex] = patients[patientIndex];
          const patientsKey = `patients_${patient.doctorId}`;
          localStorage.setItem(patientsKey, JSON.stringify(doctorPatients));
        }
      }
    } else {
      const patientsKey = `patients_${this.currentDoctorId}`;
      localStorage.setItem(patientsKey, JSON.stringify(patients));
    }
    
    console.log(`✅ Updated patient ${patientData.name}`);
    return true;
  }

  // Delete patient
  deletePatient(patientId) {
    const patients = this.getCurrentDoctorPatients();
    const filteredPatients = patients.filter(p => p.id != patientId);
    
    if (filteredPatients.length === patients.length) {
      console.error('❌ Patient not found');
      return false;
    }
    
    if (this.isAdminView) {
      // For admin, we need to find which doctor this patient belongs to
      const patient = patients.find(p => p.id == patientId);
      if (patient && patient.doctorId) {
        const doctorPatients = this.getDoctorPatients(patient.doctorId);
        const filteredDoctorPatients = doctorPatients.filter(p => p.id != patientId);
        const patientsKey = `patients_${patient.doctorId}`;
        localStorage.setItem(patientsKey, JSON.stringify(filteredDoctorPatients));
      }
    } else {
      const patientsKey = `patients_${this.currentDoctorId}`;
      localStorage.setItem(patientsKey, JSON.stringify(filteredPatients));
    }
    
    console.log(`✅ Deleted patient ${patientId}`);
    return true;
  }
}

// Create global instance
window.doctorDataManager = new DoctorDataManager();