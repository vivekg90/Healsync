import React, { useEffect, useState } from 'react';
import {
  Calendar,
  UserCog,
  BarChart3,
  IndianRupee,
  HeartPulse,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { toast } from 'react-toastify';
import api from '../services/api';
import StarRating from '../components/StarRating';
import ImageUploader from '../components/ImageUploader';

const DAYS_LIST = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS_LIST = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

export default function DoctorHome() {
  const [activeTab, setActiveTab] = useState('appointments');
  const [doctorId, setDoctorId] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loadData, setLoadData] = useState(null);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedPatientCard, setSelectedPatientCard] = useState(null);
  const [notesDraft, setNotesDraft] = useState({});

  // Editable Profile Form
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    profileImageUrl: '',
    hospitalId: '',
    specializationId: '',
    qualifications: '',
    experienceYears: 0,
    consultationFee: 500,
    languages: '',
    bio: '',
    workingDays: [],
    workingHours: [],
  });

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('user'));
    if (!stored) return;

    const init = async () => {
      try {
        const idRes = await api.get(`/auth/doctorId-by-user/${stored.userId}`);
        const dId = idRes.data;
        setDoctorId(dId);

        const [docRes, apptRes, hospRes, specRes, loadRes] = await Promise.all([
          api.get(`/doctors/${dId}`),
          api.get(`/appointments/doctor/${dId}`),
          api.get('/hospitals/all'),
          api.get('/specializations/all'),
          api.get(`/appointments/doctor-load/${dId}`),
        ]);

        const doc = docRes.data;
        setDoctorProfile(doc);
        setAppointments(Array.isArray(apptRes.data) ? apptRes.data : []);
        setHospitals(Array.isArray(hospRes.data) ? hospRes.data : []);
        setSpecializations(Array.isArray(specRes.data) ? specRes.data : []);
        setLoadData(loadRes.data);

        setEditForm({
          firstName: doc.firstName || '',
          lastName: doc.lastName || '',
          phoneNumber: doc.phoneNumber || '',
          profileImageUrl: doc.profileImageUrl || '',
          hospitalId: doc.hospitalId || '',
          specializationId: doc.specializationId || '',
          qualifications: doc.qualifications || '',
          experienceYears: doc.experienceYears ?? 0,
          consultationFee: doc.consultationFee ?? 500,
          languages: doc.languages || '',
          bio: doc.bio || '',
          workingDays: doc.workingDays ? doc.workingDays.split(',').map((s) => s.trim()) : [],
          workingHours: doc.workingHours ? doc.workingHours.split(',').map((s) => s.trim()) : [],
        });
      } catch (err) {
        console.error('Failed to load doctor dashboard:', err);
      }
    };
    init();
  }, []);

  const refreshAppointments = async () => {
    if (!doctorId) return;
    const [apptRes, loadRes] = await Promise.all([
      api.get(`/appointments/doctor/${doctorId}`),
      api.get(`/appointments/doctor-load/${doctorId}`),
    ]);
    setAppointments(Array.isArray(apptRes.data) ? apptRes.data : []);
    setLoadData(loadRes.data);
  };

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      const notes = notesDraft[appointmentId] ?? '';
      await api.put(
        `/appointments/update-status/${appointmentId}?status=${newStatus}&doctorNotes=${encodeURIComponent(notes)}`
      );
      toast.success(`Appointment marked ${newStatus}`);
      refreshAppointments();
    } catch {
      toast.error('Failed to update appointment.');
    }
  };

  const toggleSelection = (field, value) => {
    const current = editForm[field];
    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    setEditForm({ ...editForm, [field]: updated });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/doctors/update/${doctorId}`, {
        ...editForm,
        hospitalId: editForm.hospitalId ? Number(editForm.hospitalId) : null,
        specializationId: editForm.specializationId ? Number(editForm.specializationId) : null,
        experienceYears: Number(editForm.experienceYears),
        consultationFee: Number(editForm.consultationFee),
        workingDays: editForm.workingDays.join(','),
        workingHours: editForm.workingHours.join(','),
      });
      toast.success('Doctor profile & consultation fee updated!');
      const updatedDoc = await api.get(`/doctors/${doctorId}`);
      setDoctorProfile(updatedDoc.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating profile.');
    }
  };

  const filteredAppointments =
    statusFilter === 'ALL'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  const paidRevenue = appointments
    .filter((a) => a.paymentStatus === 'PAID')
    .reduce((sum, a) => sum + Number(a.consultationFeeSnapshot || 0), 0);

  const chartData = loadData?.load
    ? Object.keys(loadData.load).map((day) => ({
        day,
        Confirmed: loadData.load[day].confirmed,
        Pending: loadData.load[day].pending,
        Cancelled: loadData.load[day].cancelled,
      }))
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header Summary */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={
              doctorProfile?.profileImageUrl ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                `${doctorProfile?.firstName || 'Doctor'} ${doctorProfile?.lastName || ''}`
              )}&background=059669&color=fff&size=128`
            }
            alt="Doctor"
            className="h-16 w-16 rounded-2xl border-2 border-brand-200 object-cover"
          />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Dr. {doctorProfile?.firstName} {doctorProfile?.lastName}
            </h1>
            <p className="text-xs font-semibold text-brand-600">
              {doctorProfile?.specialization || 'Specialization not set'} &bull;{' '}
              {doctorProfile?.hospital || 'Hospital not set'}
            </p>
            <div className="mt-1 flex items-center gap-3">
              <StarRating
                rating={doctorProfile?.averageRating}
                totalReviews={doctorProfile?.totalReviews}
              />
              <span className="text-xs font-bold text-slate-700">
                Fee: ₹{doctorProfile?.consultationFee ?? 500}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 text-center">
          <div className="rounded-xl bg-brand-50 px-4 py-2">
            <span className="block text-xl font-extrabold text-brand-700">{appointments.length}</span>
            <span className="text-[11px] font-semibold uppercase text-slate-500">Appointments</span>
          </div>
          <div className="rounded-xl bg-emerald-50 px-4 py-2">
            <span className="flex items-center justify-center text-xl font-extrabold text-emerald-700">
              <IndianRupee className="h-4 w-4" />
              {paidRevenue}
            </span>
            <span className="text-[11px] font-semibold uppercase text-slate-500">Paid Earnings</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {[
          { id: 'appointments', label: 'Appointments & Patient Cards', icon: Calendar },
          { id: 'profile', label: 'Edit Profile, Fee & Schedule', icon: UserCog },
          { id: 'analytics', label: 'Schedule Load', icon: BarChart3 },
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

      {/* TAB 1: APPOINTMENTS */}
      {activeTab === 'appointments' && (
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No appointments in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredAppointments.map((appt) => (
                <div key={appt.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase text-brand-600">
                        {appt.appointmentDate || appt.day} at {appt.time}
                      </span>
                      <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                        {appt.familyMember
                          ? `${appt.familyMember.name} (${appt.familyMember.relation} of ${appt.patient?.user?.firstName})`
                          : `${appt.patient?.user?.firstName} ${appt.patient?.user?.lastName}`}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Fee: ₹{appt.consultationFeeSnapshot ?? 500} &bull;{' '}
                        <span className="font-semibold">{appt.paymentStatus}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPatientCard(appt.patient)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <HeartPulse className="h-3.5 w-3.5" /> Medical Info
                    </button>
                  </div>

                  {/* Doctor Notes Input */}
                  <div className="mt-3">
                    <label className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-400">
                      <FileText className="h-3 w-3" /> Consultation Notes / Prescription
                    </label>
                    <input
                      type="text"
                      placeholder="Add diagnosis or prescription notes..."
                      value={notesDraft[appt.id] ?? appt.doctorNotes ?? ''}
                      onChange={(e) => setNotesDraft({ ...notesDraft, [appt.id]: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-brand-600 focus:outline-none"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                      {appt.status}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleStatusUpdate(appt.id, 'CONFIRMED')}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(appt.id, 'COMPLETED')}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(appt.id, 'CANCELLED')}
                        className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EDIT PROFILE, FEE & SCHEDULE */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleProfileSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Doctor Public Profile &amp; Fee Settings</h2>
              <p className="text-xs text-slate-500">
                Patients see these details when comparing doctors and booking appointments
              </p>
            </div>
            <ImageUploader
              folder="doctors"
              label="Upload Profile Picture"
              onUploaded={(data) => setEditForm({ ...editForm, profileImageUrl: data.url })}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600">First Name</label>
              <input
                type="text"
                value={editForm.firstName}
                onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Last Name</label>
              <input
                type="text"
                value={editForm.lastName}
                onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Phone Number</label>
              <input
                type="text"
                value={editForm.phoneNumber}
                onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Hospital</label>
              <select
                value={editForm.hospitalId}
                onChange={(e) => setEditForm({ ...editForm, hospitalId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">-- Select Hospital --</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Specialization</label>
              <select
                value={editForm.specializationId}
                onChange={(e) => setEditForm({ ...editForm, specializationId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">-- Select Specialization --</option>
                {specializations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Consultation Fee (₹ INR)</label>
              <input
                type="number"
                min="0"
                step="50"
                required
                value={editForm.consultationFee}
                onChange={(e) => setEditForm({ ...editForm, consultationFee: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Qualifications</label>
              <input
                type="text"
                placeholder="e.g., MBBS, MD (Cardiology)"
                value={editForm.qualifications}
                onChange={(e) => setEditForm({ ...editForm, qualifications: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Experience (Years)</label>
              <input
                type="number"
                min="0"
                value={editForm.experienceYears}
                onChange={(e) => setEditForm({ ...editForm, experienceYears: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Languages Spoken</label>
              <input
                type="text"
                placeholder="English, Hindi, Marathi"
                value={editForm.languages}
                onChange={(e) => setEditForm({ ...editForm, languages: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-600">Professional Bio</label>
              <textarea
                rows={3}
                placeholder="Describe your clinical background, specialties, and approach to patient care..."
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Working Days */}
          <div className="mt-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Working Days
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAYS_LIST.map((day) => {
                const active = editForm.workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleSelection('workingDays', day)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Working Hours */}
          <div className="mt-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Consultation Time Slots
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {HOURS_LIST.map((hr) => {
                const active = editForm.workingHours.includes(hr);
                return (
                  <button
                    key={hr}
                    type="button"
                    onClick={() => toggleSelection('workingHours', hr)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {hr}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
          >
            Save Profile &amp; Fee Settings
          </button>
        </form>
      )}

      {/* TAB 3: SCHEDULE LOAD */}
      {activeTab === 'analytics' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Day-Wise Appointment Load</h2>
          {chartData.length === 0 ? (
            <p className="text-sm text-slate-500">No appointment data recorded yet.</p>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Confirmed" fill="#10b981" />
                  <Bar dataKey="Pending" fill="#f59e0b" />
                  <Bar dataKey="Cancelled" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* PATIENT MEDICAL CARD MODAL */}
      {selectedPatientCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Patient Medical Card — {selectedPatientCard.user?.firstName}{' '}
              {selectedPatientCard.user?.lastName}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
              <div>
                <strong>Blood Group:</strong> {selectedPatientCard.bloodGroup || 'N/A'}
              </div>
              <div>
                <strong>Height / Weight:</strong> {selectedPatientCard.heightCm || '-'} cm /{' '}
                {selectedPatientCard.weightKg || '-'} kg
              </div>
              <div>
                <strong>Diabetic:</strong> {selectedPatientCard.isDiabetic ? 'Yes' : 'No'}
              </div>
              <div>
                <strong>Hypertension:</strong> {selectedPatientCard.hasHypertension ? 'Yes' : 'No'}
              </div>
              <div className="col-span-2">
                <strong>Allergies:</strong> {selectedPatientCard.allergies || 'None reported'}
              </div>
              <div className="col-span-2">
                <strong>Chronic Conditions:</strong>{' '}
                {selectedPatientCard.chronicConditions || 'None reported'}
              </div>
              <div className="col-span-2">
                <strong>Current Medications:</strong>{' '}
                {selectedPatientCard.currentMedications || 'None reported'}
              </div>
              <div className="col-span-2">
                <strong>Past Surgeries:</strong> {selectedPatientCard.pastSurgeries || 'None reported'}
              </div>
              <div className="col-span-2">
                <strong>Notes:</strong> {selectedPatientCard.medicalNotes || 'N/A'}
              </div>
            </div>
            <div className="mt-5 text-right">
              <button
                onClick={() => setSelectedPatientCard(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}