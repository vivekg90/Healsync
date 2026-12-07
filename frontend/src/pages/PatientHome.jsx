import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarPlus,
  History,
  UserCircle,
  Ambulance,
  IndianRupee,
  Building2,
  Clock,
  CreditCard,
  Wallet,
  Star,
  Trash2,
  Edit3,
  Plus,
  HeartPulse,
  Users,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import StarRating from '../components/StarRating';
import ImageUploader from '../components/ImageUploader';

export default function PatientHome() {
  const [searchParams] = useSearchParams();
  const initialDoctorId = searchParams.get('doctorId');
  const initialTab = searchParams.get('tab') || 'book';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [user, setUser] = useState(null);
  const [patientId, setPatientId] = useState(null);
  const [profile, setProfile] = useState(null);

  // Booking States
  const [specializations, setSpecializations] = useState([]);
  const [selectedSpecId, setSelectedSpecId] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedFamilyMemberId, setSelectedFamilyMemberId] = useState('');
  const [paymentMode, setPaymentMode] = useState('ONLINE');
  const [bookingLoading, setBookingLoading] = useState(false);

  // Appointments & History States
  const [appointments, setAppointments] = useState([]);
  const [editModal, setEditModal] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editSlots, setEditSlots] = useState([]);
  const [editTime, setEditTime] = useState('');

  // Review Modal States
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Family Member Form States
  const [newMember, setNewMember] = useState({
    name: '',
    relation: 'SPOUSE',
    age: '',
    gender: 'FEMALE',
    bloodGroup: '',
  });

  // Ambulance States
  const [ambulances, setAmbulances] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [ambulanceBookings, setAmbulanceBookings] = useState([]);
  const [ambForm, setAmbForm] = useState({
    type: 'NORMAL',
    ambulanceId: '',
    pickupLocation: '',
    dropLocation: '',
    patientPhone: '',
    notes: '',
  });

  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Initialize user & patient profile
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('user'));
    if (!stored) return;
    setUser(stored);

    const init = async () => {
      try {
        const [profRes, specRes, hospRes] = await Promise.all([
          api.get(`/patients/by-user/${stored.userId}`),
          api.get('/specializations/all'),
          api.get('/hospitals/all'),
        ]);
        setProfile(profRes.data);
        setPatientId(profRes.data.patientId);
        setSpecializations(Array.isArray(specRes.data) ? specRes.data : []);
        setHospitals(Array.isArray(hospRes.data) ? hospRes.data : []);
        setAmbForm((prev) => ({ ...prev, patientPhone: profRes.data.phoneNumber || '' }));

        // Load doctors (or preselect doctor from URL)
        const docsRes = await api.get('/doctors/public/search');
        const docList = Array.isArray(docsRes.data) ? docsRes.data : [];
        setDoctors(docList);

        if (initialDoctorId) {
          const preselected = docList.find((d) => String(d.id) === String(initialDoctorId));
          if (preselected) {
            setSelectedDoctor(preselected);
          } else {
            const singleDoc = await api.get(`/doctors/${initialDoctorId}`);
            setSelectedDoctor(singleDoc.data);
          }
        }
      } catch (err) {
        console.error('Error initializing patient dashboard:', err);
      }
    };
    init();
  }, [initialDoctorId]);

  // 2. Fetch appointments & ambulance bookings when patientId is ready
  const loadPatientHistory = async (pid) => {
    if (!pid) return;
    try {
      const [apptRes, ambRes, ambBookRes] = await Promise.all([
        api.get(`/appointments/patient/${pid}`),
        api.get('/api/ambulances/available'),
        api.get(`/api/ambulances/bookings/patient/${pid}`),
      ]);
      setAppointments(Array.isArray(apptRes.data) ? apptRes.data : []);
      setAmbulances(Array.isArray(ambRes.data) ? ambRes.data : []);
      setAmbulanceBookings(Array.isArray(ambBookRes.data) ? ambBookRes.data : []);
    } catch (err) {
      console.error('Error loading history:', err);
    }
  };

  useEffect(() => {
    if (patientId) {
      loadPatientHistory(patientId);
    }
  }, [patientId]);

  // 3. Filter doctors by specialization
  const handleSpecFilter = async (specId) => {
    setSelectedSpecId(specId);
    setSelectedDoctor(null);
    setSelectedDate('');
    setAvailableSlots([]);
    try {
      const params = specId ? { specializationId: specId } : {};
      const res = await api.get('/doctors/public/search', { params });
      setDoctors(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Fetch open slots when doctor & date change
  useEffect(() => {
    if (!selectedDoctor || !selectedDate) {
      setAvailableSlots([]);
      setSelectedTime('');
      return;
    }
    api
      .post('/appointments/get-filtered-time', {
        doctorId: selectedDoctor.id,
        appointmentDate: selectedDate,
      })
      .then((res) => {
        setAvailableSlots(Array.isArray(res.data) ? res.data : []);
        setSelectedTime('');
      })
      .catch(() => setAvailableSlots([]));
  }, [selectedDoctor, selectedDate]);

  // 5. Razorpay Checkout Trigger
  const launchRazorpayCheckout = async (appointmentId) => {
    try {
      const orderRes = await api.post(`/api/payments/create-order/${appointmentId}`);
      const order = orderRes.data;

      if (!window.Razorpay) {
        toast.error('Razorpay SDK failed to load. Please refresh the page.');
        return;
      }

      const options = {
        key: order.razorpayKeyId,
        amount: order.amountInPaise,
        currency: order.currency || 'INR',
        name: 'HealSync Healthcare',
        description: `Consultation with ${order.doctorName}`,
        order_id: order.razorpayOrderId,
        prefill: {
          name: order.patientName,
          email: order.patientEmail,
          contact: profile?.phoneNumber || '',
        },
        theme: { color: '#059669' },
        handler: async function (response) {
          try {
            await api.post('/api/payments/verify', {
              appointmentId: order.appointmentId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Payment successful! Your appointment is confirmed.');
            loadPatientHistory(patientId);
            setActiveTab('history');
          } catch (verifyErr) {
            toast.error(verifyErr.response?.data?.message || 'Payment verification failed.');
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp) {
        toast.error(resp.error?.description || 'Payment failed or cancelled.');
        loadPatientHistory(patientId);
      });
      rzp.open();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          'Could not initiate Razorpay order. Verify Razorpay Test Keys in application.properties.'
      );
      loadPatientHistory(patientId);
    }
  };

  // 6. Book Appointment
  const handleBookAppointment = async () => {
    if (!patientId || !selectedDoctor || !selectedDate || !selectedTime) {
      toast.warning('Please select a doctor, date, and time slot.');
      return;
    }

    setBookingLoading(true);
    try {
      const payload = {
        doctorId: selectedDoctor.id,
        patientId,
        familyMemberId: selectedFamilyMemberId ? Number(selectedFamilyMemberId) : null,
        appointmentDate: selectedDate,
        time: selectedTime,
        paymentMode,
      };

      const res = await api.post('/appointments/create', payload);
      const created = res.data;

      if (paymentMode === 'ONLINE') {
        await launchRazorpayCheckout(created.id);
      } else {
        toast.success('Appointment booked! Pay at clinic during your visit.');
        loadPatientHistory(patientId);
        setActiveTab('history');
      }

      setSelectedDate('');
      setSelectedTime('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Slot may have just been taken.');
    } finally {
      setBookingLoading(false);
    }
  };

  // 7. Reschedule Appointment
  useEffect(() => {
    if (!editModal || !editDate) return;
    api
      .post('/appointments/get-filtered-time', {
        doctorId: editModal.doctor.id,
        appointmentDate: editDate,
      })
      .then((res) => setEditSlots(Array.isArray(res.data) ? res.data : []))
      .catch(() => setEditSlots([]));
  }, [editModal, editDate]);

  const handleSaveReschedule = async () => {
    if (!editModal || !editDate || !editTime) return;
    try {
      await api.put(
        `/appointments/update/${editModal.id}?appointmentDate=${editDate}&time=${encodeURIComponent(editTime)}`
      );
      toast.success('Appointment rescheduled!');
      setEditModal(null);
      loadPatientHistory(patientId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reschedule.');
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Cancel and remove this appointment?')) return;
    try {
      await api.delete(`/auth/appointments/delete/${id}`);
      toast.success('Appointment cancelled.');
      loadPatientHistory(patientId);
    } catch {
      toast.error('Unable to cancel appointment.');
    }
  };

  // 8. Submit 5-Star Doctor Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModal) return;
    try {
      await api.post('/reviews/add', {
        doctorId: reviewModal.doctor.id,
        patientId,
        appointmentId: reviewModal.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success('Thank you! Your 5-star review has been published.');
      setReviewModal(null);
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review.');
    }
  };

  // 9. Update Patient Profile & Medical History
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/patients/${patientId}`, profile);
      setProfile(res.data);
      toast.success('Personal & medical profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile.');
    }
  };

  const handleAddFamilyMember = async (e) => {
    e.preventDefault();
    if (!newMember.name) return;
    try {
      const res = await api.post(`/patients/${patientId}/family`, {
        ...newMember,
        age: newMember.age ? Number(newMember.age) : null,
      });
      setProfile({
        ...profile,
        familyMembers: [...(profile.familyMembers || []), res.data],
      });
      setNewMember({ name: '', relation: 'SPOUSE', age: '', gender: 'FEMALE', bloodGroup: '' });
      toast.success('Family member added!');
    } catch {
      toast.error('Failed to add family member.');
    }
  };

  const handleDeleteFamilyMember = async (memberId) => {
    try {
      await api.delete(`/patients/${patientId}/family/${memberId}`);
      setProfile({
        ...profile,
        familyMembers: (profile.familyMembers || []).filter((m) => m.id !== memberId),
      });
      toast.success('Family member removed.');
    } catch {
      toast.error('Failed to remove family member.');
    }
  };

  // 10. Book Ambulance
  const handleBookAmbulance = async (e) => {
    e.preventDefault();
    if (!ambForm.pickupLocation || !ambForm.dropLocation) {
      toast.warning('Please enter both pickup and drop locations.');
      return;
    }
    try {
      await api.post('/api/ambulances/book', {
        patientId,
        patientName: `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim(),
        patientPhone: ambForm.patientPhone,
        type: ambForm.type,
        ambulanceId: ambForm.ambulanceId ? Number(ambForm.ambulanceId) : null,
        pickupLocation: ambForm.pickupLocation,
        dropLocation: ambForm.dropLocation,
        notes: ambForm.notes,
      });
      toast.success('Ambulance dispatched! Vehicle reserved for your trip.');
      setAmbForm({
        type: 'NORMAL',
        ambulanceId: '',
        pickupLocation: '',
        dropLocation: '',
        patientPhone: profile?.phoneNumber || '',
        notes: '',
      });
      loadPatientHistory(patientId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No ambulance available right now.');
    }
  };

  // Auto-calculate BMI
  const bmi =
    profile?.heightCm && profile?.weightKg
      ? (profile.weightKg / Math.pow(profile.heightCm / 100, 2)).toFixed(1)
      : null;

  const statusBadge = (status) => {
    const map = {
      CONFIRMED: 'bg-emerald-100 text-emerald-800',
      COMPLETED: 'bg-blue-100 text-blue-800',
      PENDING: 'bg-amber-100 text-amber-800',
      PAYMENT_PENDING: 'bg-orange-100 text-orange-800',
      CANCELLED: 'bg-rose-100 text-rose-800',
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Top Greeting Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={
              profile?.profileImageUrl ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                `${user?.firstName || 'Patient'} ${user?.lastName || ''}`
              )}&background=059669&color=fff&size=128`
            }
            alt="Patient"
            className="h-16 w-16 rounded-full border-2 border-brand-200 object-cover"
          />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Welcome, {user?.firstName} {user?.lastName}
            </h1>
            <p className="text-sm text-slate-500">
              Manage appointments, medical records, family profiles &amp; emergency ambulances
            </p>
          </div>
        </div>

        <div className="flex gap-3 text-center">
          <div className="rounded-xl bg-brand-50 px-4 py-2">
            <span className="block text-xl font-extrabold text-brand-700">{appointments.length}</span>
            <span className="text-[11px] font-semibold uppercase text-slate-500">Total Visits</span>
          </div>
          <div className="rounded-xl bg-slate-100 px-4 py-2">
            <span className="block text-xl font-extrabold text-slate-800">
              {profile?.familyMembers?.length || 0}
            </span>
            <span className="text-[11px] font-semibold uppercase text-slate-500">Family</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {[
          { id: 'book', label: 'Book Appointment', icon: CalendarPlus },
          { id: 'history', label: 'Appointments & History', icon: History },
          { id: 'profile', label: 'My Profile & Medical Card', icon: UserCircle },
          { id: 'ambulance', label: 'Book Ambulance', icon: Ambulance },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: BOOK APPOINTMENT */}
      {activeTab === 'book' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Doctor List */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h2 className="text-lg font-bold text-slate-900">1. Choose a Specialist</h2>
                <select
                  value={selectedSpecId}
                  onChange={(e) => handleSpecFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium focus:border-brand-600 focus:outline-none"
                >
                  <option value="">All Specializations</option>
                  {specializations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {doctors.map((doc) => {
                  const isSelected = selectedDoctor?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoctor(doc)}
                      className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50/40 shadow-sm'
                          : 'border-slate-200 hover:border-brand-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={
                            doc.profileImageUrl ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              `${doc.firstName} ${doc.lastName}`
                            )}&background=059669&color=fff&size=96`
                          }
                          alt={doc.firstName}
                          className="h-14 w-14 rounded-full object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-bold text-slate-900">
                            Dr. {doc.firstName} {doc.lastName}
                          </h3>
                          <p className="text-xs font-semibold text-brand-600">{doc.specialization}</p>
                          <p className="truncate text-[11px] text-slate-500">
                            {doc.qualifications || 'MBBS'} &bull; {doc.experienceYears || 0} yrs
                          </p>
                          <div className="mt-1">
                            <StarRating rating={doc.averageRating} totalReviews={doc.totalReviews} />
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                        <span className="flex items-center gap-1 text-slate-600">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          {doc.hospital || 'N/A'}
                        </span>
                        <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 font-extrabold text-emerald-700">
                          <IndianRupee className="h-3 w-3" />
                          {doc.consultationFee ?? 500}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Slot & Payment Checkout Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">2. Slot &amp; Payment</h2>

              {!selectedDoctor ? (
                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  Select a doctor on the left to view consultation fees, available dates, and open time slots.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl bg-brand-50 p-3.5">
                    <p className="text-sm font-bold text-slate-900">
                      Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                    </p>
                    <p className="text-xs text-slate-600">
                      Working Days: {selectedDoctor.workingDays || 'Not configured'}
                    </p>
                    <p className="mt-1 flex items-center text-base font-extrabold text-brand-700">
                      Fee: <IndianRupee className="ml-1 h-4 w-4" />
                      {selectedDoctor.consultationFee ?? 500}
                    </p>
                  </div>

                  {/* Booking For (Self or Family Member) */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Booking For</label>
                    <select
                      value={selectedFamilyMemberId}
                      onChange={(e) => setSelectedFamilyMemberId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    >
                      <option value="">
                        Self ({user?.firstName} {user?.lastName})
                      </option>
                      {(profile?.familyMembers || []).map((fm) => (
                        <option key={fm.id} value={fm.id}>
                          {fm.name} ({fm.relation})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date Picker */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Select Date</label>
                    <input
                      type="date"
                      min={todayStr}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                  </div>

                  {/* Time Slots */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Available Time Slots</label>
                    {!selectedDate ? (
                      <p className="mt-1 text-xs text-slate-400">Pick a date first.</p>
                    ) : availableSlots.length === 0 ? (
                      <p className="mt-1 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-700">
                        No open slots on this date (doctor may not work on this weekday).
                      </p>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {availableSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedTime(slot)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                              selectedTime === slot
                                ? 'bg-brand-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Payment Method Selection */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Payment Option</label>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMode('ONLINE')}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition ${
                          paymentMode === 'ONLINE'
                            ? 'border-brand-600 bg-brand-50 text-brand-700'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <CreditCard className="h-4 w-4" /> Pay Online
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMode('PAY_AT_CLINIC')}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition ${
                          paymentMode === 'PAY_AT_CLINIC'
                            ? 'border-brand-600 bg-brand-50 text-brand-700'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <Wallet className="h-4 w-4" /> Pay at Clinic
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!selectedDate || !selectedTime || bookingLoading}
                    onClick={handleBookAppointment}
                    className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
                  >
                    {bookingLoading
                      ? 'Processing...'
                      : paymentMode === 'ONLINE'
                      ? `Pay ₹${selectedDoctor.consultationFee ?? 500} & Confirm`
                      : `Confirm Booking (Pay ₹${selectedDoctor.consultationFee ?? 500} at Clinic)`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPOINTMENTS & VISIT HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Your Appointments &amp; Doctor Visit History</h2>
          {appointments.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              You have not booked any appointments yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold uppercase text-brand-600">
                          {appt.appointmentDate || appt.day} at {appt.time}
                        </span>
                        <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                          Dr. {appt.doctor?.user?.firstName} {appt.doctor?.user?.lastName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {appt.doctor?.specialization?.name} &bull; {appt.doctor?.hospital?.name || 'Clinic'}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusBadge(appt.status)}`}>
                        {appt.status}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <span>
                        <strong>Patient:</strong>{' '}
                        {appt.familyMember
                          ? `${appt.familyMember.name} (${appt.familyMember.relation})`
                          : 'Self'}
                      </span>
                      <span>
                        <strong>Fee:</strong> ₹{appt.consultationFeeSnapshot ?? 500}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-bold ${
                          appt.paymentStatus === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {appt.paymentStatus} ({appt.paymentMode === 'ONLINE' ? 'Online' : 'Clinic'})
                      </span>
                    </div>

                    {appt.doctorNotes && (
                      <div className="mt-3 rounded-xl bg-blue-50 p-3 text-xs text-blue-900">
                        <strong className="flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5" /> Doctor Notes / Prescription:
                        </strong>
                        <p className="mt-1">{appt.doctorNotes}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    {appt.paymentMode === 'ONLINE' && appt.paymentStatus !== 'PAID' && appt.status !== 'CANCELLED' && (
                      <button
                        onClick={() => launchRazorpayCheckout(appt.id)}
                        className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
                      >
                        Pay Now (₹{appt.consultationFeeSnapshot ?? 500})
                      </button>
                    )}

                    {(appt.status === 'CONFIRMED' || appt.status === 'COMPLETED') && (
                      <button
                        onClick={() => {
                          setReviewModal(appt);
                          setReviewRating(5);
                          setReviewComment('');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
                      >
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Rate Doctor
                      </button>
                    )}

                    {(appt.status === 'PENDING' || appt.status === 'CONFIRMED') && (
                      <>
                        <button
                          onClick={() => {
                            setEditModal(appt);
                            setEditDate(appt.appointmentDate || '');
                            setEditTime(appt.time || '');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Reschedule
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(appt.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PERSONAL, FAMILY & MEDICAL PROFILE */}
      {activeTab === 'profile' && profile && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form onSubmit={handleSaveProfile} className="space-y-6 lg:col-span-2">
            {/* Personal & Family Info */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">Personal &amp; Address Details</h2>
                <ImageUploader
                  folder="patients"
                  label="Upload Profile Photo"
                  onUploaded={(data) => setProfile({ ...profile, profileImageUrl: data.url })}
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">First Name</label>
                  <input
                    type="text"
                    value={profile.firstName || ''}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Last Name</label>
                  <input
                    type="text"
                    value={profile.lastName || ''}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Phone Number</label>
                  <input
                    type="text"
                    value={profile.phoneNumber || ''}
                    onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Date of Birth</label>
                  <input
                    type="date"
                    value={profile.dateOfBirth || ''}
                    onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Marital Status</label>
                  <select
                    value={profile.maritalStatus || ''}
                    onChange={(e) => setProfile({ ...profile, maritalStatus: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select</option>
                    <option value="SINGLE">Single</option>
                    <option value="MARRIED">Married</option>
                    <option value="WIDOWED">Widowed</option>
                    <option value="DIVORCED">Divorced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Emergency Contact</label>
                  <input
                    type="text"
                    placeholder="Name & Phone"
                    value={profile.emergencyContact || ''}
                    onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600">Full Address</label>
                  <input
                    type="text"
                    value={profile.address || ''}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">City</label>
                  <input
                    type="text"
                    value={profile.city || ''}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Pincode</label>
                  <input
                    type="text"
                    value={profile.pincode || ''}
                    onChange={(e) => setProfile({ ...profile, pincode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Medical History & Vitals */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <HeartPulse className="h-5 w-5 text-rose-500" /> Optional Medical History &amp; Vitals
                </h2>
                {bmi && (
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                    Calculated BMI: {bmi}
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Blood Group</label>
                  <select
                    value={profile.bloodGroup || ''}
                    onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Height (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g., 170"
                    value={profile.heightCm ?? ''}
                    onChange={(e) =>
                      setProfile({ ...profile, heightCm: e.target.value ? Number(e.target.value) : null })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g., 65"
                    value={profile.weightKg ?? ''}
                    onChange={(e) =>
                      setProfile({ ...profile, weightKg: e.target.value ? Number(e.target.value) : null })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-6">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={!!profile.isDiabetic}
                    onChange={(e) => setProfile({ ...profile, isDiabetic: e.target.checked })}
                    className="h-4 w-4 rounded text-brand-600"
                  />
                  Diabetic
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={!!profile.hasHypertension}
                    onChange={(e) => setProfile({ ...profile, hasHypertension: e.target.checked })}
                    className="h-4 w-4 rounded text-brand-600"
                  />
                  Hypertension (High BP)
                </label>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Allergies</label>
                  <input
                    type="text"
                    placeholder="e.g., Penicillin, Peanuts"
                    value={profile.allergies || ''}
                    onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Chronic Conditions</label>
                  <input
                    type="text"
                    placeholder="e.g., Asthma, Thyroid"
                    value={profile.chronicConditions || ''}
                    onChange={(e) => setProfile({ ...profile, chronicConditions: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Current Medications</label>
                  <input
                    type="text"
                    value={profile.currentMedications || ''}
                    onChange={(e) => setProfile({ ...profile, currentMedications: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Past Surgeries</label>
                  <input
                    type="text"
                    value={profile.pastSurgeries || ''}
                    onChange={(e) => setProfile({ ...profile, pastSurgeries: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600">Additional Medical Notes</label>
                  <textarea
                    rows={2}
                    value={profile.medicalNotes || ''}
                    onChange={(e) => setProfile({ ...profile, medicalNotes: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
              >
                Save Personal &amp; Medical Profile
              </button>
            </div>
          </form>

          {/* Right Column: Family Members */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Users className="h-5 w-5 text-brand-600" /> Family Members
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Add spouse, sons, daughters, or parents to book appointments on their behalf.
              </p>

              <form onSubmit={handleAddFamilyMember} className="mt-4 space-y-3 border-b border-slate-100 pb-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newMember.relation}
                    onChange={(e) => setNewMember({ ...newMember, relation: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="SPOUSE">Spouse</option>
                    <option value="SON">Son</option>
                    <option value="DAUGHTER">Daughter</option>
                    <option value="FATHER">Father</option>
                    <option value="MOTHER">Mother</option>
                    <option value="OTHER">Other</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Age"
                    value={newMember.age}
                    onChange={(e) => setNewMember({ ...newMember, age: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newMember.gender}
                    onChange={(e) => setNewMember({ ...newMember, gender: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Blood Group (e.g. O+)"
                    value={newMember.bloodGroup}
                    onChange={(e) => setNewMember({ ...newMember, bloodGroup: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" /> Add Family Member
                </button>
              </form>

              <div className="mt-4 space-y-2.5">
                {(profile.familyMembers || []).length === 0 ? (
                  <p className="text-xs text-slate-400">No family members added yet.</p>
                ) : (
                  profile.familyMembers.map((fm) => (
                    <div
                      key={fm.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800">{fm.name}</p>
                        <p className="text-xs text-slate-500">
                          {fm.relation} {fm.age ? `• ${fm.age} yrs` : ''}{' '}
                          {fm.bloodGroup ? `• ${fm.bloodGroup}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteFamilyMember(fm.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BOOK AMBULANCE */}
      {activeTab === 'ambulance' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Ambulance className="h-5 w-5 text-rose-600" /> Request Emergency Ambulance
            </h2>
            <form onSubmit={handleBookAmbulance} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Ambulance Type</label>
                <select
                  value={ambForm.type}
                  onChange={(e) => setAmbForm({ ...ambForm, type: e.target.value, ambulanceId: '' })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="NORMAL">Normal Ambulance</option>
                  <option value="ICU">ICU / Cardiac Ambulance</option>
                  <option value="OXYGEN">Oxygen Support Ambulance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Available Vehicles ({ambulances.filter((a) => a.type === ambForm.type).length} ready)
                </label>
                <select
                  value={ambForm.ambulanceId}
                  onChange={(e) => setAmbForm({ ...ambForm, ambulanceId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Auto-assign nearest {ambForm.type} ambulance</option>
                  {ambulances
                    .filter((a) => a.type === ambForm.type)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.vehicleNumber} — Driver: {a.driverName} ({a.city || 'City'})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Pickup Address *</label>
                <input
                  type="text"
                  required
                  placeholder="House/Flat, Street, Landmark"
                  value={ambForm.pickupLocation}
                  onChange={(e) => setAmbForm({ ...ambForm, pickupLocation: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Destination Hospital *</label>
                <input
                  type="text"
                  list="hospital-suggestions"
                  required
                  placeholder="Type or select destination hospital"
                  value={ambForm.dropLocation}
                  onChange={(e) => setAmbForm({ ...ambForm, dropLocation: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <datalist id="hospital-suggestions">
                  {hospitals.map((h) => (
                    <option key={h.id} value={`${h.name}, ${h.city}`} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Contact Phone</label>
                <input
                  type="text"
                  value={ambForm.patientPhone}
                  onChange={(e) => setAmbForm({ ...ambForm, patientPhone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Patient Condition Notes</label>
                <textarea
                  rows={2}
                  placeholder="Optional emergency details"
                  value={ambForm.notes}
                  onChange={(e) => setAmbForm({ ...ambForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-rose-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-rose-700"
              >
                Dispatch Ambulance Now
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Your Ambulance Bookings</h2>
            {ambulanceBookings.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No ambulance bookings recorded.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {ambulanceBookings.map((b) => (
                  <div key={b.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {b.ambulance?.vehicleNumber} ({b.ambulance?.type})
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> {b.status}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">
                      <strong>Driver:</strong> {b.ambulance?.driverName}{' '}
                      {b.ambulance?.driverPhone ? `(${b.ambulance.driverPhone})` : ''}
                    </p>
                    <p className="mt-1 text-slate-600">
                      <strong>Route:</strong> {b.pickupLocation} &rarr; {b.dropLocation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Reschedule Appointment</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600">New Date</label>
                <input
                  type="date"
                  min={todayStr}
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Available Slots</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {editSlots.length === 0 ? (
                    <p className="text-xs text-slate-400">Pick a working date to view slots.</p>
                  ) : (
                    editSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setEditTime(slot)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          editTime === slot ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {slot}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setEditModal(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveReschedule}
                disabled={!editDate || !editTime}
                className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-STAR REVIEW MODAL */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSubmitReview} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Rate Dr. {reviewModal.doctor?.user?.firstName} {reviewModal.doctor?.user?.lastName}
            </h3>
            <p className="mt-1 text-xs text-slate-500">Share your consultation experience</p>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Rating</label>
              <StarRating rating={reviewRating} interactive onRate={(val) => setReviewRating(val)} />
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-600">Review Comment</label>
              <textarea
                rows={3}
                required
                placeholder="Write your feedback..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewModal(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}